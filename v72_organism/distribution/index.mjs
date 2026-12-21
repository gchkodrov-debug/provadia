// PROVADIA v72.0.0 — Section 11 Zero-Cost 6-Platform Official OAuth Distribution & W19 Rollup Router
// Exports:
//   - Sovereign6PlatformCommandWall, createCommandWallHttpServer, buildOfficialOAuthPkceSession
//   - WatchdogRetentionLoop
//   - W19CitizenOAuthScheduler, computeW19ExactCommission, buildW19Catalog529
// Sole Credit: "A PROVADIA Production." | FOUNDER_LIVE_PUBLISHING_GATE = 'REHEARSAL'

import {
  buildApprovedMediaLibrary,
  buildOfficialOAuthPkceSession,
  computeNextTimezonePrimeSlot,
  createCommandWallHttpServer,
  FOUNDER_LIVE_PUBLISHING_GATE,
  HARDWARE_SPEND_CENTS,
  MONTHLY_FEE_CENTS,
  PAID_THIRD_PARTY_API_COUNT,
  PLATFORM_IDS,
  PROTECTED_FLAGSHIP_CHANNEL,
  PUBLIC_IDENTITY_BADGE,
  SIX_OFFICIAL_PLATFORMS,
  SOLE_PRODUCTION_CREDIT,
  Sovereign6PlatformCommandWall,
} from './mcp_6platform_command_wall.mjs';

import {
  MAX_CONSECUTIVE_STRIKES,
  WatchdogRetentionLoop,
} from './watchdog_retention_loop.mjs';

import {
  buildW19Catalog529,
  computeW19ExactCommission,
  CUSTOM_BRIDGE_FROZEN,
  SIGN_ALLOWED,
  W19_SOFTWARE_COUNT,
  W19_TOTAL_SKUS,
  W19CitizenOAuthScheduler,
} from './w19_citizen_oauth_scheduler.mjs';

export function createIntegratedSection11Stack(repoRoot = new URL('../..', import.meta.url).pathname.replace(/\/$/, '')) {
  const commandWall = new Sovereign6PlatformCommandWall({ repoRoot });
  const watchdog = new WatchdogRetentionLoop({ repoRoot });
  const w19Scheduler = new W19CitizenOAuthScheduler({ repoRoot, commandWall });
  commandWall.attachWatchdog(watchdog).attachW19Scheduler(w19Scheduler);
  return { commandWall, watchdog, w19Scheduler };
}

export {
  FOUNDER_LIVE_PUBLISHING_GATE,
  SOLE_PRODUCTION_CREDIT,
  PUBLIC_IDENTITY_BADGE,
  PROTECTED_FLAGSHIP_CHANNEL,
  HARDWARE_SPEND_CENTS,
  MONTHLY_FEE_CENTS,
  PAID_THIRD_PARTY_API_COUNT,
  SIX_OFFICIAL_PLATFORMS,
  PLATFORM_IDS,
  MAX_CONSECUTIVE_STRIKES,
  W19_TOTAL_SKUS,
  W19_SOFTWARE_COUNT,
  CUSTOM_BRIDGE_FROZEN,
  SIGN_ALLOWED,
  buildOfficialOAuthPkceSession,
  buildApprovedMediaLibrary,
  computeNextTimezonePrimeSlot,
  Sovereign6PlatformCommandWall,
  createCommandWallHttpServer,
  WatchdogRetentionLoop,
  buildW19Catalog529,
  computeW19ExactCommission,
  W19CitizenOAuthScheduler,
};
