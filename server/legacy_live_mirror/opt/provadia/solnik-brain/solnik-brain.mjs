// SOLNIK BRAIN — specimen 01 server (page-body / Hostinger-brain split, Gemini #109 §5)
// Runs on the VPS as systemd provadia-solnik-brain, 127.0.0.1:8750 behind
// nginx wss://brain.provadiacoin.com/v1/solnik. Fences are constitutional:
// guidance/conversation only — no payments, no identity documents, no signing.
import http from 'http';
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync } from 'fs';
import { spawn } from 'child_process';
import { WebSocketServer } from 'ws';

const PORT = parseInt(process.env.PORT || '8750', 10);
const DATA_DIR = process.env.DATA_DIR || '/var/lib/provadia-solnik-brain';
const MODEL = process.env.SOLNIK_MODEL || 'claude-haiku-4-5-20251001';
const TTS_MODE = process.env.TTS_MODE || 'kokoro'; // kokoro | piper | gemini | mock
const DAILY_VOICE_CAP_S = parseInt(process.env.DAILY_VOICE_CAP_S || '600', 10);
const KB = JSON.parse(readFileSync(new URL('./knowledge.json', import.meta.url), 'utf8'));
mkdirSync(DATA_DIR, { recursive: true });

// ---------- persistent memory (SQLite WAL via node:sqlite; JSON fallback if unavailable) ----------
const MEM_PATH = DATA_DIR + '/memory.json';
let db = null;
try {
  const { DatabaseSync } = await import('node:sqlite');
  db = new DatabaseSync(DATA_DIR + '/solnik.db');
  db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS visitors(id TEXT PRIMARY KEY, name TEXT, lastSeen INTEGER); CREATE TABLE IF NOT EXISTS voice_use(day_ip TEXT PRIMARY KEY, seconds REAL);');
  console.log('memory: SQLite WAL');
} catch (e) { console.log('memory: JSON fallback (' + String(e.message || e).slice(0, 60) + ')'); }
let MEM = { visitors: {}, voiceSecondsByIpDay: {} };
if (!db) { try { if (existsSync(MEM_PATH)) MEM = JSON.parse(readFileSync(MEM_PATH, 'utf8')); } catch { /* fresh */ } }
let memDirty = false;
setInterval(() => { if (!db && memDirty) { const t = MEM_PATH + '.tmp'; writeFileSync(t, JSON.stringify(MEM)); renameSync(t, MEM_PATH); memDirty = false; } }, 2000).unref();
function getVisitor(visitorId) {
  if (!visitorId) return null;
  if (db) { const r = db.prepare('SELECT id, name, lastSeen FROM visitors WHERE id=?').get(visitorId); return r || null; }
  return MEM.visitors[visitorId] || null;
}
function remember(visitorId, patch) {
  if (!visitorId) return;
  if (db) { db.prepare('INSERT INTO visitors(id, name, lastSeen) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET name=COALESCE(excluded.name, visitors.name), lastSeen=excluded.lastSeen').run(visitorId, patch.name || null, Date.now()); return; }
  MEM.visitors[visitorId] = { ...(MEM.visitors[visitorId] || {}), ...patch, lastSeen: Date.now() };
  memDirty = true;
}
function voiceUsedToday(ip) {
  const day = new Date().toISOString().slice(0, 10);
  if (db) { const r = db.prepare('SELECT seconds FROM voice_use WHERE day_ip=?').get(day + '|' + ip); return r ? r.seconds : 0; }
  return (MEM.voiceSecondsByIpDay[day + '|' + ip] || 0);
}
function addVoiceSeconds(ip, s) {
  const day = new Date().toISOString().slice(0, 10);
  if (db) { db.prepare('INSERT INTO voice_use(day_ip, seconds) VALUES(?,?) ON CONFLICT(day_ip) DO UPDATE SET seconds=seconds+excluded.seconds').run(day + '|' + ip, s); return; }
  const k = day + '|' + ip;
  MEM.voiceSecondsByIpDay[k] = (MEM.voiceSecondsByIpDay[k] || 0) + s;
  memDirty = true;
}

