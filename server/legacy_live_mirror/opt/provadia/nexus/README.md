<div align="center">

```
 ███╗   ██╗ ███████╗ ██╗  ██╗ ██╗   ██╗ ███████╗
 ████╗  ██║ ██╔════╝ ╚██╗██╔╝ ██║   ██║ ██╔════╝
 ██╔██╗ ██║ █████╗    ╚███╔╝  ██║   ██║ ███████╗
 ██║╚██╗██║ ██╔══╝    ██╔██╗  ██║   ██║ ╚════██║
 ██║ ╚████║ ███████╗ ██╔╝ ██╗ ╚██████╔╝ ███████║
 ╚═╝  ╚═══╝ ╚══════╝ ╚═╝  ╚═╝  ╚═════╝  ╚══════╝
```

### A gesture-driven spatial computing environment for the web

Ten holographic modules orbit around you in a volumetric room.<br/>
You rotate, grab, move and expand them **with your hands.**

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-0a0a0a?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-0a0a0a?style=flat-square&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org)
[![Three.js](https://img.shields.io/badge/three.js-r180-0a0a0a?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Gemini](https://img.shields.io/badge/Gemini-3-0a0a0a?style=flat-square&logo=googlegemini&logoColor=8ab4f8)](https://ai.google.dev)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-hand_tracking-0a0a0a?style=flat-square&logo=google&logoColor=4285F4)](https://developers.google.com/mediapipe)
[![License: MIT](https://img.shields.io/badge/license-MIT-0a0a0a?style=flat-square)](LICENSE)

<br/>

```
● NEXUS · BOOT LOG
  00:00:00  KERNEL     spatial OS initialising…
  00:00:01  RENDER     WebGL2 · adaptive quality · 60fps target
  00:00:01  GESTURE    MediaPipe hand tracker armed
  00:00:02  COGNITION  Gemini 3 online · streaming · tool use
  00:00:02  DATA       9 live feeds · zero placeholder values
  00:00:03  WORLD      6 environments ready · cinematic transitions
  00:00:03  FORM       embodiment ready · surface baked · 61k beads
  ●         SYSTEM     OPERATIONAL
```

</div>

<br/>

| Phase | Delivered |
|:-----:|---|
| **01** | The environment, gesture engine and spring animation system |
| **02** | A streaming Gemini assistant — voice, wake word, tool use, holographic responses |
| **03** | Every module backed by a real, live data feed. No placeholder values, anywhere |
| **04** | Six morphing environments, cinematic transitions, two-hand interaction |
| **05** | Local desktop control, assistant-driven cinematic presentation, colour grade |
| **06** | *"Nexus, transform into a human shape."* The interface dissolves into particles that become a standing digital figure — and back |
| **07** | A personal assistant, after [OpenJarvis](https://github.com/open-jarvis/OpenJarvis): memory, reminders, a daily briefing, WhatsApp / iMessage and Spotify, routines, local models — and a light **Assistant mode** |

<div align="center">

**[Quick start](#run)** · **[Personal assistant](#personal-assistant)** · **[Worlds](#worlds)** · **[Talking to it](#talking-to-it)** · **[Human form](#human-form)** · **[Gestures](#gestures)** · **[Desktop control](#desktop-control)** · **[Architecture](#architecture)** · **[Security](#security)**

</div>

---

## Run

```bash
npm install
```

```bash
npm run nexus
```

Open [http://localhost:3000](http://localhost:3000). `npm run nexus` builds NEXUS once (again only after something changes) and runs the production server — about 110 MB. Use `npm run dev` only when you're changing the code: the development server recompiles as you edit and holds about 2 GB. Stop one before starting the other; they share `.next/`.

 The first time, NEXUS opens a **setup screen** before anything else: one section for each key and each card, with plain-language steps, a direct link to where you get each thing, and a **Test** button that tells you in a sentence whether it works. Every step can be skipped — only the Gemini key is needed for the assistant, and every card works with sensible defaults. Come back to it any time with the **SETUP** chip at the top right, or the **,** key.

| Section | What you set | Needs a key? |
|---|---|---|
| Intelligence | Gemini key, voice (Instant / Studio) | Free [AI Studio key](https://aistudio.google.com/apikey) |
| Place & units | City (searchable), device location on/off, °C / °F | No |
| Markets | **Portfolio** (holdings, cost), **Watchlist**, **Crypto** or **Indices** — with presets for US, India, Europe and Asia | No |
| Calendar | Private iCal link — guides for Google, Apple and Outlook | No (a private link) |
| Social | Instagram token — step-by-step guide | Instagram token |
| Projects | GitHub user or org, pinned repos, optional token | No |
| News | 13 sources across tech, world, India and business, plus any RSS/Atom feed | No |
| Sports | 12 leagues — football, NBA, NFL, MLB, NHL | No |
| Desktop control | Let NEXUS open apps and control **macOS or Windows** | No |
| Brain | Gemini, **local first**, **local only** ([Ollama](https://ollama.com)), or an [OpenJarvis](https://github.com/open-jarvis/OpenJarvis) server | No |
| Briefing & memory | Daily briefing time and sections, notifications, what NEXUS remembers, contacts, reminders, routines | No |
| Music | Spotify developer keys, so "play …" plays exactly that — and optionally your Spotify account, so Windows can start albums and playlists too | Free [Spotify app keys](https://developer.spotify.com/dashboard) (optional) |
| Performance | Start in the room or Assistant mode, power profile, ambient sound | No |

Keys go into `.env.local`; everything else into `.nexus/settings.json`. Both are git-ignored, and a key is never sent back to the browser — the screen only shows its last four characters. You can still edit `.env.local` by hand (`.env.example` lists every variable); the setup screen preserves what it does not manage.

Hand tracking and the microphone need a secure context — `localhost` counts, so local development works without HTTPS. The dev and start scripts bind to `127.0.0.1`: the setup screen writes keys to disk and the desktop bridge drives the machine, so NEXUS is deliberately not reachable from other devices on your network. To expose it anyway, run `npx next dev -H 0.0.0.0` — and leave desktop control off.

Everything except the assistant works with **no keys at all**: weather, markets, projects, sports, news, system telemetry and audio are all keyless. See [Where the data comes from](#where-the-data-comes-from).

> **`.env.local` is gitignored and must stay that way.** Every key is read only on the server (`src/app/api/**`) and none carries a `NEXT_PUBLIC_` prefix, so nothing reaches the browser bundle. Adding that prefix to any of them would inline the secret into client JavaScript. See [Security](#security).

---

## Worlds

Six environments. Switch with **1–6**, the switcher top-right, a two-hand spread, or by asking ("take me to the observatory").

| World | Character |
|---|---|
| Minimal Studio | Seamless void, soft key, nothing to distract |
| Dark Lab | Instrument-black, holographic blue — home |
| Glass Observatory | High reflective chamber, concentric rings, thin cold air |
| Command Center | Low industrial deck, panel seams, tungsten fill |
| Ocean Platform | Open water, moving swell, salt haze |
| Fog Chamber | Dense volume, visibility ends a few metres out |

**An environment is data, never a component tree.** Every atmospheric system — fog, dust, beams, ground, lighting, post — reads its values from one eased struct in `liveState`. Switching worlds is therefore an interpolation between two structs, not a remount. There is no frame where the old world is gone and the new one has not arrived.

Opening a module transforms the room: Projects raises the Observatory, Stocks drops into the Command Center with a live market lattice underfoot, Weather opens onto the Ocean. Closing returns to the world *you* chose, not to whatever the last module happened to be.

### What makes a transition cinematic

- **Non-uniform easing.** Light leads, density trails. A single shared `t` looks synthetic — real rooms do not change all their properties at the same rate.
- **A midpoint event.** `transition` peaks at t=0.5, which the floor shockwave, the bloom flare, the chromatic stress and the audio sting all key off. The world is least stable exactly halfway between two states.
- **Camera choreography.** The camera retreats and banks through the morph, so you get parallax against the new geometry as it arrives.
- **Six floors in one shader.** Grid dissolves *into* swell; seams fade up through rings. Mounting a different mesh per world would mean a hard cut at the swap.
- **Colours lerp in linear space.** Mixing sRGB hex directly muddies through grey; linear keeps the saturated midpoint that makes a blue→cyan morph feel electric.

---

## Where the data comes from

Nothing on a card is sample data. Every figure is fetched, measured or computed, and every card states its source and age in the footer.

| Module | Source | Key needed |
|---|---|---|
| Weather | Open-Meteo, at your coordinates | No |
| Markets | Yahoo Finance | No |
| Projects | GitHub REST API | No (optional, for rate limit) |
| Sports | ESPN scoreboard + standings | No |
| Intel | Hacker News API + RSS | No |
| System | Browser telemetry — real GPU, heap, battery, network, storage | No |
| Audio | Web Audio: live generative composition + real FFT | No |
| Cognition | Gemini | Yes — `GEMINI_API_KEY` |
| Calendar | Any published ICS feed | `CALENDAR_ICS_URL` |
| Social | Instagram Graph API | `INSTAGRAM_ACCESS_TOKEN` + `INSTAGRAM_USER_ID` |

The last two genuinely cannot work without credentials — Instagram has no public read API, and a calendar is private by definition. Those modules report **`SETUP REQUIRED`** and show the exact steps. They never display an invented follower count.

Edit `src/config/sources.ts` to point the feeds at your own portfolio, GitHub account, leagues and news sources.

### The weather is the room

Weather is not a card you read; it is the air you are standing in. Real conditions at your coordinates drive the environment — rain and snow fall through the scene, fog thickens, the sun tracks the actual time of day, and thunderstorms produce lightning. Grant location access and the room becomes your weather.

---

## Talking to it

Wake it with the phrase **"Nexus"**, a **circle gesture**, the **N** key, or by clicking the microphone. The room glows, a wave sweeps through the scene, and the microphone appears.

Then speak. Or press **/** to type — the typed path runs through the identical turn pipeline.

| Say | What happens |
|---|---|
| "Open Stocks" · "Show me Projects" | Rotates to the module and expands it |
| "Rotate left" · "Next" | Turns the carousel |
| "Explain this" | Reads the module in front of you and explains it |
| "How is Nvidia today?" · "Latest AI news" | Answers with live web grounding |
| "Search YouTube for spatial computing" | Opens the search in a new tab |
| "Explain MCP" | Answers directly |
| "Freeze" · "Resume" | Holds or releases all motion |
| "Transform into a human shape" | The whole interface becomes a digital human. See [Human form](#human-form) |
| "Return to spatial mode" | The figure dissolves back into the ring |
| "Open Spotify" · "Launch VS Code" | Launches the real app on your Mac |
| "Open my reels" · "Show my profile" | Opens your own Instagram, handle resolved from the live feed |
| "Open GitHub on the big screen" | New browser window, placed on that display |
| "Play" · "Volume 40" · "Mute" | Drives system media and volume |
| "Take a screenshot" · "What's on my clipboard" | Capture and clipboard |
| "Remind me to call the bank at 4" | NEXUS fires it at four — spoken, on screen, as a notification. See [Personal assistant](#personal-assistant) |
| "Message Asha on WhatsApp that I'm running late" | Shows who and what, sends only after you say "send it" |
| "Play Blinding Lights" · "Play some lo-fi" | Finds it on Spotify and plays it |
| "Brief me" · "Good morning" | Calendar, reminders, weather, markets and headlines, in under a minute |
| "Remember I prefer lo-fi when I work" | Kept, and brought up when it's relevant |
| "Start focus" | Runs a routine you've saved |
| "Assistant mode" · "Immersive" | Leaves or returns to the 3-D room |
| Anything in your local script | Says the line verbatim, on its beat, with its stage. See [Scripted moments](#scripted-moments) |
| Anything in your local knowledge | Answers from the material you supplied, and shows its images |

**Interrupt it by talking over it.** Audio stops within a frame, the request is aborted, and the conversation history is annotated so follow-ups still make sense.

Status is always visible: `STANDBY · LISTENING · THINKING · RESPONDING · SPEAKING · INTERRUPTED`.

---

## Personal assistant

The ideas of [OpenJarvis](https://github.com/open-jarvis/OpenJarvis) — Stanford's local-first personal AI framework — rebuilt natively inside NEXUS:

- **Recall.** "Remember that…", "Asha's number is…", "what do you know about me?". Facts and contacts live on your machine. Each turn the model sees your pinned facts and the most relevant others — and your contacts' names, never their numbers. Anything that looks like a password, PIN, card number or key is refused.
- **Reminders** NEXUS fires itself, on any platform: one-off or daily / weekdays / weekly, spoken, shown with Done and Snooze, and as system notifications. Missed ones are announced when NEXUS next opens.
- **A daily briefing** at the time you choose, or "brief me" — today's calendar, reminders, weather, markets and headlines, short and most-important-first, after OpenJarvis's `morning_digest`.
- **Messages** on WhatsApp (macOS and Windows) and iMessage (Mac). NEXUS shows exactly who and what — the number masked — and sends only when you press Send or say "send it" on a later turn. Never in the same breath it was proposed. Enter is pressed only once WhatsApp is verifiably the window in front.
- **Music.** "Play Blinding Lights" plays that track on Spotify; "play some lo-fi" finds the mood; Apple Music and YouTube Music too. On Windows, connect your Spotify account (Premium) and albums and playlists start as well — on this computer, not your phone.
- **Routines.** "Make a routine called focus that opens VS Code, plays lo-fi and sets volume to 30" — then "start focus".
- **Local brains.** Run on [Ollama](https://ollama.com) with Gemini only for live questions (*local first*), entirely offline (*local only*), or through an OpenJarvis server.
- **Assistant mode.** All of the above without the 3-D room: no WebGL, no camera. It idles at about 4% of one core instead of 60%. Press **M**, use the **ASSISTANT** chip, or say "assistant mode".

The full guide — how each app is driven on macOS and Windows, what is sent where, and the measurements — is [docs/ASSISTANT.md](docs/ASSISTANT.md).

---

## Human form

> **"Nexus, transform into a human shape."**

The room dims and holds. Every card turns toward the centre, loses its glass,
and erodes edge-first into particles — the title as hot fragments, the chart
as coloured streams, the pane as translucent glass — which spiral into a
single bright point at the heart of the room. The dust, the light shafts and
the floor lattice are drawn in after them. Then the point bursts outward and
the same particles land on a smooth bust — a sparse scaffold sweeping from
crown to shoulders, then the full surface of solid blue beads. Two faint
points of light settle into the eyes. *"I'm here."*

**The same particles that dissolve from the cards become the human.** There is
one buffer; each particle carries three keyframes (on the card · in the core ·
on the figure's surface) and a single float moves it through them.
Running that float backward is the return journey — *"return to spatial
mode"* rebuilds the cards from the figure with no second sequence to keep in
sync.

The figure is not a model. It is a signed-distance bust whose surface is
baked once on the GPU and spread into evenly spaced beads, so it is dense with
no gaps and perfectly still. It breathes and turns its head toward your hand.
When it speaks, its jaw hinges open with the voice and the lip line lights —
in steps, a mechanism rather than a membrane — whether the voice is the
studio one the page can hear or the local one it cannot. Ask it about
anything and its **hand** rises from below the frame with the panel floating
above the open palm, holds it up, opens its fingers and lowers away; the panel
lifts to its place beside the figure and stays. The hand is beads like the
rest of it — a second signed-distance field baked the same way — with every
knuckle hinged in the vertex shader. The voice relocates to its face. Press
**T** to toggle without a microphone.

Full documentation: **[docs/EMBODIMENT.md](docs/EMBODIMENT.md)**.

---

## Desktop control

NEXUS can drive the **Mac or Windows PC** it is served from — launching apps,
controlling media and volume, capturing the screen, managing windows, and
writing notes and reminders. A **⌘K** launcher searches installed applications
and websites together.

**It is off by default.** Turn it on in **Setup → Desktop control** (or set
`NEXUS_DESKTOP_BRIDGE=1` in `.env.local`). Without it every route returns `503`.

On **Windows**, apps come from the Start menu itself — desktop and Microsoft
Store apps alike — and launch exactly as clicking them would. Websites open in
a new Chrome, Edge or Brave window placed on the display you ask for; media and
volume use the system media keys, so they reach whatever is playing; notes and
reminders are saved as text files in `Documents\NEXUS Notes` and opened in
Notepad. Do Not Disturb is not scriptable on Windows.

Links open in a **dedicated browser window on a second display** rather than a
background tab, because NEXUS occupies a screen of its own — a tab in the window
you asked from means going to find it.

Full documentation, including the macOS permissions each capability needs and
the threat model behind the guards, is in **[docs/DESKTOP.md](docs/DESKTOP.md)**.

macOS and Windows. On Linux the routes return `501` and the rest of the
environment is unaffected.

---

## Gestures

| Gesture | Action |
|---|---|
| Swipe left / right | Rotate the carousel |
| Pinch, tap | Select the card under the cursor (tap again to clear) |
| Pinch, hold ≥ 0.4 s | Open it — the card comes to the front and presents itself |
| Pull hand toward camera | Expand card |
| Push hand away | Collapse card |
| Open palm, held still | Freeze all motion |
| Draw a circle | Wake the assistant |
| Both hands pinched, move apart/together | Zoom the view |
| Both hands pinched, rotate | Bank the camera |
| Spread both hands wide | Expand the ring · next world |
| Draw both hands together | Collapse the ring · previous world |

Keyboard: `1`–`6` switch world · `A`/`D` rotate · click to select, hold to open · `W` expand · `S` collapse · `Space` freeze · `C` circle · `N` wake assistant · `T` human form ↔ spatial mode · `/` type a command · `⌘K` launcher · `Esc` interrupt · `Tab` module index · `H` toggle HUD.

**Cards hold still.** Ambient drift is off by default — measured at exactly zero
carousel and camera movement over 4.5s of idle. Two independent noise fields
(per-card float and camera breath) used to run constantly, and together they put
the thing you were reading in permanent motion relative to your eye. The
**LOCKED / DRIFT** toggle beside the audio control restores the floating
quality if you want it.

**And they stay in their slots.** The only things that move a card are the
ring turning on a slide, the card opening, and a presentation you asked for.
A pinch selects or opens; it never carries a card — carrying looked alive and
was the largest source of cards "falling" when nobody meant it: a relaxed hand
pinches for a frame, the card leapt to the fingertips, and the release sent it
gliding home. Feedback comes from light, not motion: a card acknowledges the
hand with its frame and glow, and leans by a degree, no more. Underneath, the
recognisers only fire on deliberate moves — a slide must be flat and brisk
(2.4:1 axis dominance), a pinch must be held 80 ms, a push or pull must change
the hand's apparent size by 28 % — a hand dropped by the detector for a frame
is held for 0.28 s rather than declared lost, and a card must sit under the
cursor for 0.12 s before it lights.

Single-letter shortcuts are suppressed while an input has focus.

---

## Architecture

Rendering, gestures, animation, scene graph and state are fully separated. No module imports another's internals.

```
src/
├── config/                     Design tokens · module registry · quality tiers
│
├── app/api/
│   ├── chat/                   Gemini streaming proxy (SSE → NDJSON)
│   ├── speech/                 Gemini TTS proxy (returns raw PCM)
│   ├── data/                   One route per live feed, typed envelopes
│   └── system/                 Desktop bridge — macOS only, off by default
│       └── _bridge.ts          The ONLY file touching child_process
│
├── core/                       Framework-agnostic engine code. No React.
│   ├── ai/
│   │   ├── prompt.ts           System instruction + per-turn context block
│   │   ├── tools.ts            Function declarations (the model's controls)
│   │   ├── GeminiStream.ts     Client stream reader
│   │   ├── ConversationMemory  History in Gemini wire format
│   │   ├── CommandRouter.ts    Tool calls → Phase 1 stores
│   │   └── scripted.ts         Local script: verbatim lines on a beat (git-ignored content)
│   ├── voice/
│   │   ├── SpeechRecognizer    Web Speech + wake word + barge-in
│   │   ├── VoiceOutput.ts      Pipelined, interruptible speech
│   │   └── sentences.ts        Streaming sentence segmentation
│   ├── embodiment/
│   │   ├── timeline.ts         The transformation clock, phases and envelopes
│   │   ├── humanoid.ts         Bust SDF, placement, pose GLSL
│   │   ├── figureBake.ts       Bakes the bust surface on the GPU, once
│   │   ├── figureSelect.ts     Poisson-disk spread → evenly spaced beads
│   │   ├── cardSampling.ts     Card face pixels → particle sources
│   │   └── intent.ts           Local matching of the two commands
│   ├── animation/              Spring integrators, simplex noise
│   ├── audio/                  Procedural Web Audio synthesis + spatial voice bus
│   ├── gesture/
│   │   ├── landmarks.ts        Hand topology + scale-invariant geometry
│   │   ├── filters.ts          One Euro filter, hysteresis, ring buffers
│   │   ├── recognizers/        pinch · posture · swipe · depth · circle
│   │   ├── GestureEngine.ts    Pipeline orchestration → discrete events
│   │   └── HandTracker.ts      MediaPipe + camera lifecycle
│   ├── rendering/              Shaders, materials, card compositor, capabilities
│   └── scene/                  Orbit solver, cinematic presentation clock
│
├── stores/
│   ├── useSystemStore.ts       Zustand — diagnostics, quality, log
│   ├── useInteractionStore.ts  Zustand — card states, focus, carousel target
│   ├── useAssistantStore.ts    Zustand — assistant status, turns, sources
│   ├── useEmbodimentStore.ts   Zustand — transformation phase, for React
│   ├── useShowcaseStore.ts     Zustand — what a scripted moment has staged
│   ├── preferences.ts          Valtio — user settings (fine-grained reads)
│   └── liveState.ts            Mutable singleton — per-frame data, never React
│
├── hooks/                      Tracking, pointer fallback, gesture bindings
└── components/
    ├── canvas/
    │   ├── ai/                 Wake wave, presence orb, particle text
    │   ├── embodiment/         Formation particles, eyes, core
    │   └── …                   Phase 1 scene graph
    ├── hud/                    DOM instrumentation + assistant rail
    └── boot/                   Boot sequence + WebGL fallback
```

### The rule that shapes everything

**Anything mutated inside `useFrame` lives in `liveState`. Anything a user action changes lives in a store.**

Hand cursors update at 30–120 Hz. Routing that through React would mean thousands of reconciliations per second for values only the render loop cares about. `liveState` is a plain mutable object the frame loop reads and writes directly; the HUD observes it at a throttled 15 Hz.

---

## Notable engineering decisions

<details>
<summary><strong>17 decisions that shape how this renders and tracks — click to expand</strong></summary>

<br/>

**One Euro filtering on every landmark.** Raw MediaPipe output is jittery at rest and laggy in motion. A fixed low-pass fixes one and ruins the other. The One Euro filter adapts its cutoff to the observed speed of the signal — heavy smoothing when still, nearly none when moving fast. This single choice is most of why the tracking feels locked-on rather than webcam-ish.

**Scale-invariant gesture features.** Every distance is normalised by the wrist→middle-knuckle span, so thresholds hold at any distance from the camera and for any hand size. No calibration step.

**Hysteresis on the pinch.** Enter and exit thresholds differ, with a dwell time. Prevents the flickering grab that ruins most webcam hand interfaces.

**A pinching hand cannot swipe.** Dragging a card across the view is not a swipe. This one rule removes almost all swipe false positives.

**Glass without transmission.** `MeshPhysicalMaterial.transmission` makes three.js render an extra full scene pass *per transmissive material*. Ten cards would mean ten extra passes per frame. Layered reflection + clearcoat + iridescence + an additive SDF frame reads as convincing glass at a fraction of the cost.

**Cards are never thrown, and there is no physics engine.** Releasing a dragged card used to hand it to Rapier with its release velocity, so it tumbled across the floor and recalled itself after 4.2 s. It looked spectacular and was the wrong interaction — a card you had merely finished reading would fling itself away, and every accidental release cost you the thing you were looking at. Cards now glide back to their slot on the orbit spring. Removing the throw made the entire physics layer unreachable, so Rapier, the rigid-body proxy, the collision floor and the imperative card registry all came out with it: one fewer WASM download and one fewer solver step per frame, for an effect nobody wanted.

**Card faces are canvas textures.** The entire face — typography, rules, glyph, sparkline, telemetry — is one texture and one draw call, rather than ~20 text meshes per card. Rasterised only when content changes.

**Type is sized for angular scale, not pixels.** A card is ~2 m tall but occupies ~300 logical pixels at orbit distance. Type authored at screen sizes renders at 7 px and disappears.

**Adaptive quality with a warm-up guard.** The first seconds after mount are dominated by shader compilation and WASM instantiation; frame times there say nothing about steady-state capability. Without the guard, capable GPUs get demoted before drawing a representative frame.

**All audio is synthesised.** Ambient pad, UI blips and the reverb impulse response are generated at runtime. Zero audio assets, zero licensing, and the pad never loops because its partials drift independently.

**A feed that fails says so.** Routes return a typed envelope with real provenance and a real error. When a series is unavailable the card draws a flat hairline, not a plausible curve — an invented sparkline under a dead feed is indistinguishable from working software, which is the worst possible failure mode.

**Orange is load-bearing, and gold never competes with it.** Orange appears only where live data warrants a warning; it is never decorative. Gold marks the card at the centre of the ring. The two sit only 18° apart in hue, which bloom would happily blur together, so a warned card is never allowed to go gold — `uWarn` gates the gold term entirely rather than blending against it. Decoration must never mask an alert.

**Gold is earned, not assigned.** It fades in with `centrality³·²` rather than switching on with a discrete `focused` state, so a swipe reads as attention flowing to the next card instead of a badge popping. It is also drawn *dimmer* than blue would be: at full glow the border multiplier reaches ~1.4×, and gold is `(1.0, 0.82, 0.4)` — that clips red and green to white and leaves only blue below 1.0, collapsing the hue to pale yellow. Adding brightness to emphasise the colour actively destroyed it.

**The warning flag comes from the live feed, not the skeleton.** It used to read `module.stats`, the pre-fetch placeholder in `modules.ts` — so Markets was permanently `VOL HIGH` and Projects permanently `BLOCKED 01` no matter what the real data said. Two cards sat in a warning tint forever, driven by exactly the placeholder values Phase 3 exists to delete. Found because those two cards refused to turn gold.

**The human is made of the cards, not shown instead of them.** The particles that form the figure are sampled from the live card face textures at the instant of the command, classified by what they were (type, chart, glass), and transformed each frame by the card's actual world matrix until they leave. The face erodes through the same noise field on the same curve. "Fade the cards out, fade a model in" was explicitly the thing to avoid, and the only way to avoid it is for the particles to genuinely originate where the pixels were.

**The reverse transformation is not a second animation.** Every particle's position is a pure function of one float, `uJourney`, moving through three keyframes. The return runs the same clock backward at 1.7×. There is no mirrored sequence to keep in sync, and an interruption mid-way — "actually, come back" — just flips the direction from wherever the clock is.

**The figure is baked, spread, then drawn solid.** Projecting particles onto the bust's distance field every frame was stable but costly, and random seeds piled up on the silhouette (a bright rim) while starving the creases (gaps across the face). Now the surface is found once on the GPU, refined around sparse regions, and spread by Poisson-disk sampling so every bead has neighbours at the same distance. Beads are opaque and depth-tested rather than additive — additive overlaps summed to white and let the back of the head show through the face. Bead size comes from the achieved spacing, so they touch at every quality tier.

</details>
---

## Assistant engineering notes

<details>
<summary><strong>14 decisions behind the voice pipeline — click to expand</strong></summary>

<br/>

**Speech starts before generation finishes.** Gemini TTS has no streaming endpoint, so the *token stream* is segmented into sentences and each is synthesised the moment it closes. Synthesis then runs one sentence ahead of playback, so only the first sentence pays latency:

```
synth:  [S1]--[S2]--[S3]--
play:        [S1----][S2----][S3----]
```

**Sentence splitting is deliberately conservative.** A naive split on `.` breaks "1.24 percent", "Dr. Chen" and "e.g." — and a wrong split is *audible* as a hard pause mid-number.

**Interruption is generation-tagged.** Every async step carries a counter that `stop()` invalidates, so barge-in kills in-flight synthesis and playback instantly. Without it, a cancelled reply keeps arriving from the network and speaks over you seconds later.

**Echo is recognised by what was said, not by how long it is.** The microphone hears the speakers. Treating any substantial transcript during playback as the user — or any detected speech at all — meant a clearly transcribed echo made NEXUS interrupt its own replies within a syllable, and a late final of its last sentence could be submitted as a new question or wake it up. NEXUS knows exactly what it just said, so a transcript made mostly of those words is echo, whether it arrives mid-reply, as a wake phrase, or after playback ends.

**Wake-word variants.** "Nexus" is not in most ASR lexicons — it comes back as "next is", "nexes", "lexus". Matching only the exact spelling makes the wake word feel broken, so the observed mishearings are matched too.

**Gemini 3 `thoughtSignature` must round-trip.** Function calls carry a signature that has to be echoed back verbatim on the next turn or the request is rejected outright. Conversation history therefore stores model turns in their exact wire shape rather than a friendlier normalised form.

**Search grounding has its own, much smaller quota.** On a free-tier key it runs out while ordinary generation still has plenty of headroom. The route retries without grounding rather than failing the turn, remembers the failure for five minutes, and tells the UI so it can show `NO GROUNDING` instead of silently inventing facts.

**Voice quality is a measured trade, so it is a user choice.** Studio (Gemini TTS) is the better voice but takes ~3.4s to first word. Instant (Web Speech) starts in ~150ms. The toggle sits next to the status readout; the default is Instant because conversational rhythm matters more than timbre for short confirmations.

**No sentence may hold the voice queue.** Playback is strictly sequential, so one sentence that never finishes silences everything after it. Gemini TTS was measured at anywhere from 3.8 s to over 60 s for a single sentence, and nothing had a ceiling — in Studio mode the voice simply never arrived. The route now gives up at 12 s and the client at 8 s, and the sentence is spoken by the local synthesiser; Studio is retried after 90 s. Chrome's habit of silently dropping an utterance issued straight after a cancel is covered by a start watchdog with one retry.

**Text renders as particles, not chat bubbles.** Each sentence is rasterised to a canvas, sampled on a jittered grid, and flown in from a scattered cloud. All assembly happens in the vertex shader from a single `uProgress` uniform — the CPU builds buffers once per sentence and then only advances a float.

**Yahoo Finance 429s a browser User-Agent and 200s with none.** Reproducibly, every time — the opposite of the usual scraping wisdom, and the opposite of what ESPN and RSS hosts want. So the User-Agent policy is opt-in per route rather than a shared default, and both cases are named in `_lib.ts`. The bug that surfaced this was worse than the bug itself: `fetchQuote` mapped every failure to `null`, turning a plain 429 into the useless message "No quotes returned".

**CPU load is measured from event-loop lag.** Browsers expose no CPU metric, so `system` measures how late a timer scheduled for 250ms actually fires. Under load the main thread is busy and the callback slips. That slip is a better proxy for "is this machine struggling" than any synthetic benchmark — and it is exactly what governs whether the scene holds 60fps.

**Two-hand engagement requires both pinches.** Using raw hand distance would mean the camera lurched every time both hands happened to be in frame. Requiring a deliberate double-pinch makes the mode explicit, and measurements are relative to the moment of engagement rather than absolute — otherwise the gesture depends on where your hands started.

**Effects are constructed by hand, not declaratively.** `@react-three/postprocessing` memoises effect args with `JSON.stringify(props)`. Under React 19 `ref` is an ordinary prop, so attaching a ref to `<Bloom>` makes the library stringify a live Three.js object graph and throw `Converting circular structure to JSON`. Phase 2 needs a live bloom handle for the wake glow, so effects are instantiated directly and mounted as primitives.

</details>
---

## Performance

Targets 60 fps while anything moves, then paces itself: 30 fps once the room settles, 20 after a quiet minute, and between frames the loop sleeps. Speech, gestures, transitions and the transformation always get the full rate. Three power profiles — **Max**, **Balanced**, **Saver** (Setup → Performance) — set those rates and a resolution ceiling. Four quality tiers (`ultra` → `efficient`) rewrite the entire scene budget — DPR, particle counts, fog layers, bloom levels, postprocessing — from one dial. There is no separate low-quality code path.

- Dust: one draw call, all motion in the vertex shader
- Fog: layered billboards with animated fbm; parallax between layers reads as volume
- Card frames: signed distance fields, crisp at any distance, one quad each
- Figure: 34k–64k beads by tier, surface baked once on the GPU, one draw call, no per-frame projection
- Telemetry: median-filtered, reported to React at 4 Hz

Initial JS payload is ~280 kB. Three.js and the postprocessing chain are code-split and stream in behind the boot screen. The MediaPipe model (~7 MB) loads only if you enable tracking.

**Measured** (production build, headless Chrome at 1440×900 @2×, idle): the room went from 77–92% of one core to about 60%. Assistant mode idles at **4%** with **452 MB** for the whole browser. Once nothing has made a sound for 30 seconds the audio engine suspends itself, and the HUD's live readouts share one clock instead of a loop each. Details in [docs/ASSISTANT.md](docs/ASSISTANT.md#performance).

### Resilience

- The render loop stops while the tab is hidden and resumes with a fresh warm-up window, so a return from the background is never read as a performance collapse. Data polling pauses with it and refreshes on return.
- Every per-frame integrator clamps its time step; a stall of any length advances the scene by at most 50 ms.
- A scene error boundary catches a render-time fault, reports it in the system log and offers a rebuild without reloading the page. Uncaught errors and unhandled rejections surface in the same log, de-duplicated.
- A lost GPU context is recovered by three.js; the warm-up guard re-arms on restore so recompilation is not mistaken for a slow device, and a context that does not return within ten seconds says so.
- Shaders never hand the post-processing chain a NaN. One NaN pixel spreads through the bloom pyramid and blacks out the entire frame; the wake wave did exactly that for its 2.2 s life whenever a question woke NEXUS in human form (in spatial mode the front card happened to occlude the offending pixel). Every `pow` of a `1 − facing` term is now clamped.

---

## Security

**Secrets.** `.env.local` is gitignored and holds every credential. All are read
server-side only; none has a `NEXT_PUBLIC_` prefix, so none reaches the client
bundle. `.env.example` documents each one with no values. If you fork this, put
your own keys in `.env.local` and never commit it. Rotate anything you have ever
pasted into a terminal, a chat window or a screenshot.

**The desktop bridge is a remote code execution surface, and is designed as
one.** A route handler that runs shell commands and answers HTTP requests can be
reached by any page in your browser, and prompt injection in a summarised
article could try to talk the model into calling something destructive. The
defences are structural rather than advisory:

1. **`execFile`, never `exec`.** No shell is spawned, so shell metacharacters in
   any argument are inert data. This removes the entire injection class.
   `{"target":"Calculator; rm -rf ~"}` resolves to *no such application*.
2. **Verbs are an enum with hand-written implementations.** There is no code path
   that runs a caller-supplied command string.
3. **Applications resolve against a live scan** of the machine, so an app that is
   not installed cannot be named.
4. **Loopback only.** A non-loopback `Host` is refused with `403`.
5. **Same-origin only.** A cross-origin page can still reach a loopback server,
   so `Origin` is checked too.
6. **Off unless `NEXUS_DESKTOP_BRIDGE=1`.**

**Messages are never sent on the model's word alone.** `send_message` only stages a message; it goes when you press Send or confirm on a *later* turn, and only if it is exactly what was staged. Contacts are resolved on the server, and the model never receives a phone number. The recall, reminders, message and music routes refuse anything that isn't from this machine and NEXUS's own page.

Deliberately absent: shutdown, restart, and arbitrary file deletion. A misheard
word should not be able to destroy unsaved work. `quit` is graceful AppleScript,
never `kill`, so unsaved-changes dialogs still appear.

**Deploying publicly.** This is a local-first application. The desktop bridge
cannot work off-machine, and a public URL means anyone who finds it spends your
Gemini quota and reads whatever feeds you have connected. Put it behind auth
first.

---

## Privacy

Camera frames are processed entirely on-device to derive 21 hand landmarks. No video is recorded, stored or transmitted. The tracking preview in the HUD draws the derived skeleton only — never the camera image.

Speech recognition uses the browser's Web Speech API. In Chrome this sends audio to Google for transcription — that is the platform's behaviour, not something this app can opt out of. Transcripts and the conversation are sent to the Gemini API through the server route — or, on the local brains, to the model on your own machine. Conversation history lives in memory for the session and is gone on reload. What you ask NEXUS to remember, your contacts and your reminders are kept in `.nexus/` on your machine (git-ignored, owner-only); the relevant facts and your contacts' names go to the model with each turn, never phone numbers.

---

## Extending

A new module is a single entry in `src/config/modules.ts`. The scene graph, carousel and gesture layer need no changes.

Future feature surfaces mount inside the spatial scene rather than at new routes — hence the single page. `useSmoothScroll` (Lenis) is already wired for module surfaces with scrollable content; the module index uses it today.

### Scripted moments

For a recording or a demo, some lines have to land word-for-word on a beat.
Drop a `script.json` into `public/local/` (git-ignored, fetched at boot) and
the phrasings it lists are matched locally: the line is spoken verbatim, on
the delay you set, while names light up across the top of the screen,
converge into a single line, and panels slide in beside the scene. Everything
else still goes to the model, and the exchange is written into its history so
follow-ups stay in context. The content never enters the repository.
Format and timing: **[docs/SCRIPTED.md](docs/SCRIPTED.md)**.

The same folder can hold **reference material** (`knowledge.json`): topics
with a summary, facts, links and images. When one comes up, its material is
attached to the model's context as authoritative — for that turn and the next
few — and its images are staged beside the scene, so NEXUS can speak about
your product or your page with specifics it could not otherwise know.

---

## License

[MIT](LICENSE) — do whatever you want with it. If you build something on top of
NEXUS, a link back is appreciated but never required.

---

## Further reading

| Document | Contents |
|---|---|
| [docs/GESTURES.md](docs/GESTURES.md) | Every gesture, the exact threshold that fires it, and a tuning table |
| [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md) | Connecting each data feed, including the full Instagram Graph API walkthrough |
| [docs/DESKTOP.md](docs/DESKTOP.md) | Desktop control, macOS permissions, and the bridge threat model |
| [docs/ASSISTANT.md](docs/ASSISTANT.md) | The personal assistant — recall, reminders, briefing, messages, music, routines, local brains, Assistant mode, performance |
| [docs/EMBODIMENT.md](docs/EMBODIMENT.md) | "Nexus, transform into a human shape" — the timeline, the particle journey, the figure |
| [docs/SCRIPTED.md](docs/SCRIPTED.md) | Scripted moments — verbatim lines on a beat, staged, from a local file that never enters the repo |
| [docs/PROMPTS.md](docs/PROMPTS.md) | The build prompts, phase by phase |

---

## Assets

Two generated textures, ~160 kB total:

- `public/textures/env-void.jpg` — equirectangular environment map driving every glass reflection
- `public/textures/noise-fbm.jpg` — tileable fractal noise

Everything else — glyphs, card faces, particles, the reticle, all audio — is generated at runtime.

---

<div align="center">

```
● NEXUS · SESSION ACTIVE
```

Built with hands, not just keyboards. **[Report an issue](../../issues) · [Start a discussion](../../discussions)**

</div>
