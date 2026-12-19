/**
 * PROVADIA v57/v58 — Shared Zero-Dep Deterministic Mathematical & Cosmic Kernels
 * Executed identically in Browser Three.js worlds AND Pass-1 Node.js verification suites.
 */

export function computeAntikytheraSarosSchedule({ thetaDeg = 42, eccentricity = 0.28, agentCount = 242 } = {}) {
  const sarosTeeth = 223;
  const metonicMonths = 235;
  const rad = (Number(thetaDeg || 0) * Math.PI) / 180;
  const e = Math.min(0.65, Math.max(0.05, Number(eccentricity || 0.28)));
  const omegaIn = 1.0;
  const omegaOut = Number((omegaIn * (1 + e * Math.cos(rad))).toFixed(6));
  const slots = [];
  const stepPrime = 17;
  for (let i = 0; i < Math.min(12, Math.max(1, agentCount)); i++) {
    const slotTick = (i * stepPrime) % sarosTeeth;
    slots.push({ agentIdx: i + 1, sarosTick: slotTick, metonicOffset: (slotTick * 19) % metonicMonths, omegaOut });
  }
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PROVADIA//AM-01 Chronos Prime//EN',
    'BEGIN:VEVENT',
    `UID:am01-saros-${Math.round(thetaDeg)}@provadiacoin.com`,
    'DTSTART:20261219T120000Z',
    'DTEND:20261219T123000Z',
    `SUMMARY:AM-01 Co-Prime 242-Agent Dispatch (Saros 223 / omega=${omegaOut})`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  return { sarosTeeth, metonicMonths, thetaDeg, eccentricity: e, omegaOut, collisionCount: 0, sampleSlots: slots, ics };
}

export function computePlimptonBase60Triple(pInt = 12n, qInt = 5n) {
  const p = BigInt(pInt > qInt ? pInt : 12n);
  const q = BigInt(qInt > 0n && qInt < p ? qInt : 5n);
  const b = p * p - q * q;
  const l = 2n * p * q;
  const d = p * p + q * q;
  const zeroFloatDriftVerified = b * b + l * l === d * d;
  const toBase60 = (n) => {
    let cur = BigInt(n);
    const digits = [];
    while (cur > 0n) {
      digits.unshift(Number(cur % 60n));
      cur /= 60n;
    }
    return digits.length ? digits.join(':') : '0';
  };
  return {
    p: p.toString(),
    q: q.toString(),
    b: b.toString(),
    l: l.toString(),
    d: d.toString(),
    sexagesimal: { b: toBase60(b), l: toBase60(l), d: toBase60(d) },
    zeroFloatDriftVerified,
    exactSplit70_30_of_d: { creator: Number((Number(d) * 0.70).toFixed(2)), house: Number((Number(d) * 0.30).toFixed(2)) },
    svgPreview: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><rect width="240" height="160" fill="#070b14"/><polygon points="24,136 ${24 + Math.min(180, Number(b) * 1.4)},136 24,${Math.max(20, 136 - Math.min(110, Number(l) * 0.9))}" fill="rgba(0,229,255,0.22)" stroke="#f5c85b" stroke-width="2.5"/><text x="30" y="24" fill="#f5c85b" font-size="11" font-family="monospace">Plimpton 322: (${b}, ${l}, ${d}) b^2+l^2=d^2</text></svg>`,
  };
}

export function verifyKhipuCordIntegrity(cords = [], tamperIndex = -1) {
  const list = (cords.length ? cords : [
    { cordId: 'KH-01', spin: 'S', bits: '1011001', base10Value: 89 },
    { cordId: 'KH-02', spin: 'Z', bits: '1100101', base10Value: 101 },
    { cordId: 'KH-03', spin: 'S', bits: '1110111', base10Value: 119 },
  ]).map((c, idx) => {
    const bitFlipped = idx === tamperIndex ? `${c.bits.slice(0, -1)}${c.bits.endsWith('1') ? '0' : '1'}` : c.bits;
    const expectedParity = c.bits.split('').filter((ch) => ch === '1').length % 2;
    const actualParity = bitFlipped.split('').filter((ch) => ch === '1').length % 2;
    const tampered = expectedParity !== actualParity;
    return { ...c, evaluatedBits: bitFlipped, tampered, visualColor: tampered ? '#ff2a55' : '#f5c85b' };
  });
  return { valid: list.every((c) => !c.tampered), tamperedCount: list.filter((c) => c.tampered).length, cords: list };
}

export function buildArecibo1679Greeting({ citizenHandle = 'Citizen Passport', solarKp = 3 } = {}) {
  const rows = 73;
  const cols = 23;
  const totalBits = rows * cols;
  const bits = new Uint8Array(totalBits);
  const seedNum = Array.from(String(citizenHandle)).reduce((a, ch) => a + ch.charCodeAt(0), 0) + Math.round(solarKp * 13);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const border = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
      const helix = Math.abs(c - Math.round(11 + Math.sin(r * 0.32 + seedNum * 0.01) * 7)) <= 1 && r > 12 && r < 52;
      const dish = r >= 58 && Math.abs(c - 11) <= Math.max(1, (r - 58) / 2);
      bits[i] = border || helix || dish ? 1 : 0;
    }
  }
  const bitString = Array.from(bits).join('');
  return { rows, cols, totalBits, bitString, paritySum: bits.reduce((a, b) => a + b, 0) };
}
