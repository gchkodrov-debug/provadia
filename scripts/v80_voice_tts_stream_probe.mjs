// Streaming TTS client probe: measures real time-to-first-audio-byte (PCM after WAV header) over HTTP.
// Usage: node tts_stream_probe.mjs <baseUrl> <voiceId> "<text>"
const [base = 'http://127.0.0.1:4570/api/models/voice', voiceId = 'model2', text = 'Welcome, citizen. The sovereign city is open tonight, and every gate is glowing gold.'] = process.argv.slice(2);
const t0 = performance.now();
const r = await fetch(`${base}/tts`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://provadiacoin.com' }, body: JSON.stringify({ text, voiceId, stream: true }) });
const tHead = performance.now() - t0;
const reader = r.body.getReader();
let got = 0, tFirst = null;
const crypto = await import('node:crypto');
const h = crypto.createHash('sha256');
const chunkTimes = [];
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  h.update(value);
  got += value.length;
  if (tFirst == null && got > 44) tFirst = performance.now() - t0;
  chunkTimes.push(+(performance.now() - t0).toFixed(0));
}
const total = performance.now() - t0;
console.log(JSON.stringify({ voiceId, status: r.status, cors: r.headers.get('access-control-allow-origin'), headersMs: +tHead.toFixed(1), ttfaMs: +tFirst.toFixed(1), totalMs: +total.toFixed(1), bytes: got, audioSeconds: +((got - 44) / 48000).toFixed(3), streamSha256: h.digest('hex'), chunkArrivalMs: chunkTimes.slice(0, 12) }));
