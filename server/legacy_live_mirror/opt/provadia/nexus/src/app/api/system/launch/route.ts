/**
 * POST /api/system/launch — open an application or a website.
 *
 * Both live on one route because from the user's point of view they are the
 * same intent ("open X"), and the disambiguation is ours to do, not theirs.
 *
 * Site opens default to a NEW WINDOW on a SECONDARY DISPLAY. NEXUS occupies a
 * screen of its own, so dropping a reference page into a background tab of the
 * window it was requested from is close to useless — you have to go find it.
 * A dedicated window on another display is visible the moment it appears.
 */

import { parseScreenTarget, resolveSite, type ScreenTarget } from '@/config/desktop';
import {
  assertBridgeAllowed,
  BridgeError,
  launchApp,
  openUrl,
  openUrlInWindow,
  resolveApp,
} from '../_bridge';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface Body {
  kind?: 'app' | 'site';
  target?: string;
  /** Default true for sites. Set false to reuse an existing window as a tab. */
  newWindow?: boolean;
  /** 'auto' | 'secondary' | 'main' | index | a spoken phrase like "big screen". */
  screen?: ScreenTarget | string;
  browser?: string;
}

export async function POST(request: Request) {
  try {
    assertBridgeAllowed(request);

    const body = (await request.json().catch(() => ({}))) as Body;
    const target = typeof body.target === 'string' ? body.target.trim() : '';
    if (!target) throw new BridgeError('No target supplied.');

    if (body.kind === 'site') {
      const url = resolveSite(target);

      // Explicit opt-out only; a windowed open is the default.
      if (body.newWindow === false) {
        await openUrl(url);
        return Response.json({ ok: true, summary: `Opened ${url}`, value: url });
      }

      const screen =
        typeof body.screen === 'number'
          ? body.screen
          : (parseScreenTarget(body.screen) ?? 'auto');

      try {
        const w = await openUrlInWindow(url, screen, body.browser);

        /* `placed: false` means the window opened but could not be positioned.
           The page is already visible, so this is still a success — it just
           gets an honest summary rather than claiming a display it is not on. */
        return Response.json({
          ok: true,
          summary: w.placed
            ? `Opened ${url} in a new ${w.browser} window on ${w.screen.name}`
            : `Opened ${url} in a new ${w.browser} window (could not place it: ${w.note})`,
          value: url,
          screen: w.placed ? w.screen.name : undefined,
          browser: w.browser,
        });
      } catch (err) {
        /* Genuine failure to open at all — no browser installed, bad URL,
           Automation refused outright. Fall back to the default handler so the
           page still reaches the user. */
        await openUrl(url);
        return Response.json({
          ok: true,
          summary: `Opened ${url} (new window unavailable: ${(err as Error).message})`,
          value: url,
        });
      }
    }

    const app = await resolveApp(target);
    if (!app) {
      throw new BridgeError(`No application named "${target}" is installed.`, 404);
    }

    await launchApp(app);
    return Response.json({ ok: true, summary: `Launched ${app.name}`, value: app.name });
  } catch (err) {
    const status = err instanceof BridgeError ? err.status : 500;
    return Response.json({ ok: false, summary: (err as Error).message }, { status });
  }
}
