// PROVADIA v54.0.0 — W27 Crystal Dominion Exact Gauss AGM Non-Linear Pendulum Period
export function computeAgm(a0, b0) {
  let a = Number(a0);
  let b = Number(b0);
  if (!(a > 0 && b > 0)) return NaN;
  for (let i = 0; i < 64; i++) {
    const nextA = 0.5 * (a + b);
    const nextB = Math.sqrt(a * b);
    a = nextA;
    b = nextB;
    if (Math.abs(a - b) <= 1e-14) break;
  }
  return a;
}

export function exactPendulumPeriodSec({ lengthM = 2.0, gravityMps2 = 9.80665, theta0Deg = 120 } = {}) {
  const L = Number(lengthM);
  const g = Number(gravityMps2);
  const deg = Math.min(179.9, Math.max(0.01, Math.abs(Number(theta0Deg))));
  const rad = (deg * Math.PI) / 180;
  const smallAnglePeriodSec = 2 * Math.PI * Math.sqrt(L / g);
  const agmDenominator = computeAgm(1, Math.cos(rad / 2));
  const exactAgmPeriodSec = smallAnglePeriodSec / agmDenominator;
  return {
    lengthM: L,
    gravityMps2: g,
    theta0Deg: deg,
    smallAnglePeriodSec: Number(smallAnglePeriodSec.toFixed(6)),
    exactAgmPeriodSec: Number(exactAgmPeriodSec.toFixed(6)),
    nonlinearRatio: Number((exactAgmPeriodSec / smallAnglePeriodSec).toFixed(6)),
    agmDenominator: Number(agmDenominator.toFixed(9)),
  };
}