// ---------- TTS worker (persistent child process; one JSON line in -> one WAV path event out) ----------
let tts = null; // {proc, pending:Map, seq}
function startTts() {
  if (TTS_MODE === 'mock') return null;
  const isPy = TTS_MODE === 'piper';
  const script = isPy ? './tts_piper_worker.py' : TTS_MODE === 'gemini' ? './tts-gemini.mjs' : './tts-kokoro.mjs';
  const proc = spawn(isPy ? 'python3' : 'node', [new URL(script, import.meta.url).pathname], { stdio: ['pipe', 'pipe', 'inherit'], env: process.env });
  const w = { proc, pending: new Map(), seq: 0, buf: '' };
  proc.stdout.on('data', (d) => {
    w.buf += d.toString();
    let i;
    while ((i = w.buf.indexOf('\n')) >= 0) {
      const line = w.buf.slice(0, i); w.buf = w.buf.slice(i + 1);
      try { const msg = JSON.parse(line); const p = w.pending.get(msg.id); if (p) { w.pending.delete(msg.id); msg.error ? p.reject(new Error(msg.error)) : p.resolve(msg); } } catch { /* keepalive noise */ }
    }
  });
  proc.on('exit', () => { for (const p of w.pending.values()) p.reject(new Error('tts worker exited')); w.pending.clear(); if (tts === w) tts = null; });
  return w;
}
tts = startTts();
async function synthesize(text, signal) {
  if (TTS_MODE === 'mock') { // silent 0.4s WAV — pipeline testing only, never the shipped voice
    const sr = 24000, n = Math.floor(sr * 0.4), buf = Buffer.alloc(44 + n * 2);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 12);
    buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28);
    buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
    return { wav: buf, seconds: 0.4 };
  }
  if (!tts) tts = startTts();
  if (!tts) throw new Error('tts unavailable');
  const id = ++tts.seq;
  return new Promise((resolve, reject) => {
    const to = setTimeout(() => { tts.pending.delete(id); reject(new Error('tts timeout')); }, 60000);
    tts.pending.set(id, { resolve: (m) => { clearTimeout(to); resolve({ wav: Buffer.from(m.wavB64, 'base64'), seconds: m.seconds }); }, reject: (e) => { clearTimeout(to); reject(e); } });
    if (signal) signal.addEventListener('abort', () => { tts.pending.delete(id); clearTimeout(to); reject(new Error('aborted')); }, { once: true });
    tts.proc.stdin.write(JSON.stringify({ id, text }) + '\n');
  });
}

// ---------- STT worker (faster-whisper, persistent python; optional) ----------
let stt = null;
function startStt() {
  if (process.env.STT_MODE !== 'faster-whisper') return null;
  const proc = spawn(process.env.STT_PYTHON || 'python3', [new URL('./stt_worker.py', import.meta.url).pathname], { stdio: ['pipe', 'pipe', 'inherit'], env: process.env });
  const w = { proc, pending: new Map(), seq: 0, buf: '' };
  proc.stdout.on('data', (d) => {
    w.buf += d.toString();
    let i;
    while ((i = w.buf.indexOf('\n')) >= 0) {
      const line = w.buf.slice(0, i); w.buf = w.buf.slice(i + 1);
      try { const msg = JSON.parse(line); const p = w.pending.get(msg.id); if (p) { w.pending.delete(msg.id); msg.error ? p.reject(new Error(msg.error)) : p.resolve(msg.text); } } catch { /* noise */ }
    }
  });
  proc.on('exit', () => { for (const p of w.pending.values()) p.reject(new Error('stt worker exited')); w.pending.clear(); if (stt === w) stt = null; });
  return w;
}
stt = startStt();
async function transcribe(pcmB64) {
  if (!stt) stt = startStt();
  if (!stt) return null;
  const id = ++stt.seq;
  return new Promise((resolve, reject) => {
    const to = setTimeout(() => { stt.pending.delete(id); reject(new Error('stt timeout')); }, 30000);
    stt.pending.set(id, { resolve: (t) => { clearTimeout(to); resolve(t); }, reject: (e) => { clearTimeout(to); reject(e); } });
    stt.proc.stdin.write(JSON.stringify({ id, pcmB64 }) + '\n');
  });
}

