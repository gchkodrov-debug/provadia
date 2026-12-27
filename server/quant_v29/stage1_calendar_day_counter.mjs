// PROVADIA Sovereign Glass v3.7.0 — Auto-Advancing Stage 1 "DAY X OF 14" Calendar Counter
// File: /root/provadia-forge/server/quant_v29/stage1_calendar_day_counter.mjs
//
// Deterministic calendar-day calculation anchored to Genesis Day 1 = 2026-12-26 (America/Chicago):
//   - Day 1 (2026-12-26 CT) -> "DAY 1 OF 14" / "Day 1 of 14"
//   - Day 2 (2026-12-27 CT) -> "DAY 2 OF 14" / "Day 2 of 14"
//   - ...
//   - Day 14 (2027-01-08 CT) -> "DAY 14 OF 14" / "Day 14 of 14"
//   - Day 15+ (2027-01-09+ CT) -> "COMPLETED (14 OF 14 — DAY 15)"
// Zero Math.random(), DST-safe calendar arithmetic. A PROVADIA Production.

export const GENESIS_DAY1_CHICAGO_DATE = '2026-12-26';
export const STAGE1_TOTAL_TRIAL_DAYS = 14;
export const CREDIT_STAGE1_COUNTER = 'A PROVADIA Production.';

const chicagoDateFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Chicago',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function formatCalendarDateChicago(dateInput = new Date()) {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    return dateInput.trim();
  }
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const validDate = Number.isNaN(d.getTime()) ? new Date() : d;
  const parts = chicagoDateFmt.formatToParts(validDate);
  const pick = (t) => parts.find((p) => p.type === t)?.value || '';
  const y = pick('year');
  const m = pick('month');
  const day = pick('day');
  if (y && m && day) return `${y}-${m}-${day}`;
  return validDate.toISOString().slice(0, 10);
}

export function diffCalendarDaysChicago(genesisDateStr = GENESIS_DAY1_CHICAGO_DATE, currentDateStr = null) {
  const startStr = formatCalendarDateChicago(genesisDateStr);
  const curStr = formatCalendarDateChicago(currentDateStr || new Date());
  const [y1, m1, d1] = startStr.split('-').map((n) => Number(n));
  const [y2, m2, d2] = curStr.split('-').map((n) => Number(n));
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86_400_000);
}

export function computeStage1TrialDayStatus(nowInput = new Date(), genesisDateChicago = GENESIS_DAY1_CHICAGO_DATE) {
  const currentDateChicago = formatCalendarDateChicago(nowInput);
  const diffDays = diffCalendarDaysChicago(genesisDateChicago, currentDateChicago);
  const actualDay = Math.max(1, diffDays + 1);
  const dayNumber = Math.max(1, Math.min(STAGE1_TOTAL_TRIAL_DAYS, actualDay));
  const isCompleted = actualDay > STAGE1_TOTAL_TRIAL_DAYS;

  const upperBadge = isCompleted
    ? `COMPLETED (14 OF 14 — DAY ${actualDay})`
    : `DAY ${dayNumber} OF 14`;
  const titleBadge = isCompleted
    ? `Completed (14 of 14 — Day ${actualDay})`
    : `Day ${dayNumber} of 14`;
  const paperHeaderBadge = isCompleted
    ? `PAPER TRIAL: COMPLETED (14 OF 14 — DAY ${actualDay})`
    : `PAPER TRIAL: DAY ${dayNumber} OF 14`;
  const activeStageBanner = isCompleted
    ? `ACTIVE STAGE: STAGE 1 — COMPLETED (14 OF 14 — DAY ${actualDay} REAL-CHAIN PAPER TESTING MODE)`
    : `ACTIVE STAGE: STAGE 1 — GENESIS_ANCHOR (DAY ${dayNumber} OF 14 REAL-CHAIN PAPER TESTING MODE)`;
  const chronicleCounterBadge = `${upperBadge} • PAPER_REAL_CHAIN • $0.00 LIVE CAPITAL RISKED`;
  const topHeaderStagePill = isCompleted
    ? `STAGE 1 PAPER (${upperBadge} • $0 RISKED)`
    : `STAGE 1 PAPER (${upperBadge} • $0 RISKED)`;
  const stage1ReadinessPct = Math.min(100, Math.max(7, Math.round((dayNumber / STAGE1_TOTAL_TRIAL_DAYS) * 100)));

  return {
    genesisDateChicago,
    currentDateChicago,
    diffDaysFromGenesis: diffDays,
    actualDay,
    dayNumber,
    totalStageDays: STAGE1_TOTAL_TRIAL_DAYS,
    isCompleted,
    upperBadge,
    titleBadge,
    paperHeaderBadge,
    activeStageBanner,
    chronicleCounterBadge,
    topHeaderStagePill,
    stage1ReadinessPct,
  };
}

export function runStage1DayRolloverUnitTests() {
  const cases = [
    ['2026-12-26', 1, 'DAY 1 OF 14', 'Day 1 of 14', false],
    ['2026-12-27', 2, 'DAY 2 OF 14', 'Day 2 of 14', false],
    ['2026-12-28', 3, 'DAY 3 OF 14', 'Day 3 of 14', false],
    ['2026-12-29', 4, 'DAY 4 OF 14', 'Day 4 of 14', false],
    ['2026-12-30', 5, 'DAY 5 OF 14', 'Day 5 of 14', false],
    ['2027-01-01', 7, 'DAY 7 OF 14', 'Day 7 of 14', false],
    ['2027-01-08', 14, 'DAY 14 OF 14', 'Day 14 of 14', false],
    ['2027-01-09', 14, 'COMPLETED (14 OF 14 — DAY 15)', 'Completed (14 of 14 — Day 15)', true],
  ];
  const results = cases.map(([dt, expDayNum, expUpper, expTitle, expDone]) => {
    const st = computeStage1TrialDayStatus(dt, GENESIS_DAY1_CHICAGO_DATE);
    const pass =
      st.dayNumber === expDayNum &&
      st.upperBadge === expUpper &&
      st.titleBadge === expTitle &&
      st.isCompleted === expDone;
    return {
      inputDateChicago: dt,
      dayNumber: st.dayNumber,
      actualDay: st.actualDay,
      upperBadge: st.upperBadge,
      titleBadge: st.titleBadge,
      passed: pass,
    };
  });
  const liveNow = computeStage1TrialDayStatus(new Date(), GENESIS_DAY1_CHICAGO_DATE);
  return {
    ok: results.every((r) => r.passed),
    passed: results.every((r) => r.passed),
    genesisDateChicago: GENESIS_DAY1_CHICAGO_DATE,
    liveNowChicago: liveNow,
    rolloverCasesVerifiedCount: results.length,
    rolloverCases: results,
    credit: CREDIT_STAGE1_COUNTER,
  };
}

export default {
  GENESIS_DAY1_CHICAGO_DATE,
  STAGE1_TOTAL_TRIAL_DAYS,
  formatCalendarDateChicago,
  diffCalendarDaysChicago,
  computeStage1TrialDayStatus,
  runStage1DayRolloverUnitTests,
};
