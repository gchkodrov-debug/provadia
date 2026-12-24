'use client';

/**
 * NEXUS — Setup: the personal-assistant sections
 *
 *  BRAIN      which engine thinks — Gemini, a local model via Ollama, an
 *             OpenJarvis server, or local-first with cloud fallback
 *  ASSISTANT  daily briefing, notifications, and everything NEXUS keeps for
 *             its person: memories, contacts, reminders, routines
 *  MUSIC      Spotify app keys, so "play …" plays exactly that
 *  PERFORMANCE  how hard NEXUS works the machine: start mode, power profile,
 *             ambient sound — kept in this browser, like other preferences
 */

import { useEffect, useState } from 'react';
import { useSnapshot } from 'valtio';

import {
  BRAIN_ENGINES,
  BRIEFING_SECTIONS,
  type BrainEngine,
  type BriefingSection,
  type NexusSettings,
} from '@/config/settings';
import { describeDue } from '@/core/assistant/reminders';
import { preferences } from '@/stores/preferences';
import { useAssistantDataStore } from '@/stores/useAssistantDataStore';
import { useSettingsStore, type TestResult } from '@/stores/useSettingsStore';
import {
  Card,
  ChipPicker,
  Code,
  Label,
  Link,
  ResultLine,
  SaveIndicator,
  SecretField,
  Segmented,
  Steps,
  Toggle,
  inputClass,
  primaryButton,
  quietButton,
  useAutosave,
} from './fields';
import { SectionHeader } from './sections';

/* ------------------------------------------------------------------ */
/* Brain                                                               */
/* ------------------------------------------------------------------ */

