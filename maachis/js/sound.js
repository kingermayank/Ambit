// The band. Everything is synthesised: a tabla that keeps time with the match, a
// plucked string in the Bhupali scale (Sa Re Ga Pa Dha), and one noise per joke.
// There are no audio files. boot(ctx) also takes an offline context, for the tests.
(function (root) {
  'use strict';
  let ac = null, out, mus, sfx, white, strings = [], beds = {}, on = true;
  const SA = 293.66, SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; // D, then semitones above it
  const hz = deg => SA * Math.pow(2, (SCALE[((deg % 5) + 5) % 5] + 12 * Math.floor(deg / 5)) / 12);

  // ---- Parts ------------------------------------------------------------------
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  function env(t, v, a, d, to) { const g = gain(0, to); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); return g; }
  // o: type, a (attack), to (bus), bend [[seconds after t, hz], ...]
  function tone(t, f, d, v, o = {}) {
    const a = o.a || 0.002, w = ac.createOscillator(); w.type = o.type || 'sine'; w.frequency.setValueAtTime(f, t);
    for (const [dt, to] of o.bend || []) w.frequency.exponentialRampToValueAtTime(to, t + dt);
    w.connect(env(t, v, a, d, o.to || sfx)); w.start(t); w.stop(t + a + d + 0.02);
  }
  function hiss(t, d, v, type, f, q = 0.8, o = {}) {
    const a = o.a || 0.002, s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = white; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t);
    for (const [dt, to] of o.bend || []) b.frequency.exponentialRampToValueAtTime(to, t + dt);
    s.connect(b); b.connect(env(t, v, a, d, o.to || sfx)); s.start(t, Math.random()); s.stop(t + a + d + 0.02);
  }
  // Karplus–Strong: a burst of noise going round a short loop sounds like a plucked wire.
  function wind(f, len) {
    const sr = ac.sampleRate, n = Math.round(sr / f), N = Math.floor(sr * len), buf = ac.createBuffer(1, N, sr), d = buf.getChannelData(0), w = new Float32Array(n); let top = 0;
    for (let i = 0; i < n; i++) w[i] = (Math.random() * 2 - 1) * 0.6 + (i ? w[i - 1] * 0.4 : 0);
    for (let i = 0, p = 0; i < N; i++) { const q = p + 1 === n ? 0 : p + 1, v = w[p]; d[i] = v; w[p] = (v + w[q]) * 0.4985; p = q; top = Math.max(top, Math.abs(v)); }
    for (let i = 0; i < N; i++) d[i] *= 0.9 / top * Math.min(1, (N - i) / (sr * 0.05));
    return buf;
  }
  function pluck(t, deg, v, to = mus, rate = 1) {
    const s = ac.createBufferSource(), k = Math.max(0, Math.min(strings.length - 1, deg + 5)); s.buffer = strings[k]; s.playbackRate.value = rate; s.connect(gain(v, to)); s.start(t);
    return s;
  }

  // ---- Tabla --------------------------------------------------------------------
  const na = (t, v, to = mus) => { [[2, 0.5, 0.15], [3, 0.36, 0.12], [4, 0.22, 0.08], [5, 0.12, 0.06]].forEach(([k, a, d]) => tone(t, 189 * k, d, a * v, { to })); hiss(t, 0.012, 0.5 * v, 'highpass', 3200, 0.7, { to }); };
  const tin = (t, v, to = mus) => { tone(t, 378, 0.26, 0.5 * v, { to }); tone(t, 567, 0.1, 0.16 * v, { to }); hiss(t, 0.01, 0.25 * v, 'highpass', 2600, 0.7, { to }); };
  const ge = (t, v, to = mus) => { tone(t, 74, 0.3, 1.1 * v, { to, bend: [[0.07, 122], [0.3, 92]] }); hiss(t, 0.02, 0.2 * v, 'lowpass', 500, 0.7, { to }); };
  const ka = (t, v, to = mus) => { hiss(t, 0.035, 0.7 * v, 'bandpass', 760, 1.1, { to }); tone(t, 150, 0.04, 0.4 * v, { to }); };
  const BOL = { dha: (t, v) => { na(t, v); ge(t, v); }, dhi: (t, v) => { tin(t, v); ge(t, v * 0.9); }, ge, na, ti: (t, v) => tin(t, v * 0.7), ka };
  const KEHERWA = ['dha', 'ge', 'na', 'ti', 'na', 'ka', 'dhi', 'na'], FILL = ['dha', 'dha', 'ti', 'na', 'dha', 'dha', 'dhi', 'na'];

  // ---- Keeping time ---------------------------------------------------------------
  // The page tells us the beat it is on. Strokes are booked a little ahead on the audio clock.
  let anchor = null, step = null, queue = [];
  const ready = () => ac && on && ac.state === 'running';
  const when = b => anchor.t + (b - anchor.b) / anchor.bps;
  function follow(beat, bps, loud = 1) {
    if (!ready()) { anchor = null; return; }
    const now = ac.currentTime;
    if (!anchor || anchor.bps !== bps || Math.abs(when(beat) - now) > 0.045) { anchor = { b: beat, t: now, bps }; const s = Math.ceil(beat * 2 - 0.02); if (step === null || step < s || step > s + 3) step = s; }
    while (when(step / 2) < now + 0.13) { stroke(step, Math.max(now, when(step / 2)), bps, loud); step++; }
    queue = queue.filter(q => { if (when(q.b) > now + 0.13) return true; if (when(q.b) > now - 0.2) q.fn(Math.max(now, when(q.b))); return false; });
  }
  function stroke(i, t, bps, loud) {
    if (bps > 3.2) { if (i % 2) return; i /= 2; } // past about 190 bpm the hands go to half time
    const bar = Math.floor(i / 8), k = i % 8; BOL[(bar % 4 === 3 ? FILL : KEHERWA)[k]](t, (k === 0 ? 0.62 : k % 2 ? 0.34 : 0.46) * loud);
    if (k === 0) pluck(t, bar % 2 ? -2 : -5, 0.34 * loud);
  }
  // Short phrases: [beats from now, step of the scale, loudness]
  const TUNES = {
    in: [[[0, 2], [0.5, 3], [1, 4], [1.5, 5]], [[0, 5], [0.5, 4], [1, 5], [1.5, 7]], [[0, 0], [0.5, 2], [0.75, 3], [1, 4], [1.5, 3]], [[0, 7], [0.5, 5], [1, 4], [1.25, 3], [1.5, 5]]],
    win: [[[0, 5], [0.25, 7], [0.5, 8], [1, 10]], [[0, 4], [0.25, 5], [0.5, 7], [0.75, 8], [1, 7]], [[0, 7], [0.25, 8], [0.5, 10], [0.75, 8], [1, 10]]],
    lose: [[[0, 3], [0.5, 2], [1, 0], [1.75, -5]]],
    fast: [[[0, 0], [0.25, 1], [0.5, 2], [0.75, 3], [1, 4], [1.25, 5], [1.5, 6], [1.75, 7], [2, 10]]],
  };
  let turn = 0;
  function tune(name, beat) { const set = TUNES[name], p = set[turn++ % set.length]; for (const [b, deg] of p) queue.push({ b: beat + b, fn: t => { pluck(t, deg, 0.5); if (name === 'win') pluck(t, deg - 5, 0.22); } }); if (name === 'fast') for (let i = 0; i < 8; i++) queue.push({ b: beat + i * 0.25, fn: t => (i % 2 ? na(t, 0.35) : ge(t, 0.5)) }); }
  function hush() { anchor = null; step = null; queue = []; bed(null); }

  // ---- Noises -----------------------------------------------------------------------
  const wood = (t, f, v) => { tone(t, f, 0.07, v, { type: 'triangle', bend: [[0.05, f * 0.55]] }); hiss(t, 0.012, v * 0.6, 'bandpass', f * 3, 1); };
  const steel = (t, f, v, d = 0.12) => { for (const [k, a] of [[1, 1], [2.76, 0.6], [5.4, 0.35]]) tone(t, f * k, d / Math.sqrt(k), v * a); };
  const FX = {
    seeti(t) { tone(t, 2050, 0.5, 0.11, { a: 0.05, type: 'triangle', bend: [[0.12, 2480], [0.5, 2300]] }); tone(t, 2120, 0.45, 0.06, { a: 0.06, bend: [[0.12, 2540], [0.5, 2360]] }); hiss(t, 0.6, 0.34, 'bandpass', 4200, 1.4, { a: 0.03 }); },
    click(t) { wood(t, 1500, 0.3); wood(t + 0.05, 900, 0.22); },
    zap(t) { for (let i = 0; i < 5; i++) hiss(t + i * 0.022 + Math.random() * 0.01, 0.018, 0.5, 'highpass', 2600, 0.7); tone(t, 110, 0.1, 0.24, { type: 'sawtooth' }); },
    whoosh(t) { hiss(t, 0.13, 0.3, 'bandpass', 600, 1.2, { a: 0.06, bend: [[0.09, 2000], [0.2, 700]] }); },
    strike(t) { hiss(t, 0.12, 0.26, 'highpass', 3000, 0.7, { a: 0.09 }); hiss(t + 0.13, 0.3, 0.42, 'lowpass', 900, 0.7, { a: 0.03, bend: [[0.3, 260]] }); },
    wicket(t) { wood(t, 980, 0.5); wood(t + 0.05, 760, 0.42); wood(t + 0.12, 1180, 0.3); wood(t + 0.21, 640, 0.2); },
    bat(t) { wood(t, 620, 0.75); tone(t, 210, 0.09, 0.5, { bend: [[0.08, 120]] }); },
    slap(t) { hiss(t, 0.05, 0.6, 'bandpass', 1300, 0.8); tone(t, 190, 0.07, 0.4, { bend: [[0.06, 95]] }); },
    bonk(t) { FX.slap(t); tone(t, 460, 0.2, 0.42, { bend: [[0.18, 150]] }); },
    horn(t, s) { const f = s && s.n % 2 ? 392 : 330, b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 1250; b.Q.value = 1.1; b.connect(sfx); for (const k of [1, 1.006, 2.01]) tone(t, f * 0.9 * k, 0.17, 0.34 / k, { type: 'sawtooth', a: 0.015, to: b, bend: [[0.04, f * k], [0.17, f * 0.93 * k]] }); },
    crunch(t) { for (let i = 0; i < 6; i++) hiss(t + i * 0.024 + Math.random() * 0.012, 0.016, 0.5, 'bandpass', 1800 + Math.random() * 3000, 1.6); tone(t, 170, 0.05, 0.25); },
    spill(t) { hiss(t, 0.4, 0.4, 'lowpass', 1500, 0.8, { a: 0.02, bend: [[0.4, 320]] }); for (let i = 0; i < 4; i++) tone(t + 0.05 + i * 0.07, 380 + i * 90, 0.05, 0.16, { bend: [[0.05, 760 + i * 90]] }); },
    sizzle(t) { hiss(t, 0.8, 0.26, 'highpass', 4200, 0.7, { a: 0.02 }); },
    coin(t, s) { const f = 2350 * (1 + ((s && s.sum) || 0) * 0.008); steel(t, f, 0.13, 0.3); steel(t + 0.05, f * 1.26, 0.1, 0.26); },
    snip(t) { hiss(t, 0.02, 0.6, 'highpass', 4200, 0.7); hiss(t + 0.04, 0.02, 0.5, 'highpass', 5200, 0.7); FX.whoosh(t + 0.05); },
    dot(t, s) { pluck(t, (s && s.path ? s.path.length : 1) - 1, 0.6, sfx); },
    puff(t) { hiss(t, 0.36, 0.42, 'lowpass', 1000, 0.7, { a: 0.09, bend: [[0.4, 300]] }); },
    light(t, s) { hiss(t, 0.14, 0.24, 'lowpass', 1400, 0.7, { a: 0.02 }); pluck(t, (s && s.lamps ? s.lamps.filter(k => k.lit).length : 1) + 1, 0.55, sfx); },
    dholL(t) { ge(t, 0.8, sfx); ka(t, 0.4, sfx); },
    dholR(t) { na(t, 0.8, sfx); hiss(t, 0.04, 0.4, 'bandpass', 2000, 1); },
    thud(t) { tone(t, 98, 0.18, 0.7, { bend: [[0.16, 52]] }); },
    twang(t) { const s = pluck(t, -3, 0.7, sfx); s.playbackRate.setValueAtTime(1.5, t); s.playbackRate.exponentialRampToValueAtTime(0.7, t + 0.25); FX.whoosh(t + 0.02); },
    katak(t) { steel(t, 1250, 0.24, 0.07); hiss(t, 0.01, 0.5, 'highpass', 3000, 0.7); steel(t + 0.07, 1500, 0.24, 0.08); hiss(t + 0.07, 0.01, 0.5, 'highpass', 3000, 0.7); },
    clatter(t) { for (let i = 0; i < 8; i++) steel(t + i * 0.075 + Math.random() * 0.03, 480 + Math.random() * 900, 0.24 * (1 - i * 0.1), 0.16); FX.thud(t); },
    phut(t) { for (const d of [0, 0.08]) { hiss(t + d, 0.05, 0.7, 'lowpass', 520, 0.9); tone(t + d, 82, 0.06, 0.5); } },
    engine(t) { for (let i = 0, u = 0; i < 26; i++, u += 0.075 - 0.047 * Math.min(1, i / 14)) { hiss(t + u, 0.026, 0.46, 'lowpass', 620, 0.9); tone(t + u, 88, 0.026, 0.4); } },
    // the page itself
    tap(t) { wood(t, 1100, 0.25); },
    tick(t) { steel(t, 1960, 0.07, 0.09); },
    burn(t) { hiss(t, 0.7, 0.24, 'lowpass', 1100, 0.7, { a: 0.12 }); for (let i = 0; i < 9; i++) hiss(t + 0.08 + Math.random() * 0.6, 0.012, 0.4, 'highpass', 2200, 0.7); },
    stamp(t) { FX.thud(t); wood(t, 420, 0.4); },
    prize(t) { [0, 2, 4, 5, 7, 9, 10].forEach((d, i) => pluck(t + i * 0.07, d, 0.5, sfx)); steel(t + 0.5, 1175, 0.1, 0.7); },
    // A tihai: the same phrase three times, landing on the last beat. It is how a tabla player says "the end".
    over(t) { for (let k = 0; k < 3; k++) { const u = t + k * 0.54; BOL.dha(u, 0.6); BOL.ti(u + 0.12, 0.6); BOL.na(u + 0.24, 0.6); BOL.dha(u + 0.36, 0.75); pluck(u + 0.36, [4, 2, 0][k], 0.6); } pluck(t + 1.44, -5, 0.6); },
  };
  // Levels found by measuring each noise (test/sound.js), so none jumps out and none is lost.
  const LEVEL = { whoosh: 2.2, click: 1.7, slap: 1.7, crunch: 2, tap: 2.4, tick: 2.4, spill: 1.4, puff: 1.5, bat: 1.4, horn: 1.4, coin: 1.4, snip: 1.3, bonk: 1.2, dholL: 0.8, prize: 0.6, over: 0.7, clatter: 0.85 };
  function one(name, t, s) { const bus = sfx; sfx = gain(LEVEL[name] || 1, bus); FX[name](t, s); sfx = bus; }
  function play(name, s) { if (ready() && FX[name]) one(name, ac.currentTime + 0.003, s); }

  // ---- Sounds that go on: tea pouring, mosquitoes, TV snow, hot ghee, steam -------------
  function loop(name) {
    if (beds[name]) return beds[name];
    const g = gain(0, sfx), b = ac.createBiquadFilter(); let f = b.frequency;
    if (name === 'whine') { b.type = 'bandpass'; b.Q.value = 0.8; b.frequency.value = 1500; const w = ac.createOscillator(), w2 = ac.createOscillator(); w.type = w2.type = 'sawtooth'; w2.detune.value = 22; w.connect(b); w2.connect(b); w.start(); w2.start(); w.frequency.value = w2.frequency.value = 620; f = { setTargetAtTime: (v, t, k) => { w.frequency.setTargetAtTime(v, t, k); w2.frequency.setTargetAtTime(v, t, k); } }; }
    else { const s = ac.createBufferSource(); s.buffer = white; s.loop = true; s.start(); s.connect(b); b.type = name === 'pour' ? 'bandpass' : 'highpass'; b.Q.value = name === 'pour' ? 2.2 : 0.6; }
    b.connect(g); return (beds[name] = { g, f });
  }
  function bed(s) {
    if (!ac) return; const want = {};
    if (s && !s.end && on) {
      if (s.id === 'chai' && s.pouring) want.pour = [0.5, 480 + 1700 * s.fill]; // a filling glass really does rise in pitch
      if (s.id === 'macchar') { const n = s.bugs.filter(g => !g.hit).length; if (n) want.whine = [0.03 + 0.014 * n, 640 + 70 * Math.sin(s.b * 3.1)]; }
      if (s.id === 'antenna') want.snow = [0.12 * (1 - s.q), 1800];
      if (s.id === 'jalebi') want.fry = [s.a === null ? 0.05 : 0.12, 4200];
      if (s.id === 'seeti' && s.t[s.blown]) { const p = Math.max(0, (s.b - (s.blown ? s.t[s.blown - 1] : 0)) / (s.t[s.blown] - (s.blown ? s.t[s.blown - 1] : 0))); want.steam = [0.09 * p * p, 5200]; }
    }
    for (const k of new Set([...Object.keys(want), ...Object.keys(beds)])) { const b = want[k] ? loop(k) : beds[k], t = ac.currentTime; b.g.gain.setTargetAtTime(want[k] ? want[k][0] : 0, t, 0.03); if (want[k]) b.f.setTargetAtTime(want[k][1], t, 0.05); }
  }

  // Call this from a tap. Phones also stop the sound for calls and other apps, so every tap wakes it again.
  function boot(ctx) {
    if (!ctx && ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return ac; }
    try {
      ac = ctx || new (root.AudioContext || root.webkitAudioContext)();
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.14; lim.connect(ac.destination);
      out = gain(0.95, lim); mus = gain(0.62, out); sfx = gain(1, out); beds = {};
      white = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = white.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      strings = []; for (let k = -5; k <= 11; k++) strings.push(wind(hz(k), k < 0 ? 1.2 : 0.8));
      if (!ctx && ac.state !== 'running') ac.resume().catch(() => {});
    } catch (e) { ac = null; }
    return ac;
  }
  function enable(v) { on = v; if (!v) hush(); }

  root.Sound = { boot, play, one, follow, tune, bed, hush, enable, FX, hz, get ctx() { return ac; }, get on() { return on; } };
})(self);
