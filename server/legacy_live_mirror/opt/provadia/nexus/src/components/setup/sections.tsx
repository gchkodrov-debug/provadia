'use client';

/**
 * NEXUS — Setup sections
 *
 * One section per thing a person configures. Each says what it powers, how to
 * get what it needs in plain steps with direct links, and lets them test it
 * before moving on. Non-secret settings save themselves as they are edited;
 * keys save on an explicit click and are never shown back.
 */

import { useMemo, useState, type ReactNode } from 'react';
import { useSnapshot } from 'valtio';

import {
  CRYPTO_PRESETS,
  INDEX_REGIONS,
  LEAGUE_CATALOG,
  MARKET_MODES,
  NEWS_CATALOG,
  SECTORS,
  WATCHLIST_PRESETS,
  type IndexRegion,
  type MarketMode,
  type NewsFeed,
  type NexusSettings,
} from '@/config/settings';
import type { Holding, Sector } from '@/config/sources';
import { preferences } from '@/stores/preferences';
import { useDesktopStore } from '@/stores/useDesktopStore';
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
  SymbolEditor,
  Toggle,
  inputClass,
  primaryButton,
  quietButton,
  useAutosave,
} from './fields';

/* ------------------------------------------------------------------ */
/* Frame                                                               */
/* ------------------------------------------------------------------ */

export function SectionHeader({
  eyebrow,
  title,
  description,
  powers,
  right,
}: {
  eyebrow: string;
  title: string;
  description: ReactNode;
  powers?: string;
  right?: ReactNode;
}) {
  return (
    <header className="mb-7">
      <div className="flex items-center justify-between gap-4">
        <span className="value-mono text-[10.5px] tracking-[0.34em] text-holo">{eyebrow}</span>
        {right}
      </div>
      <h2 className="mt-2.5 text-[30px] font-light leading-tight tracking-[-0.01em] text-chrome-white">{title}</h2>
      <p className="mt-2.5 max-w-[640px] text-[14.5px] leading-relaxed text-chrome-1">{description}</p>
      {powers && (
        <p className="value-mono mt-3.5 text-[10px] tracking-[0.24em] text-chrome-3">
          POWERS · <span className="text-chrome-2">{powers}</span>
        </p>
      )}
    </header>
  );
}

function ReadOnlyNote({ vars }: { vars: string[] }) {
  const writable = useSettingsStore((s) => s.writable);
  if (writable) return null;
  return (
    <Card className="mb-6 border-alert/30 bg-alert/[0.06]">
      <p className="text-[13.5px] leading-relaxed text-chrome-1">
        This copy of NEXUS can&apos;t save settings from the browser — it is either hosted, or opened from another
        device. Set {vars.length > 1 ? 'these environment variables' : 'this environment variable'} where it runs
        instead: {vars.map((v, i) => (
          <span key={v}>
            {i ? ', ' : ''}
            <Code>{v}</Code>
          </span>
        ))}
        .
      </p>
    </Card>
  );
}

/** Local draft of one settings branch, autosaved as it changes. */
function useBranch<K extends keyof NexusSettings>(key: K) {
  const stored = useSettingsStore((s) => s.settings[key]);
  const [draft, setDraft] = useState<NexusSettings[K]>(stored);
  const save = useAutosave();
  const update = (next: NexusSettings[K]) => {
    setDraft(next);
    save.queue({ [key]: next });
  };
  return { draft, update, save };
}

/* ------------------------------------------------------------------ */
/* 1 · Welcome                                                         */
/* ------------------------------------------------------------------ */

