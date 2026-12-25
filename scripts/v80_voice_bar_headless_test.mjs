// PROVADIA v80 — headless Chrome proof for js/provadia_voice_bar_v80.mjs
// Measures: real Esc / SE10-mute barge-in stop latency (handler → exact-zero output on an AnalyserNode),
// browser TTS time-to-first-audio, push-to-talk STT through a fake mic fed with a real WAV, and the
// speechSynthesis fallback when the API is unreachable.  Output: JSON on stdout.
// Usage: node scripts/v80_voice_bar_headless_test.mjs <fakeMicWav16k> [apiBase] [outPng]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const [micWav, apiBase = 'http://127.0.0.1:4570/api/models/voice', outPng = ''] = process.argv.slice(2);
const PORT = 8799;

const srv = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const allowed = { '/voice_v80_demo.html': 'text/html', '/js/provadia_voice_bar_v80.mjs': 'text/javascript' };
  if (!allowed[p]) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': allowed[p], 'Cache-Control': 'no-store' });
  res.end(fs.readFileSync(path.join(ROOT, p)));
});
await new Promise((r) => srv.listen(PORT, '127.0.0.1', r));

const out = { generatedAt: new Date().toISOString(), chrome: path.basename(path.dirname(path.dirname(CHROME))), apiBase, tests: {} };
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new', protocolTimeout: 30000,
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    `--use-file-for-fake-audio-capture=${micWav}`, '--window-size=1280,800'],
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(page, fn, timeout = 15000, arg) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) { if (await page.evaluate(fn, arg)) return true; await sleep(25); }
  return false;
}
async function stopTest(page, how) {
  await page.evaluate(() => { window.__vb = window.__provadiaVoiceBar; window.__vb.setMuted(false); window.__t = window.__vb.speak('Welcome, citizen. The sovereign city is open tonight, and every single gate along the golden avenue is glowing for you.'); });
  const playing = await waitFor(page, () => { const s = window.__vb.state; return s.speaking && s.audioScheduledAt && performance.now() - s.audioScheduledAt > 350; }, 20000);
  if (!playing) return { ok: false, error: 'audio never started' };
  await waitFor(page, () => window.__vb.outputPeak() > 0.01, 5000);
  const before = await page.evaluate(() => ({ firstAudioMs: window.__vb.state.firstAudioMs, prePeak: window.__vb.outputPeak() }));
  const tSend = Date.now();
  if (how === 'esc') await page.keyboard.press('Escape');
  else {
    const btn = await page.evaluateHandle(() => document.querySelector('.provadia-voice-bar-v80').shadowRoot.querySelector('.mute'));
    await btn.click();
  }
  const cdpRoundTripMs = Date.now() - tSend;
  await waitFor(page, () => window.__vb.state.lastStop && window.__vb.state.lastStop.silentMs != null, 3000);
  const s = await page.evaluate(() => { const st = window.__vb.state; return { lastStop: st.lastStop, speaking: st.speaking, muted: st.muted, keyLag: st.lastKeyEventLagMs, muteLag: st.lastMuteEventLagMs }; });
  const eventLag = how === 'esc' ? s.keyLag : s.muteLag;
  const total = (eventLag || 0) + s.lastStop.silentMs;
  return {
    ok: before.prePeak > 0.01 && s.lastStop.wasSpeaking && !s.speaking && s.lastStop.silentPeak === 0 && total < 50,
    outputPeakBeforeStop: +before.prePeak.toFixed(4),
    reason: s.lastStop.reason, browserTtsFirstAudioMs: +before.firstAudioMs.toFixed(1),
    eventDispatchToHandlerMs: eventLag != null ? +eventLag.toFixed(2) : null,
    handlerSyncStopMs: +s.lastStop.stopMs.toFixed(3), handlerToExactSilenceMs: +s.lastStop.silentMs.toFixed(2),
    eventToSilenceMs: +total.toFixed(2), outputPeakAfterStop: s.lastStop.silentPeak, puppeteerCdpRoundTripMs: cdpRoundTripMs,
    mutedAfter: s.muted,
  };
}

