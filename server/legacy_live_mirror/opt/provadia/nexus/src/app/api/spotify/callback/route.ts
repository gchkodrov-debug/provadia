/**
 * GET /api/spotify/callback — Spotify sends the user back here after consent.
 * Verifies the signed state, trades the code for a refresh token and keeps it
 * in .env.local (SPOTIFY_REFRESH_TOKEN). The token never reaches the browser.
 */

import { spotifyConnect } from '../../system/_spotify';
import { checkState, redirectUriFor, resultPage } from '../_oauth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const redirectUri = redirectUriFor(request.headers.get('host'));
  if (!redirectUri) return resultPage(false, 'This only works on the computer running NEXUS.');

  const url = new URL(request.url);
  const error = url.searchParams.get('error');
  if (error) {
    return resultPage(false, error === 'access_denied' ? 'You chose not to connect. Nothing was saved.' : `Spotify said: ${error}`);
  }
  if (!checkState(url.searchParams.get('state'))) {
    return resultPage(false, 'That sign-in link has expired or did not come from NEXUS. Start again from Setup → Music.');
  }
  const code = url.searchParams.get('code');
  if (!code) return resultPage(false, 'Spotify did not send an authorisation code.');

  try {
    await spotifyConnect(code, redirectUri);
    return resultPage(true, 'NEXUS can now start exactly the track, playlist, album or artist you ask for (Spotify Premium).');
  } catch (err) {
    const msg = (err as Error).message;
    return resultPage(
      false,
      /redirect/i.test(msg)
        ? `Spotify didn't accept the redirect address. In your Spotify app's settings, add ${redirectUri} under Redirect URIs, save, and try again.`
        : msg,
    );
  }
}