export function WelcomeSection() {
  const { draft, update, save } = useBranch('profile');
  const platform = useSettingsStore((s) => s.platform);
  const platformName = platform === 'darwin' ? 'macOS' : platform === 'win32' ? 'Windows' : platform === 'linux' ? 'Linux' : 'this system';

  return (
    <>
      <SectionHeader
        eyebrow="WELCOME"
        title="Let's set NEXUS up."
        description="A few minutes, one thing at a time. Only the first step is needed for NEXUS to think and speak; everything else is optional and can be done later — every card works with sensible defaults, and the ones that need an account say so instead of showing made-up numbers."
        right={<SaveIndicator state={save.state} error={save.error} />}
      />

      <div className="grid gap-5">
        <Card>
          <Label>WHAT SHOULD NEXUS CALL YOU?</Label>
          <input
            value={draft.name}
            onChange={(e) => update({ name: e.target.value })}
            placeholder="Your first name (optional)"
            className={inputClass}
            maxLength={60}
          />
        </Card>

        <Card>
          <Label>WHAT YOU'LL NEED</Label>
          <ul className="space-y-2.5 text-[13.5px] text-chrome-1">
            <li className="flex gap-3">
              <span className="value-mono w-24 shrink-0 text-[10px] tracking-[0.2em] text-alert-bright">RECOMMENDED</span>
              A free Google AI Studio key — the assistant's brain and voice.
            </li>
            <li className="flex gap-3">
              <span className="value-mono w-24 shrink-0 text-[10px] tracking-[0.2em] text-chrome-3">OPTIONAL</span>
              A calendar link, an Instagram token, a GitHub username — each lights up one card.
            </li>
            <li className="flex gap-3">
              <span className="value-mono w-24 shrink-0 text-[10px] tracking-[0.2em] text-flux">NO KEY</span>
              Weather, markets, news and sports work straight away. You only choose what they show.
            </li>
          </ul>
        </Card>

        <Card>
          <Label>PRIVATE BY DESIGN</Label>
          <p className="text-[13.5px] leading-relaxed text-chrome-1">
            Keys are stored on this {platformName} machine in <Code>.env.local</Code>; your choices in{' '}
            <Code>.nexus/settings.json</Code>. Neither is ever committed to git, and keys are never sent back to the
            browser — this screen only ever shows their last four characters. Camera frames for hand tracking are
            processed on-device and never leave it.
          </p>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 2 · Intelligence                                                    */
/* ------------------------------------------------------------------ */

export function IntelligenceSection() {
  const prefs = useSnapshot(preferences);
  const [advanced, setAdvanced] = useState(false);

  return (
    <>
      <SectionHeader
        eyebrow="STEP · INTELLIGENCE"
        title="Give NEXUS a mind and a voice"
        description="NEXUS thinks and speaks with Google's Gemini. The key is free for personal use and takes about a minute to create."
        powers="THE ASSISTANT · VOICE · HUMAN FORM"
      />
      <ReadOnlyNote vars={['GEMINI_API_KEY']} />

      <div className="grid gap-5">
        <Card>
          <Label>HOW TO GET A KEY</Label>
          <Steps
            steps={[
              <>
                Open <Link href="https://aistudio.google.com/apikey">Google AI Studio → API keys</Link> and sign in
                with any Google account.
              </>,
              <>Click <b className="font-medium text-chrome-white">Create API key</b>. If asked, pick or create a project.</>,
              <>
                Copy the key — it starts with <Code>AIza</Code> — paste it below, then press <b className="font-medium text-chrome-white">Test</b> and <b className="font-medium text-chrome-white">Save</b>.
              </>,
            ]}
          />
        </Card>

        <Card>
          <SecretField name="GEMINI_API_KEY" label="GEMINI API KEY" placeholder="AIza…" test="gemini" />
        </Card>

        <Card>
          <Label>VOICE</Label>
          <Segmented
            value={prefs.audio.voiceMode}
            options={[
              { id: 'instant', label: 'INSTANT' },
              { id: 'studio', label: 'STUDIO' },
            ]}
            onChange={(v) => {
              preferences.audio.voiceMode = v;
            }}
          />
          <p className="mt-3 text-[13px] leading-relaxed text-chrome-3">
            <b className="font-medium text-chrome-1">Instant</b> uses your computer's built-in voice and starts speaking
            immediately. <b className="font-medium text-chrome-1">Studio</b> uses Gemini's voice — richer, but each
            sentence takes a few seconds. You can switch any time from the chip under the microphone.
          </p>
        </Card>

        <div>
          <button type="button" onClick={() => setAdvanced((a) => !a)} className={quietButton}>
            {advanced ? 'HIDE ADVANCED' : 'ADVANCED'}
          </button>
          {advanced && (
            <Card className="mt-3">
              <SecretField
                name="GEMINI_MODEL"
                label="PIN A MODEL (OPTIONAL)"
                placeholder="Leave empty to use the built-in fallback chain"
                optional
                plain
              />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3 · Location & units                                                */
/* ------------------------------------------------------------------ */

interface Place {
  label: string;
  short: string;
  latitude: number;
  longitude: number;
}

export function LocationSection() {
  const loc = useBranch('location');
  const units = useBranch('units');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const writable = useSettingsStore((s) => s.writable);

  const search = async () => {
    setBusy(true);
    const r = await useSettingsStore.getState().test('location', { value: query });
    setBusy(false);
    setResult(r.ok ? null : r);
    setPlaces(r.ok ? ((r.detail as Place[]) ?? []) : []);
  };

  return (
    <>
      <SectionHeader
        eyebrow="STEP · PLACE"
        title="Where are you?"
        description="Your city drives the Weather card — and the weather drives the room: rain falls, fog thickens, the light follows your real time of day."
        powers="WEATHER CARD · THE ROOM'S ATMOSPHERE"
        right={<SaveIndicator state={loc.save.state === 'idle' ? units.save.state : loc.save.state} error={loc.save.error ?? units.save.error} />}
      />

      <div className="grid gap-5">
        <Card>
          <Label hint={<span className="text-chrome-2">Now: {loc.draft.label}</span>}>CITY</Label>
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void search()}
              placeholder="Search for your city"
              className={inputClass}
              disabled={!writable}
            />
            <button type="button" onClick={search} disabled={busy || query.trim().length < 2} className={primaryButton}>
              {busy ? 'SEARCHING…' : 'SEARCH'}
            </button>
          </div>
          <ResultLine result={result} />
          {places.length > 0 && (
            <div className="mt-3 grid gap-1.5">
              {places.map((p) => (
                <button
                  key={`${p.latitude},${p.longitude}`}
                  type="button"
                  onClick={() => {
                    loc.update({ ...loc.draft, label: p.short, latitude: p.latitude, longitude: p.longitude });
                    setPlaces([]);
                    setQuery('');
                    setResult({ ok: true, message: `Weather will now come from ${p.label}.` });
                  }}
                  className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-left text-[13.5px] text-chrome-1 transition-colors hover:border-holo/50 hover:bg-holo/10 hover:text-chrome-white"
                >
                  {p.label}
                  <span className="value-mono text-[10px] text-chrome-3">
                    {p.latitude.toFixed(2)}, {p.longitude.toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="mt-5 border-t border-white/[0.06] pt-4">
            <Toggle
              checked={loc.draft.useDevice}
              onChange={(v) => loc.update({ ...loc.draft, useDevice: v })}
              label="Use this device's location when the browser allows it"
              description="More precise when you travel. Off: NEXUS always uses the city above and never asks."
              disabled={!writable}
            />
          </div>
        </Card>

        <Card>
          <Label>TEMPERATURE</Label>
          <Segmented
            value={units.draft.temperature}
            options={[
              { id: 'c', label: '°C · KM/H' },
              { id: 'f', label: '°F · MPH' },
            ]}
            onChange={(v) => units.update({ temperature: v })}
            disabled={!writable}
          />
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 4 · Markets                                                         */
/* ------------------------------------------------------------------ */

export function MarketsSection() {
  const { draft, update, save } = useBranch('markets');
  const writable = useSettingsStore((s) => s.writable);
  const set = (patch: Partial<NexusSettings['markets']>) => update({ ...draft, ...patch });

  return (
    <>
      <SectionHeader
        eyebrow="CARD · MARKETS"
        title="What should the Markets card show?"
        description="Pick a view, then fill it in. Prices are live from Yahoo Finance and need no key. Use exchange suffixes for markets outside the US — RELIANCE.NS for NSE, SHEL.L for London, SAP.DE for Frankfurt."
        powers="MARKETS CARD"
        right={<SaveIndicator state={save.state} error={save.error} />}
      />
      <ReadOnlyNote vars={[]} />

      <div className="grid gap-5">
        <div className="grid grid-cols-2 gap-3">
          {MARKET_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={!writable}
              onClick={() => set({ mode: m.id as MarketMode })}
              className={`rounded-xl border p-4 text-left transition-colors ${
                draft.mode === m.id
                  ? 'border-holo/60 bg-holo/[0.12] shadow-[0_0_40px_-18px_rgba(90,169,255,0.8)]'
                  : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20'
              }`}
            >
              <span className="flex items-center justify-between">
                <span className="text-[16px] text-chrome-white">{m.label}</span>
                <span
                  className={`size-2.5 rounded-full border ${draft.mode === m.id ? 'border-holo bg-holo' : 'border-white/30'}`}
                />
              </span>
              <span className="mt-1.5 block text-[12.5px] leading-snug text-chrome-3">{m.blurb}</span>
            </button>
          ))}
        </div>

        {draft.mode === 'portfolio' && (
          <Card>
            <Label hint="Quantity 0 watches a symbol without owning it">HOLDINGS</Label>
            <HoldingsEditor holdings={draft.holdings} onChange={(holdings) => set({ holdings })} disabled={!writable} />
          </Card>
        )}

        {draft.mode === 'watchlist' && (
          <Card>
            <Label>WATCHLIST</Label>
            <SymbolEditor symbols={draft.watchlist} onChange={(watchlist) => set({ watchlist })} disabled={!writable} />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="value-mono mr-1 text-[10px] tracking-[0.2em] text-chrome-3">START FROM</span>
              {WATCHLIST_PRESETS.map((p) => (
                <button key={p.id} type="button" onClick={() => set({ watchlist: p.symbols })} className={quietButton}>
                  {p.label.toUpperCase()}
                </button>
              ))}
            </div>
          </Card>
        )}

        {draft.mode === 'crypto' && (
          <Card>
            <Label>COINS</Label>
            <SymbolEditor
              symbols={draft.crypto}
              onChange={(crypto) => set({ crypto })}
              placeholder="Add a coin, e.g. BTC-USD"
              disabled={!writable}
            />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="value-mono mr-1 text-[10px] tracking-[0.2em] text-chrome-3">ADD</span>
              {CRYPTO_PRESETS.filter((c) => !draft.crypto.includes(c)).map((c) => (
                <button key={c} type="button" onClick={() => set({ crypto: [...draft.crypto, c] })} className={quietButton}>
                  + {c.replace('-USD', '')}
                </button>
              ))}
            </div>
          </Card>
        )}

        <Card>
          <Label hint={draft.mode === 'indices' ? 'These are the card' : 'Shown behind every view'}>
            {draft.mode === 'indices' ? 'WHICH INDICES' : 'MARKET BACKDROP'}
          </Label>
          <ChipPicker
            items={(Object.keys(INDEX_REGIONS) as IndexRegion[]).map((r) => ({
              id: r,
              label: INDEX_REGIONS[r].label.toUpperCase(),
              sub: INDEX_REGIONS[r].names,
            }))}
            selected={draft.indexRegions}
            onToggle={(id) => {
              const r = id as IndexRegion;
              const next = draft.indexRegions.includes(r)
                ? draft.indexRegions.filter((x) => x !== r)
                : [...draft.indexRegions, r];
              if (next.length) set({ indexRegions: next });
            }}
            disabled={!writable}
          />
        </Card>
      </div>
    </>
  );
}

function HoldingsEditor({
  holdings,
  onChange,
  disabled,
}: {
  holdings: Holding[];
  onChange: (h: Holding[]) => void;
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const edit = (i: number, patch: Partial<Holding>) =>
    onChange(holdings.map((h, j) => (j === i ? { ...h, ...patch } : h)));

  const cell = 'w-full min-w-0 rounded-md border border-white/10 bg-black/35 px-2.5 py-2 text-[13px] text-chrome-white outline-none focus:border-holo/60';

  return (
    <div>
      <div className="value-mono mb-2 grid grid-cols-[1.3fr_1fr_1fr_1.4fr_32px] gap-2 px-1 text-[9.5px] tracking-[0.2em] text-chrome-3">
        <span>SYMBOL</span>
        <span>QUANTITY</span>
        <span>AVG COST</span>
        <span>SECTOR</span>
        <span />
      </div>
      <div className="grid gap-2">
        {holdings.map((h, i) => (
          <div key={i} className="grid grid-cols-[1.3fr_1fr_1fr_1.4fr_32px] gap-2">
            <input
              value={h.symbol}
              onChange={(e) => edit(i, { symbol: e.target.value.toUpperCase() })}
              className={`${cell} font-mono`}
              placeholder="AAPL"
              disabled={disabled}
            />
            <input
              type="number"
              min={0}
              step="any"
              value={h.quantity}
              onChange={(e) => edit(i, { quantity: Number(e.target.value) || 0 })}
              className={cell}
              disabled={disabled}
            />
            <input
              type="number"
              min={0}
              step="any"
              value={h.costBasis}
              onChange={(e) => edit(i, { costBasis: Number(e.target.value) || 0 })}
              className={cell}
              disabled={disabled}
            />
            <select
              value={h.sector}
              onChange={(e) => edit(i, { sector: e.target.value as Sector })}
              className={cell}
              disabled={disabled}
            >
              {SECTORS.map((s) => (
                <option key={s} value={s} className="bg-void-base">
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onChange(holdings.filter((_, j) => j !== i))}
              disabled={disabled}
              className="grid place-items-center rounded-md text-chrome-3 hover:bg-white/10 hover:text-chrome-white"
              aria-label={`Remove ${h.symbol}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onChange([...holdings, { symbol: '', quantity: 0, costBasis: 0, sector: 'Technology' }])}
          disabled={disabled || holdings.length >= 24}
          className={quietButton}
        >
          + ADD HOLDING
        </button>
        <button
          type="button"
          onClick={async () => {
            setBusy(true);
            setResult(
              await useSettingsStore.getState().test('symbols', { symbols: holdings.map((h) => h.symbol).filter(Boolean) }),
            );
            setBusy(false);
          }}
          disabled={busy || !holdings.length}
          className={quietButton}
        >
          {busy ? 'CHECKING…' : 'CHECK SYMBOLS'}
        </button>
      </div>
      <ResultLine result={result} />
      <p className="mt-3 text-[12px] leading-relaxed text-chrome-3">
        The holdings that ship with NEXUS are examples, not anyone's real position — replace them with your own.
        Quantities and costs stay on this machine; only the symbols are sent to the quote service.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5 · Calendar                                                        */
/* ------------------------------------------------------------------ */

const CALENDAR_GUIDES: Record<string, { label: string; steps: ReactNode[] }> = {
  google: {
    label: 'GOOGLE',
    steps: [
      <>On a computer, open <Link href="https://calendar.google.com/calendar/r/settings">Google Calendar settings</Link>.</>,
      <>Under <b className="font-medium text-chrome-white">Settings for my calendars</b> on the left, click your calendar.</>,
      <>Scroll to <b className="font-medium text-chrome-white">Integrate calendar</b> and copy the <b className="font-medium text-chrome-white">Secret address in iCal format</b> (it ends in <Code>.ics</Code>).</>,
    ],
  },
  apple: {
    label: 'APPLE / ICLOUD',
    steps: [
      <>In the Calendar app (or <Link href="https://www.icloud.com/calendar">icloud.com/calendar</Link>), right-click your calendar and choose <b className="font-medium text-chrome-white">Share Calendar…</b></>,
      <>Tick <b className="font-medium text-chrome-white">Public Calendar</b> and copy the link (it starts with <Code>webcal://</Code> — that's fine).</>,
    ],
  },
  outlook: {
    label: 'OUTLOOK',
    steps: [
      <>Open <Link href="https://outlook.live.com/calendar/0/options/calendar/SharedCalendars">Outlook → Settings → Calendar → Shared calendars</Link>.</>,
      <>Under <b className="font-medium text-chrome-white">Publish a calendar</b>, choose your calendar and <b className="font-medium text-chrome-white">Can view all details</b>, then <b className="font-medium text-chrome-white">Publish</b>.</>,
      <>Copy the <b className="font-medium text-chrome-white">ICS</b> link.</>,
    ],
  },
};

export function CalendarSection() {
  const [guide, setGuide] = useState<keyof typeof CALENDAR_GUIDES>('google');
  return (
    <>
      <SectionHeader
        eyebrow="CARD · CALENDAR"
        title="Connect your calendar"
        description="NEXUS reads your calendar through its private iCal link — read-only, no sign-in. Any calendar that offers one works."
        powers="CALENDAR CARD · “WHAT'S NEXT?”"
      />
      <ReadOnlyNote vars={['CALENDAR_ICS_URL']} />
      <div className="grid gap-5">
        <Card>
          <div className="mb-4">
            <Segmented
              value={guide}
              options={Object.entries(CALENDAR_GUIDES).map(([id, g]) => ({ id, label: g.label }))}
              onChange={(v) => setGuide(v)}
            />
          </div>
          <Steps steps={CALENDAR_GUIDES[guide].steps} />
        </Card>
        <Card>
          <SecretField
            name="CALENDAR_ICS_URL"
            label="PRIVATE CALENDAR LINK"
            placeholder="https://…/basic.ics  or  webcal://…"
            test="calendar"
            plain
            optional
          />
          <p className="mt-3 text-[12px] leading-relaxed text-chrome-3">
            Anyone with this link can read your calendar, so treat it like a password. It is stored only in{' '}
            <Code>.env.local</Code> on this machine.
          </p>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 6 · Social                                                          */
/* ------------------------------------------------------------------ */

export function SocialSection() {
  return (
    <>
      <SectionHeader
        eyebrow="CARD · SOCIAL"
        title="Connect Instagram"
        description="Followers, reach and your latest posts. Instagram only offers this to Professional accounts (Business or Creator — switching is free and reversible), through a token from Meta's developer site."
        powers="SOCIAL CARD · “OPEN MY REELS”"
      />
      <ReadOnlyNote vars={['INSTAGRAM_ACCESS_TOKEN']} />
      <div className="grid gap-5">
        <Card>
          <Label>HOW TO GET A TOKEN · ABOUT 5 MINUTES</Label>
          <Steps
            steps={[
              <>In the Instagram app: <b className="font-medium text-chrome-white">Settings → Account type and tools → Switch to professional account</b>.</>,
              <>Go to <Link href="https://developers.facebook.com/apps">developers.facebook.com/apps</Link> → <b className="font-medium text-chrome-white">Create app</b>. Choose <b className="font-medium text-chrome-white">Other</b>, then <b className="font-medium text-chrome-white">Business</b>.</>,
              <>In the app, add the <b className="font-medium text-chrome-white">Instagram</b> product and open <b className="font-medium text-chrome-white">API setup with Instagram login</b>.</>,
              <>Under <b className="font-medium text-chrome-white">Generate access tokens</b>, add your Instagram account and press <b className="font-medium text-chrome-white">Generate token</b>. Copy it — it starts with <Code>IG</Code>.</>,
              <>Paste it below. Tokens last 60 days; generate a new one here when it expires.</>,
            ]}
          />
        </Card>
        <Card className="grid gap-5">
          <SecretField
            name="INSTAGRAM_ACCESS_TOKEN"
            label="ACCESS TOKEN"
            placeholder="IGAA…"
            test="instagram"
            optional
          />
          <div>
            <SecretField name="INSTAGRAM_USER_ID" label="ACCOUNT ID — ONLY FOR EAA… TOKENS" placeholder="1784…" optional plain />
            <p className="mt-2 text-[12px] text-chrome-3">
              Leave empty for an <Code>IG…</Code> token. Older Facebook-login tokens (<Code>EAA…</Code>) also need the
              numeric Instagram business account id.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 7 · Projects                                                        */
/* ------------------------------------------------------------------ */

export function ProjectsSection() {
  const { draft, update, save } = useBranch('projects');
  const writable = useSettingsStore((s) => s.writable);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [pinsText, setPinsText] = useState(draft.pins.join(', '));

  return (
    <>
      <SectionHeader
        eyebrow="CARD · PROJECTS"
        title="Your GitHub projects"
        description="The Projects card shows your most recently updated repositories — stars, issues, commit activity. Public data, no key needed."
        powers="PROJECTS CARD · “OPEN MY GITHUB”"
        right={<SaveIndicator state={save.state} error={save.error} />}
      />
      <div className="grid gap-5">
        <Card>
          <Label>GITHUB USERNAME OR ORGANISATION</Label>
          <div className="flex gap-2">
            <input
              value={draft.githubUser}
              onChange={(e) => update({ ...draft, githubUser: e.target.value.trim() })}
              placeholder="your-username"
              className={`${inputClass} font-mono`}
              disabled={!writable}
            />
            <button
              type="button"
              onClick={async () => {
                setBusy(true);
                setResult(await useSettingsStore.getState().test('github', { value: draft.githubUser }));
                setBusy(false);
              }}
              disabled={busy || !draft.githubUser}
              className={quietButton}
            >
              {busy ? 'TESTING…' : 'TEST'}
            </button>
          </div>
          <ResultLine result={result} />
          <div className="mt-5">
            <Label hint="Optional · owner/name, comma separated">PIN SPECIFIC REPOSITORIES</Label>
            <input
              value={pinsText}
              onChange={(e) => {
                setPinsText(e.target.value);
                update({
                  ...draft,
                  pins: e.target.value
                    .split(/[\s,]+/)
                    .map((s) => s.trim())
                    .filter((s) => /^[\w.-]+\/[\w.-]+$/.test(s)),
                });
              }}
              placeholder="vercel/next.js, facebook/react"
              className={`${inputClass} font-mono`}
              disabled={!writable}
            />
          </div>
        </Card>
        <Card>
          <SecretField name="GITHUB_TOKEN" label="TOKEN (OPTIONAL)" placeholder="github_pat_… or ghp_…" test="github" optional />
          <p className="mt-3 text-[12px] leading-relaxed text-chrome-3">
            Only if the card ever says “rate limited”: GitHub allows 60 requests an hour without one, 5,000 with. Create
            one at <Link href="https://github.com/settings/personal-access-tokens/new">github.com/settings/tokens</Link>{' '}
            with no permissions ticked — public read is all NEXUS uses.
          </p>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 8 · News                                                            */
/* ------------------------------------------------------------------ */

export function NewsSection() {
  const { draft, update, save } = useBranch('news');
  const writable = useSettingsStore((s) => s.writable);
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  const selected = draft.feeds.map((f) => f.id);
  const groups = useMemo(() => [...new Set(NEWS_CATALOG.map((f) => f.group))], []);
  const custom = draft.feeds.filter((f) => !NEWS_CATALOG.some((c) => c.id === f.id));

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      if (draft.feeds.length > 1) update({ feeds: draft.feeds.filter((f) => f.id !== id) });
    } else {
      const f = NEWS_CATALOG.find((c) => c.id === id);
      if (f) update({ feeds: [...draft.feeds, { id: f.id, label: f.label, kind: f.kind, url: f.url }] });
    }
  };

  const addCustom = async () => {
    setBusy(true);
    const r = await useSettingsStore.getState().test('feed', { value: url.trim() });
    setBusy(false);
    setResult(r);
    if (!r.ok) return;
    const title = label.trim() || (r.detail as { title?: string })?.title || new URL(url).hostname;
    const feed: NewsFeed = { id: `custom-${Date.now().toString(36)}`, label: title.toUpperCase().slice(0, 40), kind: 'rss', url: url.trim() };
    update({ feeds: [...draft.feeds, feed] });
    setLabel('');
    setUrl('');
  };

  return (
    <>
      <SectionHeader
        eyebrow="CARD · INTEL"
        title="Your news"
        description="Pick the sources the Intel card reads. Stories are interleaved so no single source dominates. Any site's RSS or Atom feed can be added below."
        powers="INTEL CARD · “WHAT'S THE NEWS?”"
        right={<SaveIndicator state={save.state} error={save.error} />}
      />
      <div className="grid gap-5">
        {groups.map((g) => (
          <Card key={g}>
            <Label>{g.toUpperCase()}</Label>
            <ChipPicker
              items={NEWS_CATALOG.filter((f) => f.group === g).map((f) => ({ id: f.id, label: f.label }))}
              selected={selected}
              onToggle={toggle}
              disabled={!writable}
            />
          </Card>
        ))}
        <Card>
          <Label>ADD ANY FEED</Label>
          <div className="grid grid-cols-[1fr_2fr_auto] gap-2">
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Name (optional)" className={inputClass} disabled={!writable} />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/feed.xml" className={`${inputClass} font-mono`} disabled={!writable} />
            <button type="button" onClick={addCustom} disabled={busy || !url.trim() || !writable} className={primaryButton}>
              {busy ? 'CHECKING…' : 'ADD'}
            </button>
          </div>
          <ResultLine result={result} />
          {custom.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {custom.map((f) => (
                <span key={f.id} className="value-mono inline-flex items-center gap-2 rounded-md border border-holo/40 bg-holo/10 py-1 pl-2.5 pr-1 text-[10.5px] tracking-[0.16em] text-chrome-white">
                  {f.label}
                  <button
                    type="button"
                    onClick={() => update({ feeds: draft.feeds.filter((x) => x.id !== f.id) })}
                    className="grid size-5 place-items-center rounded text-chrome-3 hover:bg-white/10 hover:text-chrome-white"
                    aria-label={`Remove ${f.label}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 9 · Sports                                                          */
/* ------------------------------------------------------------------ */

export function SportsSection() {
  const { draft, update, save } = useBranch('sports');
  const writable = useSettingsStore((s) => s.writable);
  const groups = useMemo(() => [...new Set(LEAGUE_CATALOG.map((l) => l.group))], []);
  const first = LEAGUE_CATALOG.find((l) => l.id === draft.leagues[0]);

  return (
    <>
      <SectionHeader
        eyebrow="CARD · SPORTS"
        title="Your leagues"
        description="Live scores and fixtures from every league you pick. The first one you chose also gets its league table on the card."
        powers="SPORTS CARD · “ANY LIVE GAMES?”"
        right={<SaveIndicator state={save.state} error={save.error} />}
      />
      <div className="grid gap-5">
        {groups.map((g) => (
          <Card key={g}>
            <Label>{g.toUpperCase()}</Label>
            <ChipPicker
              items={LEAGUE_CATALOG.filter((l) => l.group === g).map((l) => ({ id: l.id, label: l.label }))}
              selected={draft.leagues}
              onToggle={(id) => {
                const next = draft.leagues.includes(id) ? draft.leagues.filter((x) => x !== id) : [...draft.leagues, id];
                if (next.length) update({ leagues: next });
              }}
              disabled={!writable}
            />
          </Card>
        ))}
        {first && (
          <p className="value-mono text-[10.5px] tracking-[0.2em] text-chrome-3">
            TABLE SHOWN FOR · <span className="text-chrome-1">{first.label}</span>
          </p>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 10 · Desktop                                                        */
/* ------------------------------------------------------------------ */

export function DesktopSection() {
  const platform = useSettingsStore((s) => s.platform);
  const flag = useSettingsStore((s) => s.secrets?.NEXUS_DESKTOP_BRIDGE);
  const writable = useSettingsStore((s) => s.writable);
  const desktop = useDesktopStore();
  const [result, setResult] = useState<TestResult | null>(null);
  const enabled = flag?.hint === '1';
  const supported = platform === 'darwin' || platform === 'win32';

  const setEnabled = async (on: boolean) => {
    const r = await useSettingsStore.getState().save({ secrets: { NEXUS_DESKTOP_BRIDGE: on ? '1' : '' } });
    if (!r.ok) setResult({ ok: false, message: r.error ?? 'Could not save.' });
    else {
      await useDesktopStore.getState().probe();
      const d = useDesktopStore.getState();
      setResult(
        on
          ? d.status === 'ready'
            ? { ok: true, message: `Desktop control is on — ${d.apps.length} applications found.` }
            : { ok: false, message: d.reason ?? 'The bridge did not answer.' }
          : { ok: true, message: 'Desktop control is off.' },
      );
    }
  };

  return (
    <>
      <SectionHeader
        eyebrow="STEP · DESKTOP"
        title="Let NEXUS use your computer"
        description="Say “open Spotify”, “play”, “volume 40”, “take a screenshot”, or “open GitHub on the other screen” — and NEXUS does it on this machine. Off by default; nothing can reach it from another device."
        powers="LAUNCHER · APPS · MEDIA · BROWSER WINDOWS"
      />
      <ReadOnlyNote vars={['NEXUS_DESKTOP_BRIDGE=1']} />
      <div className="grid gap-5">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <span className="value-mono text-[10.5px] tracking-[0.26em] text-chrome-2">
              THIS COMPUTER · {platform === 'darwin' ? 'MACOS' : platform === 'win32' ? 'WINDOWS' : platform.toUpperCase()}
            </span>
            {desktop.status === 'ready' && (
              <span className="value-mono text-[10px] tracking-[0.18em] text-flux">ONLINE · {desktop.apps.length} APPS</span>
            )}
          </div>
          {supported ? (
            <Toggle
              checked={enabled}
              onChange={(v) => void setEnabled(v)}
              label="Allow NEXUS to open apps and control this computer"
              description="Apps, websites in their own window, media, volume, clipboard, screenshots. Never shutdown, restart or deleting files."
              disabled={!writable}
            />
          ) : (
            <p className="text-[13.5px] text-chrome-1">
              Desktop control is available on macOS and Windows. On this system NEXUS opens websites in a browser tab
              instead.
            </p>
          )}
          <ResultLine result={result} />
        </Card>

        {platform === 'darwin' && (
          <Card>
            <Label>MACOS PERMISSIONS · ASKED THE FIRST TIME</Label>
            <Steps
              steps={[
                <>macOS will ask whether your terminal (the app running NEXUS) may control other apps. Click <b className="font-medium text-chrome-white">OK</b>.</>,
                <>For screenshots: <b className="font-medium text-chrome-white">System Settings → Privacy &amp; Security → Screen Recording</b> → turn on your terminal, then restart NEXUS.</>,
                <>Notes and reminders use the Notes and Reminders apps.</>,
              ]}
            />
          </Card>
        )}

        {platform === 'win32' && (
          <Card>
            <Label>ON WINDOWS</Label>
            <Steps
              steps={[
                <>Apps are found from your Start menu — including Microsoft Store apps — so say them the way the Start menu names them: “open Word”, “open File Explorer”.</>,
                <>Websites open in a new Chrome, Edge, Brave or Firefox window, moved onto the screen you ask for — even when the browser is already open.</>,
                <>Play, pause and skip use the system media keys, so they work with Spotify, YouTube, or anything that&apos;s playing. Volume is set exactly (“volume 35” is 35%), and mute and unmute are real states, not a toggle.</>,
                <>WhatsApp messages: NEXUS opens the chat with your text, brings WhatsApp to the front, and presses Enter only after checking WhatsApp really is in front — and only after you&apos;ve confirmed the message. If Windows keeps WhatsApp behind another window, the message is left typed for you to send.</>,
                <>NEXUS reminders work as everywhere else. Notes, and “add to my Reminders app”, are saved as text files in <Code>Documents\NEXUS Notes</Code> and open in Notepad. Do Not Disturb isn&apos;t scriptable on Windows.</>,
                <>No special permissions are needed. NEXUS drives Windows through PowerShell — if your antivirus asks about PowerShell the first time, allow it.</>,
              ]}
            />
          </Card>
        )}

        {enabled && desktop.status !== 'ready' && (
          <button type="button" onClick={() => void setEnabled(true)} className={quietButton}>
            CHECK AGAIN
          </button>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 11 · Finish                                                         */
/* ------------------------------------------------------------------ */

export function FinishSection({
  rows,
  onEdit,
}: {
  rows: { id: string; label: string; status: SectionStatus; note: string }[];
  onEdit: (id: string) => void;
}) {
  return (
    <>
      <SectionHeader
        eyebrow="READY"
        title="You're set."
        description="Here's where everything stands. Anything you skipped can be done later — press the SETUP chip at the top right, or the comma key, at any time."
      />
      <div className="grid gap-2">
        {rows.map((r) => (
          <div key={r.id} className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <span className="flex items-center gap-3">
              <StatusDot status={r.status} />
              <span className="text-[14px] text-chrome-white">{r.label}</span>
              <span className="text-[12.5px] text-chrome-3">{r.note}</span>
            </span>
            <button type="button" onClick={() => onEdit(r.id)} className="value-mono text-[10px] tracking-[0.2em] text-chrome-3 hover:text-chrome-white">
              EDIT
            </button>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-xl border border-holo/25 bg-holo/[0.06] p-5 text-[13.5px] leading-relaxed text-chrome-1">
        Once inside: say <b className="font-medium text-chrome-white">“Nexus”</b> (or press <Code>N</Code>) to wake the
        assistant, swipe or press <Code>A</Code>/<Code>D</Code> to turn the ring, pinch or click a card to select it,
        hold to open. Say <b className="font-medium text-chrome-white">“transform into a human shape”</b> to meet it.
      </div>
    </>
  );
}

export type SectionStatus = 'done' | 'default' | 'optional' | 'todo';

export function StatusDot({ status }: { status: SectionStatus }) {
  const color = status === 'done' ? '#4fd6e8' : status === 'todo' ? '#ff8b3d' : status === 'default' ? '#5aa9ff' : '#39434f';
  return (
    <span
      className="inline-block size-2 shrink-0 rounded-full"
      style={{ background: color, boxShadow: status === 'done' || status === 'todo' ? `0 0 8px ${color}` : undefined }}
    />
  );
}