export function BrainSection() {
  const stored = useSettingsStore((s) => s.settings.brain);
  const writable = useSettingsStore((s) => s.writable);
  const geminiSet = useSettingsStore((s) => s.secrets?.GEMINI_API_KEY.set);
  const [draft, setDraft] = useState<NexusSettings['brain']>(stored);
  const save = useAutosave();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [models, setModels] = useState<string[]>([]);

  const update = (patch: Partial<NexusSettings['brain']>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    save.queue({ brain: next });
  };

  const usesLocal = draft.engine === 'local' || draft.engine === 'auto';
  const usesOJ = draft.engine === 'openjarvis';

  const test = async () => {
    setBusy(true);
    const r = usesOJ
      ? await useSettingsStore.getState().test('openjarvis', { value: draft.openjarvisUrl })
      : await useSettingsStore.getState().test('local', { value: draft.localUrl, extra: draft.localModel });
    setBusy(false);
    setResult(r);
    setModels(((r.detail as { models?: string[] })?.models ?? []).slice(0, 20));
  };

  return (
    <>
      <SectionHeader
        eyebrow="STEP · BRAIN"
        title="Where should NEXUS think?"
        description="After OpenJarvis: a personal assistant should think on your own machine when it can, and reach for the cloud only when it must. Pick the balance. Everything else — voice, memory, reminders, app control — works the same whichever you choose."
        powers="EVERY ANSWER"
        right={<SaveIndicator state={save.state} error={save.error} />}
      />
      <div className="grid gap-5">
        <div className="grid grid-cols-2 gap-3">
          {BRAIN_ENGINES.map((e) => (
            <button
              key={e.id}
              type="button"
              disabled={!writable}
              onClick={() => update({ engine: e.id as BrainEngine })}
              className={`rounded-xl border p-4 text-left transition-colors ${
                draft.engine === e.id
                  ? 'border-holo/60 bg-holo/[0.12] shadow-[0_0_40px_-18px_rgba(90,169,255,0.8)]'
                  : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20'
              }`}
            >
              <span className="flex items-center justify-between">
                <span className="text-[16px] text-chrome-white">{e.label}</span>
                <span className={`size-2.5 rounded-full border ${draft.engine === e.id ? 'border-holo bg-holo' : 'border-white/30'}`} />
              </span>
              <span className="mt-1.5 block text-[12.5px] leading-snug text-chrome-3">{e.blurb}</span>
            </button>
          ))}
        </div>

        {draft.engine === 'gemini' && !geminiSet && (
          <Card className="border-alert/30 bg-alert/[0.06]">
            <p className="text-[13.5px] text-chrome-1">Gemini needs its key — set it in the Intelligence step.</p>
          </Card>
        )}

        {usesLocal && (
          <Card>
            <Label>LOCAL MODEL · OLLAMA</Label>
            <Steps
              steps={[
                <>Install Ollama from <Link href="https://ollama.com/download">ollama.com/download</Link> (macOS, Windows, Linux) and open it.</>,
                <>Pull a model that can use tools — <Code>ollama pull llama3.2</Code> (3B, fast) or <Code>ollama pull qwen2.5:7b</Code> (better at actions).</>,
                <>Press <b className="font-medium text-chrome-white">Test</b> — NEXUS lists what you have.</>,
              ]}
            />
            <div className="mt-4 grid grid-cols-[1.4fr_1fr_auto] gap-2">
              <input value={draft.localUrl} onChange={(e) => update({ localUrl: e.target.value })} className={`${inputClass} font-mono`} disabled={!writable} aria-label="Ollama address" />
              <input
                value={draft.localModel}
                onChange={(e) => update({ localModel: e.target.value })}
                className={`${inputClass} font-mono`}
                list="nexus-local-models"
                placeholder="llama3.2"
                disabled={!writable}
                aria-label="Local model"
              />
              <button type="button" onClick={test} disabled={busy} className={quietButton}>
                {busy ? 'TESTING…' : 'TEST'}
              </button>
              <datalist id="nexus-local-models">
                {models.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
            <ResultLine result={result} />
            {models.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {models.map((m) => (
                  <button key={m} type="button" onClick={() => update({ localModel: m })} className={quietButton}>
                    {m}
                  </button>
                ))}
              </div>
            )}
          </Card>
        )}

        {usesOJ && (
          <Card>
            <Label>OPENJARVIS SERVER</Label>
            <Steps
              steps={[
                <>Install OpenJarvis (macOS, Linux, or WSL2 on Windows): <Code>curl -fsSL https://open-jarvis.github.io/OpenJarvis/install.sh | bash</Code> — see <Link href="https://github.com/open-jarvis/OpenJarvis">github.com/open-jarvis/OpenJarvis</Link>. It brings Ollama and a starter model.</>,
                <>Its API server is an optional extra the installer leaves out. Add it with <Code>uv pip install --python ~/.openjarvis/.venv/bin/python -e &quot;$HOME/.openjarvis/src[server]&quot;</Code></>,
                <>Start it: <Code>JARVIS_NUM_CTX=12288 jarvis serve</Code> — it listens on <Code>127.0.0.1:8000</Code>. (The setting is a context window that fits NEXUS with room to spare; OpenJarvis&apos;s default of 16K made the model take about 8 GB instead of 3.5 GB.) Then press <b className="font-medium text-chrome-white">Test</b>: NEXUS sends it one real question. Leave the model empty to use OpenJarvis&apos;s default.</>,
              ]}
            />
            <div className="mt-4 grid grid-cols-[1.4fr_1fr_auto] gap-2">
              <input value={draft.openjarvisUrl} onChange={(e) => update({ openjarvisUrl: e.target.value })} className={`${inputClass} font-mono`} disabled={!writable} aria-label="OpenJarvis address" />
              <input value={draft.openjarvisModel} onChange={(e) => update({ openjarvisModel: e.target.value })} className={`${inputClass} font-mono`} placeholder="default" disabled={!writable} aria-label="OpenJarvis model" />
              <button type="button" onClick={test} disabled={busy} className={quietButton}>
                {busy ? 'TESTING…' : 'TEST'}
              </button>
            </div>
            <ResultLine result={result} />
          </Card>
        )}

        {draft.engine === 'auto' && (
          <p className="text-[12.5px] leading-relaxed text-chrome-3">
            Local first: your model answers; questions about news, scores, prices and anything else live go to Gemini with
            web search, and if the local model isn&apos;t running, Gemini answers instead — the system log says which.
          </p>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Assistant                                                           */
/* ------------------------------------------------------------------ */

export function AssistantSection() {
  const stored = useSettingsStore((s) => s.settings.assistant);
  const routines = useSettingsStore((s) => s.settings.routines);
  const writable = useSettingsStore((s) => s.writable);
  const [draft, setDraft] = useState<NexusSettings['assistant']>(stored);
  const save = useAutosave();
  const data = useAssistantDataStore();
  const [permission, setPermission] = useState<string>(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);

  useEffect(() => {
    if (!data.loaded) void data.load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (patch: Partial<NexusSettings['assistant']>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    save.queue({ assistant: next });
  };

  return (
    <>
      <SectionHeader
        eyebrow="STEP · ASSISTANT"
        title="Your personal assistant"
        description="A daily briefing, reminders NEXUS fires itself, and what it remembers about you. All of it is kept on this machine in .nexus/ — never committed, never sent anywhere except the parts a request needs."
        powers="BRIEFING · REMINDERS · MEMORY · CONTACTS · ROUTINES"
        right={<SaveIndicator state={save.state} error={save.error} />}
      />
      <div className="grid gap-5">
        <Card>
          <Label hint="Empty: off">DAILY BRIEFING</Label>
          <div className="flex items-center gap-3">
            <div className="w-44 shrink-0">
              <input
                type="time"
                value={draft.briefingTime}
                onChange={(e) => update({ briefingTime: e.target.value })}
                className={inputClass}
                disabled={!writable}
                aria-label="Daily briefing time"
              />
            </div>
            {draft.briefingTime && (
              <button type="button" onClick={() => update({ briefingTime: '' })} className={`${quietButton} whitespace-nowrap`}>
                TURN OFF
              </button>
            )}
          </div>
          <p className="mt-2 text-[12.5px] text-chrome-3">
            At this time each day — if NEXUS is open — it reads you your briefing. Say “brief me” any time.
          </p>
          <div className="mt-4">
            <ChipPicker
              items={BRIEFING_SECTIONS.map((b) => ({ id: b.id, label: b.label }))}
              selected={draft.briefingSections}
              onToggle={(id) => {
                const s = id as BriefingSection;
                const next = draft.briefingSections.includes(s) ? draft.briefingSections.filter((x) => x !== s) : [...draft.briefingSections, s];
                update({ briefingSections: next });
              }}
              disabled={!writable}
            />
          </div>
        </Card>

        <Card>
          <Toggle
            checked={draft.notify}
            onChange={(v) => update({ notify: v })}
            label="Show reminders as system notifications"
            description="Reminders are always spoken and shown in NEXUS; this also puts them in your notification centre."
            disabled={!writable}
          />
          {draft.notify && permission !== 'granted' && permission !== 'unsupported' && (
            <button
              type="button"
              onClick={async () => setPermission(await Notification.requestPermission())}
              className={`${primaryButton} mt-3`}
            >
              {permission === 'denied' ? 'BLOCKED IN BROWSER SETTINGS' : 'ALLOW NOTIFICATIONS'}
            </button>
          )}
        </Card>

        <Card>
          <Label hint={`${data.facts.length} saved`}>WHAT NEXUS REMEMBERS</Label>
          <AddFact />
          <ul className="mt-3 grid gap-1.5">
            {data.facts.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[13.5px]">
                <span className="text-chrome-1">{f.text}</span>
                <span className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => void data.pin(f.id, !f.pinned)}
                    className={`value-mono rounded px-2 py-1 text-[9.5px] tracking-[0.16em] ${f.pinned ? 'text-gold' : 'text-chrome-3 hover:text-chrome-white'}`}
                    title="Pinned facts are always in mind"
                  >
                    {f.pinned ? 'PINNED' : 'PIN'}
                  </button>
                  <button type="button" onClick={() => void data.forget({ id: f.id })} className="rounded px-2 py-1 text-chrome-3 hover:bg-white/10 hover:text-chrome-white" aria-label="Forget">
                    ×
                  </button>
                </span>
              </li>
            ))}
          </ul>
          {data.facts.length === 0 && (
            <p className="mt-3 text-[12.5px] text-chrome-3">Tell NEXUS things worth keeping — “I prefer lo-fi when I work”. It saves them here.</p>
          )}
        </Card>

        <Card>
          <Label hint="For WhatsApp and iMessage">CONTACTS</Label>
          <AddContact />
          <ul className="mt-3 grid gap-1.5">
            {data.contacts.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[13.5px]">
                <span className="text-chrome-white">
                  {c.name}
                  {c.aliases?.length ? <span className="ml-2 text-chrome-3">({c.aliases.join(', ')})</span> : null}
                </span>
                <span className="flex items-center gap-3">
                  <span className="value-mono text-[11px] text-chrome-3">{c.phone ?? c.email ?? ''}</span>
                  <button type="button" onClick={() => void data.removeContact(c.id)} className="rounded px-2 py-1 text-chrome-3 hover:bg-white/10 hover:text-chrome-white" aria-label={`Remove ${c.name}`}>
                    ×
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] leading-relaxed text-chrome-3">
            Numbers stay on this machine — the AI only ever sees names. On a Mac, people in your Contacts app work too.
          </p>
        </Card>

        <Card>
          <Label hint={`${data.reminders.length} upcoming`}>REMINDERS</Label>
          {data.reminders.length === 0 ? (
            <p className="text-[12.5px] text-chrome-3">None. Say “remind me to call the bank at four”.</p>
          ) : (
            <ul className="grid gap-1.5">
              {data.reminders.map((r) => (
                <li key={r.id} className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[13.5px]">
                  <span>
                    <span className="text-chrome-white">{r.text}</span>
                    <span className="ml-2 text-[12px] text-chrome-3">
                      {describeDue(new Date(r.due))}
                      {r.repeat ? ` · ${r.repeat}` : ''}
                    </span>
                  </span>
                  <button type="button" onClick={() => void data.cancelReminder({ id: r.id })} className="rounded px-2 py-1 text-chrome-3 hover:bg-white/10 hover:text-chrome-white" aria-label="Cancel">
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <Label hint="Run by name: “start focus”">ROUTINES</Label>
          {routines.length === 0 ? (
            <p className="text-[12.5px] leading-relaxed text-chrome-3">
              Say “make a routine called focus that opens VS Code, plays lo-fi on Spotify and sets the volume to 30”.
            </p>
          ) : (
            <ul className="grid gap-2">
              {routines.map((r) => (
                <li key={r.id} className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] text-chrome-white">{r.name}</span>
                    <button
                      type="button"
                      onClick={() => void useSettingsStore.getState().save({ settings: { routines: routines.filter((x) => x.id !== r.id) } })}
                      className="rounded px-2 py-1 text-chrome-3 hover:bg-white/10 hover:text-chrome-white"
                      aria-label={`Delete ${r.name}`}
                    >
                      ×
                    </button>
                  </div>
                  <ol className="mt-1.5 list-decimal pl-5 text-[12.5px] text-chrome-2">
                    {r.steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

function AddFact() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<TestResult | null>(null);
  const add = async () => {
    const r = await useAssistantDataStore.getState().remember(text.trim());
    setResult(r.ok ? null : { ok: false, message: r.error ?? 'Could not save.' });
    if (r.ok) setText('');
  };
  return (
    <div>
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && text.trim() && void add()} placeholder="Something NEXUS should always know" className={inputClass} />
        <button type="button" onClick={() => void add()} disabled={!text.trim()} className={primaryButton}>
          ADD
        </button>
      </div>
      <ResultLine result={result} />
    </div>
  );
}

function AddContact() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<TestResult | null>(null);
  const add = async () => {
    const r = await useAssistantDataStore.getState().saveContact({ name: name.trim(), phone: phone.trim() || undefined });
    setResult(r.ok ? { ok: true, message: `Saved ${name.trim()}.` } : { ok: false, message: r.error ?? 'Could not save.' });
    if (r.ok) {
      setName('');
      setPhone('');
    }
  };
  return (
    <div>
      <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className={inputClass} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className={`${inputClass} font-mono`} />
        <button type="button" onClick={() => void add()} disabled={!name.trim()} className={primaryButton}>
          SAVE
        </button>
      </div>
      <ResultLine result={result} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Music                                                               */
/* ------------------------------------------------------------------ */

/** The callback Spotify must know about — on whatever port NEXUS is running. */
const spotifyRedirectUri = () =>
  typeof window === 'undefined' ? 'http://127.0.0.1:3000/api/spotify/callback' : `http://127.0.0.1:${window.location.port || '80'}/api/spotify/callback`;

export function MusicSection() {
  const platform = useSettingsStore((s) => s.platform);
  const keysSet = useSettingsStore((s) => !!s.secrets?.SPOTIFY_CLIENT_ID.set && !!s.secrets?.SPOTIFY_CLIENT_SECRET.set);
  const connected = useSettingsStore((s) => !!s.secrets?.SPOTIFY_REFRESH_TOKEN?.set);
  const writable = useSettingsStore((s) => s.writable);
  const [result, setResult] = useState<TestResult | null>(null);
  const [redirectUri, setRedirectUri] = useState('http://127.0.0.1:3000/api/spotify/callback');

  useEffect(() => {
    setRedirectUri(spotifyRedirectUri());
    const onMessage = (e: MessageEvent) => {
      const d = e.data as { nexus?: string; ok?: boolean } | null;
      if (d?.nexus !== 'spotify') return;
      void useSettingsStore.getState().load();
      setResult(
        d.ok
          ? { ok: true, message: 'Spotify account connected.' }
          : { ok: false, message: 'Not connected — the Spotify window says why.' },
      );
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const connect = () => {
    setResult(null);
    window.open('/api/spotify/login', 'nexus-spotify', 'width=520,height=760');
  };
  const disconnect = async () => {
    const r = await useSettingsStore.getState().save({ secrets: { SPOTIFY_REFRESH_TOKEN: '' } });
    setResult(r.ok ? { ok: true, message: 'Disconnected. NEXUS no longer has access to your Spotify account.' } : { ok: false, message: r.error ?? 'Could not disconnect.' });
  };

  return (
    <>
      <SectionHeader
        eyebrow="STEP · MUSIC"
        title="Play exactly what you ask for"
        description="“Play Blinding Lights”, “play some lo-fi”, “put on Arijit Singh”. Spotify's app can play any song, but it can't search on its own — Spotify's free developer keys let NEXUS find the exact track, artist or playlist. Without them, NEXUS opens Spotify's search for you."
        powers="“PLAY …” · ROUTINES"
      />
      <div className="grid gap-5">
        <Card>
          <Label>FREE SPOTIFY KEYS · ABOUT 2 MINUTES</Label>
          <Steps
            steps={[
              <>Open the <Link href="https://developer.spotify.com/dashboard">Spotify developer dashboard</Link> and log in with your Spotify account.</>,
              <>Click <b className="font-medium text-chrome-white">Create app</b>. Any name; for Redirect URI enter <Code>{redirectUri}</Code>; tick <b className="font-medium text-chrome-white">Web API</b>; save.</>,
              <>Open the app&apos;s <b className="font-medium text-chrome-white">Settings</b> and copy the <b className="font-medium text-chrome-white">Client ID</b> and <b className="font-medium text-chrome-white">Client secret</b> below.</>,
            ]}
          />
        </Card>
        <Card className="grid gap-5">
          <SecretField name="SPOTIFY_CLIENT_ID" label="CLIENT ID" placeholder="32 characters" optional plain />
          <SecretField name="SPOTIFY_CLIENT_SECRET" label="CLIENT SECRET" placeholder="32 characters" test="spotify" optional />
        </Card>
        <Card>
          <Label hint="Optional · Spotify Premium">YOUR SPOTIFY ACCOUNT</Label>
          <p className="text-[13.5px] leading-relaxed text-chrome-1">
            With the keys alone, NEXUS plays any <b className="font-medium text-chrome-white">song</b> you name
            {platform === 'darwin' ? ', and any playlist, album or artist' : ''}.
            {platform === 'darwin'
              ? ' Connecting your account adds one thing on a Mac: playing on your phone or another speaker when Spotify isn’t installed here.'
              : ' On Windows, Spotify only plays a song by itself — a playlist or album link just opens its page. Connect your account and NEXUS asks Spotify to start exactly what you named, on this computer.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {connected ? (
              <>
                <span className="value-mono rounded-md border border-[#1ed760]/40 bg-[#1ed760]/10 px-3 py-1.5 text-[11px] tracking-[0.2em] text-[#1ed760]">CONNECTED</span>
                <button type="button" onClick={() => void disconnect()} disabled={!writable} className={quietButton}>
                  DISCONNECT
                </button>
              </>
            ) : (
              <button type="button" onClick={connect} disabled={!keysSet || !writable} className={primaryButton}>
                CONNECT SPOTIFY ACCOUNT
              </button>
            )}
            {!keysSet && <span className="text-[12px] text-chrome-3">Add the keys above first.</span>}
          </div>
          <ResultLine result={result} />
          <p className="mt-3 text-[12px] leading-relaxed text-chrome-3">
            The redirect URI above must be in your Spotify app&apos;s settings exactly as shown. NEXUS asks only to read
            and control playback — not your library, playlists or profile — and keeps the access token in .env.local on
            this machine. Spotify lets apps start playback for Premium accounts only; on Free, NEXUS keeps using the
            keys-only path.
          </p>
        </Card>
        <Card>
          <Label>ALSO WORKS</Label>
          <ul className="space-y-2 text-[13.5px] text-chrome-1">
            {platform === 'darwin' && <li><b className="font-medium text-chrome-white">Apple Music</b> — “play Bohemian Rhapsody on Apple Music” plays from your library. No keys.</li>}
            <li><b className="font-medium text-chrome-white">YouTube Music</b> — “play lo-fi on YouTube” opens it in your browser. No keys.</li>
            <li>Play, pause, skip and volume work with whatever is playing, keys or not.</li>
          </ul>
          <p className="mt-3 text-[12px] text-chrome-3">Needs Desktop control turned on.</p>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Performance                                                         */
/* ------------------------------------------------------------------ */

const POWER = [
  {
    id: 'max',
    label: 'Max',
    blurb: 'Always 60 fps in the room at full Retina sharpness. For a plugged-in machine and a big screen.',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    blurb: '60 fps while you interact, 30 when settled, 20 after a quiet minute; rendered at up to 1.5× density. You won\'t see the difference; your fan will.',
  },
  {
    id: 'saver',
    label: 'Saver',
    blurb: 'Half those rates, the lighter rendering profile and no ambient sound. For battery.',
  },
] as const;

export function PerformanceSection() {
  const { app, audio } = useSnapshot(preferences);
  return (
    <>
      <SectionHeader
        eyebrow="STEP · PERFORMANCE"
        title="Light on your machine"
        description="NEXUS can be a full 3-D room or a quiet assistant in a window. Pick how it starts and how hard it works — these live in this browser and change instantly."
        powers="MEMORY · CPU · BATTERY"
      />
      <div className="grid gap-5">
        <Card>
          <Label hint="Switch any time: M, or say “assistant mode”">START IN</Label>
          <Segmented
            value={app.mode}
            options={[
              { id: 'immersive', label: 'IMMERSIVE ROOM' },
              { id: 'assistant', label: 'ASSISTANT' },
            ]}
            onChange={(v) => {
              preferences.app.mode = v;
            }}
          />
          <p className="mt-3 text-[12.5px] leading-relaxed text-chrome-3">
            Assistant mode is the same NEXUS — voice, memory, reminders, messages, music, desktop control — without the 3-D
            room: no WebGL, no camera, no hand tracking. It idles at a fraction of the CPU and is the right choice for
            keeping NEXUS open all day.
          </p>
        </Card>

        <Card>
          <Label>POWER PROFILE · THE 3-D ROOM</Label>
          <div className="grid grid-cols-3 gap-3">
            {POWER.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  preferences.app.power = p.id;
                }}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  app.power === p.id ? 'border-holo/60 bg-holo/[0.12]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20'
                }`}
              >
                <span className="text-[15px] text-chrome-white">{p.label}</span>
                <span className="mt-1.5 block text-[12px] leading-snug text-chrome-3">{p.blurb}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <Toggle
            checked={audio.ambient}
            onChange={(v) => {
              preferences.audio.ambient = v;
            }}
            label="Ambient sound in the room"
            description="A soft synthesised pad under the 3-D room. Off in Assistant mode and on Saver. With nothing to play, NEXUS stops its audio engine entirely until the next sound."
          />
        </Card>

        <Card>
          <Label>RUN IT THE LIGHT WAY</Label>
          <p className="text-[13.5px] leading-relaxed text-chrome-1">
            <Code>npm run dev</Code> is for changing NEXUS&apos;s code: it recompiles as you edit and holds about 2 GB for the
            server alone. For using NEXUS, start it with
          </p>
          <p className="my-3">
            <Code>npm run nexus</Code>
          </p>
          <p className="text-[12.5px] leading-relaxed text-chrome-3">
            It builds once — again only after something changes — and runs the production server, which needs about a
            tenth of that. Then open <Code>http://127.0.0.1:3000</Code>.
          </p>
        </Card>
      </div>
    </>
  );
}
