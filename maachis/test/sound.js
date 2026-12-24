// Measures the sounds, since a test cannot listen. `node test/sound.js` renders every
// noise, and the band at three speeds under a busy round, and fails if anything is
// silent, hidden, broken or clipped.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), bad = []; p.on('pageerror', e => bad.push(e.message)); await p.addScriptTag({ path: path.join(__dirname, '../js/sound.js') });
  const fx = await p.evaluate(async () => {
    const out = [], with_ = { horn: { n: 1 }, coin: { sum: 10 }, dot: { path: [1, 2, 3] }, light: { lamps: [{ lit: 1 }, { lit: 1 }] } };
    for (const n of Object.keys(Sound.FX)) {
      const c = new OfflineAudioContext(1, 44100 * 2.5, 44100); Sound.boot(c); Sound.one(n, 0.01, with_[n]); const d = (await c.startRendering()).getChannelData(0), w = 2205; let peak = 0, sum = 0, loud = 0, last = 0;
      for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); peak = Math.max(peak, a); if (a > 0.003) last = i; sum += d[i] * d[i]; if (i >= w) sum -= d[i - w] * d[i - w]; loud = Math.max(loud, sum / w); }
      out.push({ n, peak, loud: 10 * Math.log10(loud + 1e-12), len: last / 44100, ok: d.every(Number.isFinite) });
    }
    return out;
  });
  const mix = await p.evaluate(async () => {
    const out = [];
    for (const speed of [1, 1.6, 2.2]) {
      const c = new OfflineAudioContext(1, 44100 * 12, 44100), bps = 126 / 60 * speed; Object.defineProperty(c, 'state', { value: 'running' }); Sound.boot(c); Sound.hush();
      // An offline clock stands still while strokes are booked, so it is walked along in steps.
      for (let t = 0.05; t < 12; t += 0.05) c.suspend(t).then(() => { Sound.follow(t * bps, bps, 1); if (Math.abs(t % 2 - 0.05) < 0.01) Sound.tune('win', t * bps); if (Math.abs(t % 2 - 1) < 0.01) { Sound.one('horn', c.currentTime, { n: 1 }); Sound.one('bonk', c.currentTime); } c.resume(); });
      const d = (await c.startRendering()).getChannelData(0); let peak = 0, sum = 0; for (const v of d) { peak = Math.max(peak, Math.abs(v)); sum += v * v; } out.push({ speed, peak, rms: 10 * Math.log10(sum / d.length), ok: d.every(Number.isFinite) });
    }
    return out;
  });
  await b.close(); console.log('noise     peak  loudest 50 ms  length');
  for (const f of fx) { console.log(f.n.padEnd(9), f.peak.toFixed(2), `${f.loud.toFixed(1)} dB`.padStart(13), `${f.len.toFixed(2)} s`.padStart(8)); if (!f.ok || f.peak > 0.99) bad.push(`${f.n} is broken or clips`); if (f.loud < -36) bad.push(`${f.n} is too quiet`); }
  for (const m of mix) { console.log(`band at ×${m.speed}: peak ${m.peak.toFixed(2)}, average ${m.rms.toFixed(1)} dB`); if (!m.ok || m.peak > 0.99) bad.push(`the band is broken or clips at ×${m.speed}`); if (m.rms < -26) bad.push(`the band is too quiet at ×${m.speed}`); }
  console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'all sounds measured, none clips'); if (bad.length) process.exitCode = 1;
})();