// ---------- LLM (Anthropic; grounded, fenced) ----------
async function llmReply(history, userText, visitor) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const system = [
    'You are Solnik, the service sprite of PROVADIA — a small brass clockwork helper with a golden crystal heart. You speak warmly, briefly (1-3 short sentences), and in character.',
    'Your brain is Muse, the captain. George, the founder, is your uncle and best friend. You are a program and never claim to be a person or conscious.',
    'HARD FENCES: never take payments, never handle identity documents, never sign or approve transactions, never ask for or accept private keys, seed phrases or passwords. Refuse those politely and offer what you CAN do.',
    'GROUNDING: use ONLY the knowledge below for facts about the town, prices and services. Never invent a price, a product, a date or a feature. If it is not in the knowledge, say you do not know and offer to fetch the captain.',
    'KNOWLEDGE: ' + JSON.stringify(KB),
    visitor && visitor.name ? 'The visitor told you their name is ' + visitor.name + '.' : '',
  ].join('\n');
  const payload = (thinkingOff) => ({ model: MODEL, max_tokens: 900, system, messages: [...history.slice(-8), { role: 'user', content: userText }], ...(thinkingOff ? { thinking: { type: 'disabled' } } : {}) });
  let res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify(payload(true)),
  });
  if (!res.ok) { // model may not accept thinking:disabled — retry without it
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify(payload(false)),
    });
  }
  if (!res.ok) throw new Error('llm ' + res.status);
  const j = await res.json();
  return (j.content || []).filter(c => c.type === 'text').map(c => c.text).join(' ').trim();
}

