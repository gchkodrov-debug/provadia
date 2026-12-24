/**
 * NEXUS — Desktop bridge, shared types (server only)
 *
 * What the macOS and Windows backends have in common, kept apart so neither
 * imports the other.
 */

export class BridgeError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export interface DiscoveredApp {
  /** Display name — what the user says and what the HUD shows. */
  name: string;
  /** Lowercased, for matching. */
  key: string;
  /** Built into the OS — sorted after the user's own apps. */
  system: boolean;
  /**
   * How to start it, when the name alone is not enough. On Windows this is the
   * Start-menu AppUserModelID (or a shortcut path); on macOS it is unused —
   * `open -a <name>` resolves bundles by name.
   */
  launchId?: string;
}

/** Hard ceiling so a hung helper process cannot wedge a route. */
export const TIMEOUT_MS = 8000;

/** Validate a URL before it reaches any launcher: http(s) only. */
export const safeUrl = (url: string): string => {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new BridgeError(`Not a valid URL: ${url}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new BridgeError('Only http and https URLs can be opened.');
  }
  return parsed.toString();
};
