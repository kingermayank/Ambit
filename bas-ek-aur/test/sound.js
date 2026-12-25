// Measures the sounds, since a test cannot listen. `node test/sound.js` renders every
// noise, every sound that goes on, and the band at three speeds under a busy round, and
// fails if anything asked for is missing, silent, broken or clipped.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const js = f => path.join(__dirname, '../js', f), bad = [], asked = new Set();
  for (const f of ['games.js', 'stage.js', 'screens.js']) { if (!fs.existsSync(js(f))) continue; const t = fs.readFileSync(js(f), 'utf8'); for (const m of t.matchAll(/(?:fx\(s, |Sound\.play\()([^;)]*)/g)) for (const w of m[1].replace(/=== '[a-z0-9]+'/g, '').matchAll(/'([a-z]+)'/g)) asked.add(w[1]); }
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => bad.push(e.message)); await p.addScriptTag({ path: js('sound.js') });
  const have = await p.evaluate(() => Object.keys(Sound.FX)); for (const n of asked) if (!have.includes(n)) bad.push(`${n} is asked for but does not exist`); for (const n of have) if (!asked.has(n)) bad.push(`${n} is never used`);
  const measure = `const rate = 44100, look = d => { const w = 2205; let peak = 0, sum = 0, loud = 0, last = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); peak = Math.max(peak, a); if (a > 0.003) last = i; sum += d[i] * d[i]; if (i >= w) sum -= d[i - w] * d[i - w]; loud = Math.max(loud, sum / w); } return { peak, loud: 10 * Math.log10(loud + 1e-12), len: last / rate, ok: d.every(Number.isFinite) }; };`;
  const fx = await p.evaluate(`(async () => { ${measure} const out = [], give = { tick: { n: 5 }, step: { i: 3 }, call: { calls: [12], i: 0 } };
    for (const n of Object.keys(Sound.FX)) { const c = new OfflineAudioContext(1, rate * 2.5, rate); Sound.boot(c); Sound.one(n, 0.01, give[n]); out.push(Object.assign({ n }, look((await c.startRendering()).getChannelData(0)))); } return out; })()`);
  const going = await p.evaluate(`(async () => { ${measure} const out = [], all = { ring: { id: 'snooze', list: [{ left: 1, off: -9, t: 0 }, { left: 1, off: -9, t: 0 }], b: 1 }, hum: { id: 'charger', q: 1, b: 1 }, sir: { id: 'lecture', q: 0.2, b: 1 }, engine: { id: 'gaddha', x: 180, tx: 200, b: 1 }, crowd: { id: 'bargain', b: 1 }, dread: { id: 'stalk', b: 3, beats: 6 }, fill: { id: 'scan', on: true, got: 0.5, b: 1 } };
    for (const n of Object.keys(Sound.BEDS)) { const c = new OfflineAudioContext(1, rate * 1.5, rate); Sound.boot(c); Sound.bed(all[n]); out.push(Object.assign({ n }, look((await c.startRendering()).getChannelData(0)))); } return out; })()`);
  const mix = await p.evaluate(`(async () => { const out = [];
    for (const speed of [1, 1.6, 2.2]) {
      const c = new OfflineAudioContext(1, 44100 * 12, 44100), bps = 126 / 60 * speed; Object.defineProperty(c, 'state', { value: 'running' }); Sound.boot(c); Sound.hush();
      // An offline clock stands still while strokes are booked, so it is walked along in steps.
      for (let t = 0.05; t < 12; t += 0.05) c.suspend(t).then(() => { Sound.follow(t * bps, bps, 1); if (Math.abs(t % 2 - 0.05) < 0.01) Sound.tune('win', t * bps); if (Math.abs(t % 2 - 1) < 0.01) { Sound.one('boom', c.currentTime); Sound.one('slap', c.currentTime); } c.resume(); });
      const d = (await c.startRendering()).getChannelData(0); let peak = 0, sum = 0; for (const v of d) { peak = Math.max(peak, Math.abs(v)); sum += v * v; } out.push({ speed, peak, rms: 10 * Math.log10(sum / d.length), ok: d.every(Number.isFinite) });
    } return out; })()`);
  await b.close(); console.log('noise     peak  loudest 50 ms  length');
  for (const [set, low] of [[fx, -36], [going, -46]]) for (const f of set) { console.log(f.n.padEnd(9), f.peak.toFixed(2), `${f.loud.toFixed(1)} dB`.padStart(13), `${f.len.toFixed(2)} s`.padStart(8)); if (!f.ok || f.peak > 0.99) bad.push(`${f.n} is broken or clips`); if (f.loud < low) bad.push(`${f.n} is too quiet`); }
  for (const m of mix) { console.log(`band at ×${m.speed}: peak ${m.peak.toFixed(2)}, average ${m.rms.toFixed(1)} dB`); if (!m.ok || m.peak > 0.99) bad.push(`the band is broken or clips at ×${m.speed}`); if (m.rms < -26) bad.push(`the band is too quiet at ×${m.speed}`); }
  console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'all sounds measured, none clips'); if (bad.length) process.exitCode = 1;
})();
