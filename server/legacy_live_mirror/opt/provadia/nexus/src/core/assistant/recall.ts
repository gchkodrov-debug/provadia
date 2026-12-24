/**
 * NEXUS — Recall
 *
 * What NEXUS knows about the person it works for, across conversations: a
 * list of short facts ("prefers lo-fi when working", "sister Priya lives in
 * Pune") and a contact book for the people they message.
 *
 * Borrowed in spirit from OpenJarvis's memory service — durable facts pulled
 * from conversation and handed back to the model when relevant — but small
 * and local: a JSON file on this machine, relevance by word overlap rather
 * than embeddings, a hard cap on what reaches each request.
 *
 * Privacy rules, enforced here rather than hoped for:
 *  - Facts are what the person chose to tell NEXUS. The model is instructed
 *    to store durable personal facts only, never secrets, and the store
 *    refuses anything that looks like a password, key or card number.
 *  - Phone numbers and e-mail addresses never go to the model. It sees a
 *    contact's name and which channels are known; the number is resolved on
 *    this machine at the moment a message is sent.
 */

export interface Fact {
  id: string;
  text: string;
  createdAt: number;
  /** Always included in context, regardless of relevance. */
  pinned?: boolean;
}

export interface Contact {
  id: string;
  name: string;
  /** International format, digits only after an optional '+'. */
  phone?: string;
  email?: string;
  /** Other names this person goes by — "mom", "Priya", "P". */
  aliases?: string[];
}

export interface RecallData {
  facts: Fact[];
  contacts: Contact[];
}

export const EMPTY_RECALL: RecallData = { facts: [], contacts: [] };

/** Caps — a lifetime of facts must not become a lifetime of tokens. */
export const MAX_FACTS = 400;
export const MAX_CONTACTS = 300;
/** Facts sent with one request. */
export const FACTS_PER_TURN = 24;

/** Things that must never be stored as a "fact". */
const SECRET_LIKE =
  /(password|passcode|pin code|\bpin\b|\botp\b|cvv|secret key|api key|access token|auth token|private key|seed phrase|recovery phrase|\b(?:\d[ -]?){13,19}\b|AIza[0-9A-Za-z_-]{20,}|\bsk-[A-Za-z0-9_-]{20,}|\b(?:ghp|gho|ghs|github_pat|glpat|xox[abpr])[-_][A-Za-z0-9_-]{16,}|\bAKIA[0-9A-Z]{16}\b)/i;

/** One unbroken run of 32+ letters and digits, mixed — the shape of a key or token. */
const TOKEN_LIKE = /[A-Za-z0-9_-]{32,}/g;
const looksLikeToken = (t: string) => (t.match(TOKEN_LIKE) ?? []).some((w) => /\d/.test(w) && /[A-Za-z]/.test(w));

export const isStorableFact = (text: string): boolean => {
  const t = text.trim();
  return t.length >= 3 && t.length <= 400 && !SECRET_LIKE.test(t) && !looksLikeToken(t);
};

/** "+91 98765-43210" → "+919876543210". Null if it is not a plausible phone number. */
export const normalisePhone = (raw: string | undefined): string | null => {
  if (!raw) return null;
  const plus = raw.trim().startsWith('+');
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return null;
  return `${plus ? '+' : ''}${digits}`;
};

const STOP = new Set(
  'a an the and or but of to in on at for with my me i you your is are was be it this that what who when where how do does did can could would should please about from'.split(
    ' ',
  ),
);

const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w));

/**
 * The facts worth sending with this turn: everything pinned, then the ones
 * sharing the most words with what was just said, then the most recent — up
 * to the cap. Cheap enough to run on every turn.
 */
export const relevantFacts = (facts: Fact[], utterance: string, limit = FACTS_PER_TURN): Fact[] => {
  const q = new Set(words(utterance));
  const pinned = facts.filter((f) => f.pinned);
  const rest = facts
    .filter((f) => !f.pinned)
    .map((f) => ({ f, score: words(f.text).filter((w) => q.has(w)).length }))
    .sort((a, b) => b.score - a.score || b.f.createdAt - a.f.createdAt)
    .map((x) => x.f);
  return [...pinned, ...rest].slice(0, limit);
};

/** Find a contact by name or alias, forgivingly. Returns all equally good matches. */
export const findContacts = (contacts: Contact[], query: string): Contact[] => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const names = (c: Contact) => [c.name, ...(c.aliases ?? [])].map((n) => n.toLowerCase());
  const exact = contacts.filter((c) => names(c).includes(q));
  if (exact.length) return exact;
  const first = contacts.filter((c) => names(c).some((n) => n.split(/\s+/)[0] === q));
  if (first.length) return first;
  return contacts.filter((c) => names(c).some((n) => n.includes(q) || q.includes(n)));
};

/** What the model is told about a contact — never the number itself. */
export const describeContact = (c: Contact) =>
  `${c.name}${c.aliases?.length ? ` (also: ${c.aliases.join(', ')})` : ''}${c.phone ? ' · phone known' : ''}${c.email ? ' · email known' : ''}`;
