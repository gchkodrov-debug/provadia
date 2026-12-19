// PROVADIA v68 — autoSproutVein. Pure, deterministic, no network, no randomness.
// Every new island sprouts at the golden angle and grows two veins at once:
// one up to the crown, one down the keel shaft. Same index in, same place out,
// forever — on every device. A PROVADIA Production.

export const GOLDEN_ANGLE_DEG = 137.507764;
export const GOLDEN_ANGLE_RAD = (GOLDEN_ANGLE_DEG * Math.PI) / 180;
export const ISLAND_FLOOR = 154;

const round = (n) => Math.round(n * 1e6) / 1e6;

/**
 * Deterministic phyllotaxis position for an island index.
 * r grows with sqrt(index) (even packing, like a sunflower); theta advances
 * by exactly the golden angle each step, so no two islands ever line up or
 * collide, and island N never moves when island N+1 is born.
 * opts: { spacing=46, r0=120, yBase=0, yAmplitude=14 }
 */
export function position(index, opts = {}) {
  if (!Number.isInteger(index) || index < 0) throw new RangeError(`index must be an integer >= 0, got ${index}`);
  const { spacing = 46, r0 = 120, yBase = 0, yAmplitude = 14 } = opts;
  const theta = index * GOLDEN_ANGLE_RAD;
  const r = index === 0 ? 0 : r0 + spacing * Math.sqrt(index);
  // Gentle deterministic breathing height — a function of index only.
  const y = index === 0 ? yBase : yBase + yAmplitude * Math.sin(index * GOLDEN_ANGLE_RAD * 0.5);
  return {
    index,
    r: round(r),
    theta: round(theta),
    thetaDeg: round((index * GOLDEN_ANGLE_DEG) % 360),
    x: round(r * Math.cos(theta)),
    y: round(y),
    z: round(r * Math.sin(theta)),
  };
}

const cleanId = (id) => String(id ?? '').trim().toUpperCase().replace(/[^A-Z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'UNNAMED';

/**
 * The two veins an island is born with. Descriptors only — the renderer
 * decides how a vein is drawn; this module decides where it runs.
 * opts: position opts plus { crownY=180, keelY=-180 }
 */
export function sproutVeins(id, index, opts = {}) {
  const { crownY = 180, keelY = -180, ...posOpts } = opts;
  const p = position(index, posOpts);
  const name = cleanId(id);
  const anchorTop = { x: 0, y: crownY, z: 0 };
  const anchorKeel = { x: 0, y: keelY, z: 0 };
  const mid = (a, b, lift) => ({
    x: round((a.x + b.x) / 2), y: round((a.y + b.y) / 2 + lift), z: round((a.z + b.z) / 2),
  });
  const to = { x: p.x, y: p.y, z: p.z };
  const toKeel = { x: p.x, y: round(-Math.abs(p.y) - 24), z: p.z };
  return {
    id: name,
    index,
    position: p,
    veins: [
      {
        id: `VEIN-CROWN-TO-${name}`, kind: 'upper', hemisphere: 'crown',
        from: anchorTop, control: mid(anchorTop, to, 36), to,
        carries: 'light, citizens, chronicles',
      },
      {
        id: `KEEL-SHAFT-TO-${name}`, kind: 'lower', hemisphere: 'keel',
        from: anchorKeel, control: mid(anchorKeel, toKeel, -36), to: toKeel,
        carries: 'power, water, clockwork torque',
      },
    ],
  };
}

/**
 * GATE-00 ratchet: the floor a release may never fall below.
 * Core fields are required; the rest are checked when present, so a caller
 * can gate a partial state without inventing values it has not measured.
 * Returns { ok, violations: string[] } — it never throws on bad state.
 */
export function assertRatchetGate(state = {}) {
  const v = [];
  const s = state && typeof state === 'object' ? state : {};
  if (!(Number(s.islands) >= ISLAND_FLOOR)) v.push(`islands ${s.islands} < floor ${ISLAND_FLOOR}`);
  if (s.signAllowed !== false) v.push('FVR-19: signAllowed must be exactly false');
  if (s.enterBypass !== false) v.push('enterBypass must be exactly false (zero ?enter=1 doors)');
  const when = (key, good, msg) => { if (key in s && !good(s[key])) v.push(msg); };
  when('background', (x) => String(x).toLowerCase() === '#050505', 'background must be obsidian #050505');
  when('gold', (x) => String(x).toLowerCase() === '#d4af37', 'gold must be 24k #D4AF37');
  when('popOutSignIn', Boolean, 'pop-out Citizen Passport sign-in missing');
  when('ctrlK', Boolean, 'Ctrl+K omni search missing');
  when('bell', Boolean, 'gold bell missing');
  when('nervousSystem', Boolean, 'NERVOUS SYSTEM door missing');
  when('flipKeel', Boolean, 'FLIP 180 keel toggle missing');
  when('presenceReal', Boolean, 'presence counter must be real (no fake bots, no Math.random telemetry)');
  when('blueV54Blocked', Boolean, 'blue v54 pages must stay blocked/dead');
  when('swPurge', Boolean, 'service worker must purge the old cache on release');
  when('passportOnly', Boolean, 'Citizen Passport only');
  when('credit', (x) => x === 'A PROVADIA Production.', 'credit must be exactly "A PROVADIA Production."');
  when('blueprintLockChanged', (x) => x === 0, 'BLUEPRINT_LOCK is frozen: 0 of 17 may change');
  when('costUSD', (x) => x === 0, 'release must cost $0');
  when('vpsTouched', (x) => x === false, 'VPS must stay untouched');
  return { ok: v.length === 0, violations: v };
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

/** SHA-256 (hex) of a state's canonical JSON — same state, same hash, any key order. */
export async function hashState(state) {
  const bytes = new TextEncoder().encode(canonical(state));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default { GOLDEN_ANGLE_DEG, GOLDEN_ANGLE_RAD, ISLAND_FLOOR, position, sproutVeins, assertRatchetGate, hashState };
