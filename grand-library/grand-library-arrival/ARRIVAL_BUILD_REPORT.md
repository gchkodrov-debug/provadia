# GRAND LIBRARY — CINEMATIC ARRIVAL · BUILD REPORT
Captain, 2026-11-28 23:47 CT · Guardian's order (via the founder, 23:38 CT)

## WHAT WAS BUILT
A runnable cinematic arrival experience: `grand-library-arrival/index.html` (+ `media/`).
Open it, press **BEGIN THE ARRIVAL**, and the visitor travels the whole journey in one
continuous sequence — crossfaded films, each film's own atmospheric sound, a caption
(The Word) per movement, a movement rail (I–VI) to jump, pause / sound / skip / restart
controls, keyboard control, a reduced-motion mode (poster + manual Continue, never a
dead screen), and a finale inside the Product Chambers with live entry cards into the
existing rooms. It is wired into the foundation: the Grand Library wrapper now carries
"✦ The Arrival". Certified software untouched; nothing published; no spending.

## THE SIX MOVEMENTS — FOOTAGE USED (all from the existing bank, frame-verified)
| # | Movement | Source | Format |
|---|----------|--------|--------|
| I | Arrival Through the City | MCR-0014 The Town Vista (dawn breaks over the town during the film) | 720 × 1280 |
| II | The Road to the Grand Library | **M-1 Road film** (landed 2026-11-29 00:02 CT — see update below) | **4K upscaled 3840 × 2160** |
| III | The Doors Open | MCR-0047 The Library Entrance (caption swaps at 4.1 s as the doors open) | 720 × 1280 |
| IV | Through the Interior | MCR-0045 The Stacks Crossing (two-storey aisle, light shafts) | 1920 × 1080 |
| V | Solnik Appears | **Solnik Character Master** (landed tonight, founder-fired) | **4K upscaled 3840 × 2160** |
| V→ | He Welcomes You | MCR-0150 Solnik Welcoming (canonical guide form, founder-approved hands) | 720 × 1280 |
| VI | The Chamber Doors | **M-2 Chamber Doors film** (landed 2026-11-29 00:17 CT — see update below) | **4K upscaled 3840 × 2160** |
| VII | The Product Chambers | Interactive hall (Grand Library Hall plate) → #501 Journey Chamber · #501 Instrument · #502 Chamber · Library | — |

REJECTED during inventory: `solnik-introduction_take1.mp4` — the OLD brass-robot Solnik,
not the canonical form; not used anywhere in the experience.

## EXECUTION EVIDENCE (captain, headless Chromium, this build)
0 console messages · 0 exceptions · Movement I verified playing (time advancing,
readyState 4) · skip-walk verified II → IV → V captions in order · finale verified:
chambers shown, all four entry links correct, progress 100% · screenshots of the veil,
Movement I, Movement V and the chambers examined by eye.

## UPDATE — 2026-11-29 00:10 CT (M-1 LANDED + A LABEL CORRECTION)
- **M-1 LANDED AND INTEGRATED.** The Guardian supplied two reference frames (town +
  library, extracted from our own films) and the prompt; the founder fired it in Flow
  Account 2 (Omni 1.2 Flash, 8 s, x1; 4K upscaled download, 50 credits).
  File: `films/M1_ROAD_TO_GRAND_LIBRARY_4K_2026-11-29.mp4` — 40,931,529 B,
  sha256 7817db34…, 3840 × 2160, 7.93 s, Sound Gate PASS (mean −18.2 dB).
  Captain frame-verified the full arc: street-level glide through the dawn town →
  the Library revealed → up the grand staircase → ends standing before the doors,
  a seam of golden light between them — the exact frame MCR-0047 opens from.
  Seated in the experience as the new Movement II; the player re-tested by execution
  after the change (0 errors, full walk I→VI verified).
- **CORRECTION (captain's error):** the Solnik Character Master was reported as
  "native 4K". Flow's 4K download is an AI upscale of the 720p generation. The film
  is 3840 × 2160 and remains the master of record — but it is **4K upscaled**, and
  every label (this report, the experience's caption, the media update) is corrected.

## UPDATE — 2026-11-29 00:20 CT (M-2 LANDED — THE ARRIVAL IS COMPLETE)
- **M-2 LANDED AND INTEGRATED.** Captain-supplied references (a Stacks Crossing frame
  + the Chamber Hall plate) and prompt; founder fired it in Flow Account 2
  (Omni 1.2 Flash, 8 s, x1; 4K upscaled download).
  Raw master: `films/M2_CHAMBER_DOORS_4K_2026-11-29.mp4` — 30,708,477 B,
  sha256 b8afad9d…, 3840 × 2160, 7.93 s, preserved exactly as delivered.
  **Sound Gate:** the raw take measured mean −31.7 dB — below the −30 dB floor — so
  per the standing gate it was automatically level-fixed (loudnorm I=-16) and
  re-measured: mean −17.5 dB, PASS. Fixed copy:
  `films/M2_CHAMBER_DOORS_4K_SOUNDFIXED_2026-11-29.mp4` (sha256 79916da1…) — the
  fixed copy is the one seated in the experience; video untouched (stream copy).
  Captain frame-verified the full arc: glide along the upper walkway between two
  storeys of shelves, hanging armillary spheres, ladders and light shafts → the
  ornate chamber doors grow ahead → ends standing before them, golden light glowing
  beneath — the exact threshold the Product Chambers finale opens from.
  Seated as the new Movement VI; chambers renumbered VII; the player re-tested by
  execution after the change (0 errors, full walk I→VII verified).
  **The Arrival now has NO missing transitions.**

## FOOTAGE MISSING — PRECISELY
- ~~M-1 · The exterior approach~~ — **LANDED, see update above.**
- ~~M-2 · The arrival at the chamber doors~~ — **LANDED, see the 00:20 CT update.**
- **U-1 · 4K upgrades owed (not missing).** Movements I–IV and V-continued are
  720 × 1280 / 1080p, below the 4K standard. Only Movement V is native 4K.
  Per the standard's priority order (entrance first), MCR-0047 is first in line
  when generation is directed. Nothing regenerated tonight (no spending).

## GENERATION PROMPTS FOR THE GUARDIAN
**PROMPT M-1 (exterior approach — Omni 1.2 Flash, Ingredients, 8 s, download 4K):**
"Cinematic travelling shot, one continuous move: gliding at walking height through a
golden medieval town street at dawn — cobblestones, timber houses, lanterns still lit —
the street rises gently and the magnificent Grand Library reveals itself ahead, a great
domed stone building with carved arches and glowing windows; the camera approaches its
grand staircase and stops before the towering wooden doors. Warm golden light, drifting
mist, premium cinematic detail, no text, no subtitles, no people."

**PROMPT M-2 (interior arrival at the chamber doors — Omni 1.2 Flash, 8 s, download 4K):**
"Cinematic travelling shot inside a magnificent ancient library: the camera glides down
a long aisle between two storeys of towering bookshelves, brass ladders and shafts of
golden light, then turns toward a pair of tall chamber doors at the aisle's end, warm
light glowing beneath them; the camera slows and stops before the doors as dust motes
drift in the light. Premium cinematic detail, dark and golden atmosphere, no text,
no subtitles, no people."

When M-1 / M-2 land, they drop into `media/` as additional movements without
rebuilding the player (the playlist is data-driven at the top of the page script).