try {
  // ---- online page
  const page = await browser.newPage();
  page.setDefaultTimeout(30000);
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200)); });
  await page.goto(`http://127.0.0.1:${PORT}/voice_v80_demo.html?api=${encodeURIComponent(apiBase)}`, { waitUntil: 'load', timeout: 30000 });
  await waitFor(page, () => window.__provadiaVoiceBar && window.__provadiaVoiceBar.state.online !== null, 8000);
  out.tests.health = await page.evaluate(() => ({ online: window.__provadiaVoiceBar.state.online, fallback: window.__provadiaVoiceBar.state.fallback }));
  if (outPng) await page.screenshot({ path: outPng, clip: { x: 0, y: 0, width: 1280, height: 260 } });
  out.tests.escBargeIn = await stopTest(page, 'esc');
  out.tests.se10MuteButton = await stopTest(page, 'mute');
  await page.evaluate(() => window.__vb.setMuted(false));
  // ---- push-to-talk STT through the fake microphone (Chrome loops the supplied WAV)
  await page.evaluate(() => window.__vb.startRecording());
  await sleep(3200);
  const stt = await page.evaluate(async () => { const r = await window.__vb.stopRecording(true); return r && { text: r.text, timing: r.timing, roundTripMs: r.roundTripMs, blobType: r.blobType, blobBytes: r.blobBytes, audioSeconds: r.audioSeconds }; });
  out.tests.pushToTalkStt = stt;
  // ---- hands-free VAD: fake mic = 0.6 s silence + utterance + 1.2 s silence (looped) → VAD must open, close and transcribe
  await page.evaluate(() => { window.__sttBefore = window.__vb.state.lastStt; window.__vb.setHandsFree(true); });
  const vadOk = await waitFor(page, () => window.__vb.state.lastStt && window.__vb.state.lastStt !== window.__sttBefore && !window.__vb.state.busy, 15000);
  out.tests.handsFreeVad = await page.evaluate((ok) => { const s = window.__vb.state.lastStt; window.__vb.setHandsFree(false); return { ok: ok && !!(s && s.text), text: s && s.text, heldMs: s && Math.round(s.heldMs), audioSeconds: s && s.audioSeconds, whisperMs: s && s.timing && s.timing.whisperMs }; }, vadOk);
  out.tests.consoleErrors = consoleErrors;
  await page.close();

  // ---- unreachable API → speechSynthesis fallback
  const p2 = await browser.newPage();
  await p2.goto(`http://127.0.0.1:${PORT}/voice_v80_demo.html?api=${encodeURIComponent('http://127.0.0.1:9/api/models/voice')}`, { waitUntil: 'load', timeout: 30000 });
  await waitFor(p2, () => window.__provadiaVoiceBar && window.__provadiaVoiceBar.state.online !== null, 8000);
  const fb = await p2.evaluate(async () => {
    const b = window.__provadiaVoiceBar; let usedSynth = false;
    const orig = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = (u) => { usedSynth = true; orig(u); setTimeout(() => u.onend && u.onend(), 300); };
    const r = await Promise.race([b.speak('Fallback check.'), new Promise((res) => setTimeout(() => res({ timeout: true }), 4000))]);
    return { online: b.state.online, fallbackFlag: b.state.fallback, speakResult: r, speechSynthesisSpeakCalled: usedSynth };
  });
  out.tests.fallbackWhenUnreachable = { ...fb, ok: fb.online === false && fb.speechSynthesisSpeakCalled === true };
  await p2.close();
} catch (e) {
  out.error = String(e && e.stack || e).slice(0, 600);
} finally {
  await browser.close();
  srv.close();
}
console.log(JSON.stringify(out, null, 2));
