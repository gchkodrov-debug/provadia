/**
 * NEXUS — "Is this request from this machine?"
 *
 * Shared by every route that touches the machine or its configuration: the
 * desktop bridge, and the settings API that writes keys to `.env.local`.
 *
 * Two checks, both required:
 *
 *  1. `Host` is a loopback name. A LAN client reaching `http://192.168.1.5:3000`
 *     fails here even if the server happens to be listening on every interface.
 *  2. `Origin`, when present, is loopback too. A page on any website can send
 *     a request to a loopback server; browsers stamp every cross-site POST
 *     with its real origin, and page script cannot forge that header.
 *
 * What this cannot stop is a non-browser client on the LAN forging `Host`.
 * That is why the dev and start scripts bind to 127.0.0.1: the cleanest
 * defence against the network is not to be on it.
 */

const LOOPBACK_NAMES = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

export const isLoopbackHost = (host: string | null): boolean => {
  if (!host) return false;
  const bare = host.toLowerCase().trim();
  if (LOOPBACK_NAMES.has(bare)) return true;
  // Any port on a loopback host; IPv6 literals keep their brackets.
  const name = bare.startsWith('[') ? bare.replace(/(\]):\d+$/, '$1') : bare.replace(/:\d+$/, '');
  return LOOPBACK_NAMES.has(name);
};

export class LocalOnlyError extends Error {
  constructor(
    message: string,
    readonly status = 403,
  ) {
    super(message);
  }
}

/** Throws `LocalOnlyError` unless the request came from a page on this machine. */
export const assertLocalRequest = (request: Request, what = 'This'): void => {
  if (!isLoopbackHost(request.headers.get('host'))) {
    throw new LocalOnlyError(`${what} only answers requests from this machine.`);
  }
  const origin = request.headers.get('origin');
  if (origin) {
    let host: string;
    try {
      host = new URL(origin).host;
    } catch {
      throw new LocalOnlyError('Malformed Origin header.', 400);
    }
    if (!isLoopbackHost(host)) throw new LocalOnlyError(`Cross-origin requests to ${what.toLowerCase()} are refused.`);
  }
};