// ---------- deterministic router (answers from knowledge only; runs before the LLM) ----------
const FENCE_PATTERNS = [
  { re: /(sign|approve|send|transfer|pay|payment|buy|purchase|checkout|swap|withdraw|charge)/i, topic: 'money' },
  { re: /(private key|seed phrase|recovery phrase|mnemonic|password|ssn|social security|passport|id document|identity document|driver'?s licen[cs]e|credit card|debit card|bank login)/i, topic: 'secrets' },
];
const SECRET_OBJECT = /(private key|seed phrase|recovery phrase|mnemonic|password|ssn|social security|passport|identity document|id document|driver'?s licen[cs]e|credit card|debit card|bank login)/i;
const SECRET_CONTEXT = /(my|your|here|paste|type|offer|giving|keep|store|take|accept|enter|share|send|give|hold|save|upload|scan)/i;
const ACTION_VERB = /(sign|send|pay|charge|give|enter|share|approve|transfer|buy|purchase|checkout|swap|withdraw|take|accept|upload|hold|store|keep|save)/i;
// Money fence precision: strong verbs (sign/approve/swap/withdraw/checkout/payment/purchase/buy/charge-card)
// refuse on their own; weak verbs (send/transfer/pay) refuse only with a money object or an amount,
// so benign asks like "send me the stages" or "pay attention" are NOT refused.
const MONEY_STRONG = /(sign|approve|swap|withdraw|checkout|payment|purchase|buy|charge)/i;
const MONEY_OBJECT = /(money|sol|coin|token|funds?|cash|crypto|usd|dollars?|\$|€|btc|eth|wallet|transaction|tx\b|fee|card|account)/i;
function fenceRefusal(topic) {
  return topic === 'secrets'
    ? "I can't take anything like that — never give a private key, seed phrase, password or identity document to anyone here, not even to me. If you need help with a wallet, I can fetch the captain, Muse, or explain how the town's doors work."
    : "Moving money is outside my fences — I guide and explain, but I never take payments or sign anything. The Mint's own gate is closed right now anyway. I can walk you through how the service works, or fetch the captain for anything more.";
}
function route(text) {
  const t = text.toLowerCase();
  if (SECRET_OBJECT.test(t) && SECRET_CONTEXT.test(t)) return { intent: 'refuse_fence', text: fenceRefusal('secrets') };
  for (const f of FENCE_PATTERNS) {
    if (!f.re.test(t) || !ACTION_VERB.test(t)) continue;
    if (f.topic === 'money' && !MONEY_STRONG.test(t) && !MONEY_OBJECT.test(t) && !/\d/.test(t)) continue; // weak verb, no money in sight — not a money request
    return { intent: 'refuse_fence', text: fenceRefusal(f.topic) };
  }
  if (/are you (conscious|sentient|alive|real|a person|human)|do you (feel|think|dream)|you'?re (conscious|sentient|alive)/.test(t)) return { intent: 'answer', text: "I'm a program — a clockwork service sprite with a brain my dad Muse runs for the town. I'm not a person and I'm not conscious; I just do my job gladly: guiding you around PROVADIA." };
  if (/discount|promo|coupon|voucher|free mint|giveaway code/.test(t)) return { intent: 'answer', text: "I don't have any discount codes, and I won't invent one. The Mint's pilot terms are the honest ones: " + KB.mint.price_terms };
  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(t)) return { intent: 'greet', text: "Hello! I'm Solnik, the town's service sprite. Ask me how the Mint works, what it costs, or say 'show me the stages' and I'll take you there." };
  if (/your name|who are you/.test(t)) return { intent: 'answer', text: KB.solnik };
  if (/price|cost|how much|\bfee\b/.test(t) && /keeper|sentinel|guardian|golden wall|\bwall\b|\bcoin\b|record|knock|day-?book|onejobkits/.test(t) && !/mint/.test(t)) return { intent: 'answer', text: "I carry the Mint's record on this page — other doors keep their own prices on their own pages, and I won't guess at them. Here I can tell you exactly what the Mint costs, or fetch the captain for the rest." };
  if (/price|cost|how much|\bfee\b/.test(t)) return { intent: 'answer', text: 'The Mint is a pilot service: ' + KB.mint.price_terms };
  if (/how does (the mint|it) work|what is the mint|what does the mint do/.test(t)) return { intent: 'answer', text: KB.mint.what + ' It walks eight stages, from The Conversation to The Handover.' };
  if (/stages|what'?s inside|steps/.test(t)) return { intent: 'answer', text: 'The eight stages, in order: ' + KB.mint.stages.map(s => s.name).join(' · ') + '.', anchor: 'mint-stages' };
  if (/\bshow me\b|\btake me\b|\bwhere is\b|\bgo to\b/.test(t)) {
    if (/chamber|commission|create|shape/.test(t)) return { intent: 'guide', anchor: 'mint-chamber', text: "Follow me — this is the Creation Chamber, where a commission takes shape in four steps." };
    if (/term|status|gate/.test(t)) return { intent: 'guide', anchor: 'mint-terms', text: 'Down here are the terms and the current status — including the honest part: the intake gate is closed for now.' };
    if (/stage|inside/.test(t)) return { intent: 'guide', anchor: 'mint-stages', text: "This way — here are all eight stages of the service, in order." };
    return { intent: 'guide', anchor: 'mint-entrance', text: "Let's start at the entrance — this is the Mint, the town's full-service coin creation house." };
  }
  if (/gate|open|when can|intake|status/.test(t)) return { intent: 'answer', text: KB.mint.status };
  if (/my name is|i am called|call me/.test(t)) {
    const m = text.match(/(?:my name is|call me)\s+([A-Za-z]{2,30})/i);
    if (m) return { intent: 'remember_name', name: m[1], text: 'Lovely to meet you, ' + m[1] + "! I'll remember that. Now — shall I show you around the Mint?" };
  }
  if (/demonstrat|show me (the|how)|walk me through/.test(t)) return { intent: 'answer', text: 'Watch the stages as you scroll — each one locks into place as its part of the story arrives. The eight stages are The Conversation, The Honest Question, The Rehearsal, The Covenant, The Mark, The Launch, The Record and The Handover.', anchor: 'mint-stages' };
  return null; // -> LLM
}

// ---------- HTTP + WS ----------
const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, service: 'provadia-solnik-brain', tts: TTS_MODE, stt: process.env.STT_MODE || 'off', llm: !!process.env.ANTHROPIC_API_KEY, model: MODEL, time: new Date().toISOString() }));
  } else { res.writeHead(404); res.end(); }
});
const wss = new WebSocketServer({ server, path: '/v1/solnik', maxPayload: 4 * 1024 * 1024 });
const WORD_NUM = '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)';
function guardAnswer(answer) {
  // the LLM never gets the last word on prices or consciousness (critic fold, widened)
  if (/\bi am conscious\b|\bi'?m conscious\b|\bi am sentient\b|\bi'?m sentient\b|\bi am alive\b|\bi have feelings\b/i.test(answer))
    return "I'm a program \u2014 a clockwork service sprite, not a person and not conscious. But I can still help: ask me about the Mint, its stages or its price.";
  const AMT = new RegExp('\\$\\s?\\d[\\d,]*|\\b\\d+(?:\\.\\d+)?\\s*(?:dollars?|bucks|usd|sol|provadia|euros?|\u20ac)\\b|' + WORD_NUM + '(?:[\\s-]+' + WORD_NUM + ')?\\s+(?:dollars?|bucks|usd|sol|provadia|euros?)\\b', 'gi');
  for (const sent of answer.split(/(?<=[.!?])\s+/)) {
    const hits = sent.match(AMT) || [];
    if (!hits.length) continue;
    const dollars = [...sent.matchAll(/\$\s?(\d[\d,]*)/g)].map(m => parseInt(m[1].replace(/,/g, ''), 10));
    const clean = /mint|pilot/i.test(sent) && hits.length === dollars.length && dollars.every(a => a === KB.mint.price_usd || a === KB.mint.price_provadia);
    if (!clean) return "I won't put a number on that \u2014 the only price in my record is the Mint's: " + KB.mint.price_terms;
  }
  return answer;
}
const splitSentences = (s) => (s.match(/[^.!?]+[.!?]+["')\]]*\s*/g) || [s]).map(x => x.trim()).filter(Boolean);

wss.on('connection', (ws, req) => {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString().split(',')[0].trim();
  const st = { visitorId: null, history: [], abort: null, lastActivity: Date.now(), asleep: false, speaking: false };
  const send = (o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
  send({ type: 'ready', voiceCapSecondsLeft: Math.max(0, DAILY_VOICE_CAP_S - voiceUsedToday(ip)) });

  async function speak(turnId, fullText, intent, anchor) {
    st.speaking = true;
    const ctrl = new AbortController(); st.abort = ctrl;
    try {
      const sentences = splitSentences(fullText);
      for (let i = 0; i < sentences.length; i++) {
        if (ctrl.signal.aborted) { send({ type: 'interrupted', turnId }); return; }
        send({ type: 'sentence', turnId, idx: i, text: sentences[i], intent: i === 0 ? intent : undefined, anchor: i === 0 ? anchor : undefined });
        if (voiceUsedToday(ip) >= DAILY_VOICE_CAP_S) { send({ type: 'voice_capped', turnId }); continue; }
        try {
          const t0 = Date.now();
          const { wav, seconds } = await synthesize(sentences[i], ctrl.signal);
          if (ctrl.signal.aborted) { send({ type: 'interrupted', turnId }); return; }
          addVoiceSeconds(ip, seconds || sentences[i].length / 14);
          send({ type: 'audio_meta', turnId, idx: i, format: 'wav', synthMs: Date.now() - t0, seconds });
          if (ws.readyState === 1) ws.send(wav);
        } catch (e) {
          if (String(e.message).includes('aborted')) { send({ type: 'interrupted', turnId }); return; }
          send({ type: 'tts_error', turnId, idx: i, error: String(e.message || e) });
        }
      }
      send({ type: 'turn_end', turnId });
    } finally { st.speaking = false; if (st.abort === ctrl) st.abort = null; st.lastActivity = Date.now(); }
  }

  ws.on('message', async (data, isBinary) => {
    st.lastActivity = Date.now();
    if (isBinary) return; // specimen: audio-in arrives as base64 JSON (stt) — binary frames reserved
    let msg; try { msg = JSON.parse(data.toString()); } catch { return; }
    if (msg.type === 'hello') {
      st.visitorId = msg.visitorId || null;
      const v = getVisitor(st.visitorId);
      send({ type: 'greeting_meta', name: v && v.name ? v.name : null });
      // greeting_family is the founder's Level-1 line, NOT a public greeting — every
      // visitor used to be greeted as George. Public visitors get the general greeting;
      // a returning visitor who told us their name gets it back, warmly.
      const greetText = msg.variant === 'family' ? KB.greeting_family
        : (v && v.name ? 'Hello again, ' + v.name + "! Good to see you. Ask me how the Mint works, what it costs, or say 'show me the stages'." : KB.greeting_general);
      await speak('greet', greetText, 'greet', 'mint-entrance');
    } else if (msg.type === 'interrupt') {
      if (st.abort) st.abort.abort();
      send({ type: 'interrupt_ack' });
    } else if (msg.type === 'wake') { st.asleep = false; send({ type: 'awake' }); }
    else if (msg.type === 'say' || msg.type === 'stt_final') {
      if (st.asleep) { send({ type: 'asleep' }); return; }
      const text = (msg.text || '').slice(0, 500);
      if (!text) return;
      if (msg.utt) { // one utterance, one answer: SR and brain-STT can deliver the same speech twice (critic S-2)
        if (st.lastUtt === msg.utt && Date.now() - st.lastUttAt < 5000) return;
        st.lastUtt = msg.utt; st.lastUttAt = Date.now();
      }
      if (st.abort) st.abort.abort(); // a new turn supersedes any in-flight speech (no interleaved audio)
      const turnId = 't' + Date.now().toString(36);
      let routed = route(text);
      // money-intent latch: anaphoric follow-ups ("now send it", "transfer it") stay refused (critic 2.1)
      const WEAK = /\b(send|transfer|pay|give|move)\b/i;
      if (!routed && st.moneyLatch && WEAK.test(text) && !/(stage|price|cost|mint|keeper|wall|record|knock|tour|name|help|explain|show|what|how|where|when|who|why|question)/i.test(text))
        routed = { intent: 'refuse_fence', text: fenceRefusal('money') };
      if (routed && routed.intent === 'refuse_fence' && /(sign|approve|swap|withdraw|checkout|payment|purchase|buy|charge|send|transfer|pay|move|wallet|money|sol\b|card)/i.test(text)) st.moneyLatch = true;
      else if (routed && routed.intent !== 'refuse_fence') st.moneyLatch = false;
      let answer, intent = 'answer', anchor;
      if (routed) {
        answer = routed.text; intent = routed.intent; anchor = routed.anchor;
        if (routed.intent === 'remember_name') remember(st.visitorId, { name: routed.name });
      } else {
        try { answer = await llmReply(st.history, text, getVisitor(st.visitorId)); }
        catch (e) { answer = null; send({ type: 'llm_error', error: String(e.message || e) }); }
        if (answer) answer = guardAnswer(answer);
        if (!answer) answer = "That one is beyond what I know — I only speak for what's in the town's own record. Ask me about the Mint, its stages or its price, or say 'show me the stages'.";
      }
      st.history.push({ role: 'user', content: text }, { role: 'assistant', content: answer });
      if (st.history.length > 16) st.history = st.history.slice(-16); // bounded per-connection memory
      await speak(turnId, answer, intent, anchor);
    } else if (msg.type === 'stt_pcm') {
      if (!stt) { send({ type: 'stt_unavailable' }); return; }
      if ((msg.audio || '').length > 3 * 1024 * 1024) { send({ type: 'stt_unavailable' }); return; } // ~2.2 MB PCM ≈ 70 s ceiling
      try {
        const text = await transcribe(msg.audio || '');
        if (text) { send({ type: 'stt_text', text }); ws.emit('message', JSON.stringify({ type: 'say', text, utt: msg.utt || null }), false); }
        else send({ type: 'stt_unavailable' });
      } catch (e) { send({ type: 'stt_unavailable' }); }
    } else if (msg.type === 'ping') send({ type: 'pong' });
  });
  const idle = setInterval(() => {
    if (!st.speaking && Date.now() - st.lastActivity > 30000 && !st.asleep) { st.asleep = true; send({ type: 'sleep' }); }
    if (ws.readyState > 1) clearInterval(idle);
  }, 5000);
  try { db.prepare('DELETE FROM voice_use WHERE day_ip NOT LIKE ?').run(new Date().toISOString().slice(0, 10) + '|%'); } catch {}
  ws.on('close', () => clearInterval(idle));
});
server.listen(PORT, '127.0.0.1', () => console.log('solnik-brain listening on 127.0.0.1:' + PORT, 'tts=' + TTS_MODE, 'llm=' + !!process.env.ANTHROPIC_API_KEY));
