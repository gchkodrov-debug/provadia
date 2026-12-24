/**
 * GET /api/spotify/login — start "Connect Spotify account" (Setup → Music).
 * Redirects to Spotify's consent page; see ../_oauth.ts.
 */

import { BridgeError } from '../../system/_bridge-shared';
import { spotifyAuthorizeUrl } from '../../system/_spotify';
import { makeState, redirectUriFor, resultPage } from '../_oauth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const redirectUri = redirectUriFor(request.headers.get('host'));
  if (!redirectUri) return resultPage(false, 'Connect your Spotify account from NEXUS on this computer.');
  // Started by NEXUS's own setup screen, not by another site.
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return resultPage(false, 'That request did not come from NEXUS.');
  }
  if (!process.env.SPOTIFY_CLIENT_ID || !process.env.SPOTIFY_CLIENT_SECRET) {
    return resultPage(false, 'Add your Spotify Client ID and Client secret in Setup → Music first.');
  }
  try {
    return Response.redirect(spotifyAuthorizeUrl(redirectUri, makeState()), 302);
  } catch (err) {
    return resultPage(false, err instanceof BridgeError ? err.message : 'Could not start the Spotify connection.');
  }
}
