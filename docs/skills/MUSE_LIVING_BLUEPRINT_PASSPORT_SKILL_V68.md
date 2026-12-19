# MUSE Living Blueprint Passport Skill — v68

Permanent release gate for PROVADIA. Founder order, 2026-12-18, v68.0.0 REV2.
Every release, every seat, every builder: load this first. A release that
fails GATE-00 does not ship, however beautiful the new part is.
A PROVADIA Production.

## GATE-00 — the never-downgrade floor

The civilization only ratchets up. These are already won and may never be
lost, dimmed, "temporarily" removed, or traded for a new feature:

1. **Obsidian and 24k gold.** Background `#050505`, gold `#D4AF37`
   (highlight `#F3D98B`). No blue, no grey template, no white page.
2. **Pop-out Citizen Passport sign-in.** The medallion gate pops out over
   the world; the free $0.00 Citizen Tour is the big first door.
3. **Zero `?enter=1` bypass.** No parameter, hash, legacy link or hidden
   door skips the Passport. Legacy enter doors are swept and re-pointed
   at the gate.
4. **Ctrl+K** omni search, working, on every surface that carries the
   auto-sync widgets.
5. **The gold bell**, working.
6. **NERVOUS SYSTEM** door on the front door, in gold, impossible to miss.
7. **FLIP keel toggle** — "FLIP 180° · BOTTOM MATRIX ENGINE KEEL" — the
   citizen can always turn the civilization over and see the engine.
8. **Real presence counter.** It counts real sessions or it does not
   appear. See the Honesty clause.
9. **Blue v54 pages stay dead.** Blocked, redirected or replaced — never
   resurrected, never linked, never left to be found.
10. **Service-worker purge on release.** A new version purges the old
    cache, so no citizen is stranded on yesterday's civilization.
11. **154 islands minimum.** The count may grow; it may never shrink
    below the live registry's floor.

Machine check: `site/v68/autoSproutVein.mjs` → `assertRatchetGate(state)`
returns `{ok, violations}`; `hashState(state)` fingerprints the gated
state (SHA-256, canonical JSON). A human eye still checks the screenshots —
the machine gate never replaces the eye.

## The upper hemisphere — 154 islands

The live registry is the authority for the total (154 at v68) and for each
island's own record. The named anchors every builder must place correctly:

| Anchor | What lives there |
|---|---|
| W01 | The Living Book and #501-X — the chronicles island |
| W02 | Mint and Treasury — the vaults |
| W06 / W25 | EVOLUTION |
| W07 | HA-E01, the harmonic instrument |
| W13 | Interiors and avatars — walk-in rooms, free faces |
| W15 | Agents |
| W19–W21 | Affiliate and contracts |
| IA30 | The IA archipelago (30) |
| AM6 | The AM group (6) |
| CP10 | The telescope — listening at 1420.4058 MHz, the hydrogen line |
| Living Earth | 19 islands |
| EMB20 | The embassies (20) |
| #137 | Island #137, by its own number |
| Multiverse | 39 islands |

Do not invent a breakdown that does not sum to the registry. If the named
anchors and the registry total disagree, the registry wins and the
disagreement is reported, not papered over. New islands are added to the
registry first, then sprouted — never drawn first and counted later.

## The lower hemisphere — KEEL-ENGINE-00

Under the waterline the civilization is one clockwork engine: gold gears,
teal veins, rock keels hanging from every island (plate:
`/v68/plates/keel-engine.jpg`). Ten assemblies:

1. **KEEL-ENGINE-00** — the central shaft and crown gear everything turns on
2. **Gear rings** — the great horizontal gear trains
3. **Truss spokes** — the bridges from shaft to island keels
4. **Teal vein conduits** — power and water in glowing lines
5. **Rock keels** — each island's stone underside
6. **Waterfall returns** — falling water caught and lifted back
7. **Governor and flywheels** — the speed-keepers
8. **Astrolabe instruments** — the gold measuring circles
9. **Lower dock and service shafts** — where the engine is tended
10. **The keel light** — the glow that says the engine is alive

These are blueprint assemblies. An assembly is "built" only when a citizen
can see it on the live page and a screenshot proves it; until then it is
named, placed and honest about its state.

## The dual-hemisphere vein engine

`site/v68/autoSproutVein.mjs` — pure, deterministic, no network, no
randomness:

- `position(index, opts)` — phyllotaxis at the golden angle
  **137.507764°**; `r` grows with `sqrt(index)`, so islands pack evenly,
  never line up, never collide, and island N never moves when N+1 is born.
- `sproutVeins(id, index)` — every island is born with two veins:
  `VEIN-CROWN-TO-<ID>` above (light, citizens, chronicles) and
  `KEEL-SHAFT-TO-<ID>` below (power, water, clockwork torque).
- Same index in, same place out, on every device, forever. Growth is
  automatic; rearrangement is forbidden.

## Constitutional locks

- **Citizen Passport only.** One passport, every world. No name, no email,
  no password asked at the gate.
- **Credit is exactly "A PROVADIA Production."** Nothing before it,
  nothing after it, no other name in the credit line.
- **Two-regime payment.** Free forever where George said free ($0.00 tour,
  free avatars); paid only where a real price was set and a real rail
  exists. Purchasing stays closed until George opens it (Mint excepted).
  Never promise returns.
- **FVR-19: `signAllowed: false`.** Rehearsal lock. No wallet signature
  is ever requested by these pages; locked doors say so plainly.
- **$0.** GitHub Pages (`gchkodrov-debug/provadia`), no paid service, no
  external fonts or calls the site does not own. The VPS stays untouched.
- **BLUEPRINT_LOCK is frozen: 0 of 17 may change** in a release that does
  not carry George's explicit order to change it.

## Honesty clause

- **Real counts only.** 712 nodes is a target and an aspiration unless
  the graph really has 712 nodes in it, counted from the graph itself.
  The same for islands, interiors, films, citizens, veins: count the
  thing, or label the number a target.
- **Presence is same-browser until there is a server.** Tabs and sessions
  in one browser are real and may be counted as exactly that. No wording
  may imply a worldwide citizen count the code cannot see.
- **No fake bots, no `Math.random` telemetry,** no invented activity, no
  counters that climb because a timer said so.
- A screenshot proves one visible state; a hash proves byte identity; a
  code path proves implementation. None of them alone proves "live and
  accepted." George's eyes accept; builders only report.

## Before any release is called complete

1. `assertRatchetGate` passes on the real measured state.
2. Screenshots at 1920×1080, eye-checked by the builder who made them:
   front door, pop-out sign-in medallions, the ocean/civilization, the
   flipped keel, and at least one island inside (W01 Living Book).
   Black stages, missing plates, clipped words or blue pages in any
   frame = not complete.
3. The old version's doors still work: Ctrl+K, bell, NERVOUS SYSTEM,
   FLIP, Passport gate, free tour.
4. Report in plain words: what was built, what was verified and how,
   what is still blueprint, what the limits are. No "sealed", no "green",
   no "complete" beyond the evidence.
