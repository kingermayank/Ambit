// The band and the noises. Everything is synthesised, so there are no audio files: a dance
// beat with a dhol in it that keeps time with the reels, a plucked tumbi hook, and one noise
// per joke. boot(ctx) also takes an offline context, for the tests.
(function (root) {
  'use strict';
  let ac = null, out, mus, sfx, twang, white, strings = [], beds = {}, on = true;
  const SA = 293.66, SCALE = [0, 3, 5, 7, 10]; // D, and the five notes of raga Dhani above it
  const hz = deg => SA * Math.pow(2, (SCALE[((deg % 5) + 5) % 5] + 12 * Math.floor(deg / 5)) / 12), rnd = (a, b) => a + (b - a) * Math.random();

  // ---- Parts ------------------------------------------------------------------
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  const filt = (type, f, q, to) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  function env(t, v, a, d, to) { const g = gain(0, to); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); return g; }
  // o: type, a (attack), to (bus), bend [[seconds after t, hz], ...]
  function tone(t, f, d, v, o = {}) {
    const a = o.a || 0.002, w = ac.createOscillator(); w.type = o.type || 'sine'; w.frequency.setValueAtTime(f, t);
    for (const [dt, to] of o.bend || []) w.frequency.exponentialRampToValueAtTime(to, t + dt);
    w.connect(env(t, v, a, d, o.to || sfx)); w.start(t); w.stop(t + a + d + 0.02);
  }
  function hiss(t, d, v, type, f, q = 0.8, o = {}) {
    const a = o.a || 0.002, s = ac.createBufferSource(), b = filt(type, f, q, env(t, v, a, d, o.to || sfx)); s.buffer = white; s.loop = true; b.frequency.setValueAtTime(f, t);
    for (const [dt, to] of o.bend || []) b.frequency.exponentialRampToValueAtTime(to, t + dt);
    s.connect(b); s.start(t, Math.random()); s.stop(t + a + d + 0.02);
  }
  // Karplus–Strong: a burst of noise going round a short loop sounds like a plucked wire.
  function wind(f, len) {
    const sr = ac.sampleRate, n = Math.round(sr / f), N = Math.floor(sr * len), buf = ac.createBuffer(1, N, sr), d = buf.getChannelData(0), w = new Float32Array(n); let top = 0;
    for (let i = 0; i < n; i++) w[i] = Math.random() * 2 - 1;
    for (let i = 0, p = 0; i < N; i++) { const q = p + 1 === n ? 0 : p + 1, v = w[p]; d[i] = v; w[p] = (v * 0.6 + w[q] * 0.4) * 0.996; p = q; top = Math.max(top, Math.abs(v)); }
    for (let i = 0; i < N; i++) d[i] *= 0.9 / top * Math.min(1, (N - i) / (sr * 0.05));
    return buf;
  }
  function pluck(t, deg, v, to = twang) { const s = ac.createBufferSource(); s.buffer = strings[Math.max(0, Math.min(strings.length - 1, deg + 5))]; s.connect(gain(v, to)); s.start(t); return s; }
  // A mumbling voice: a buzz through two formants. says: [start, length, formant 1, formant 2, pitch]
  function mumble(t, f, says, v) {
    for (const [dt, d, a, b, r = 1, r2 = r * 0.92] of says) {
      const w = ac.createOscillator(), e = env(t + dt, v, 0.018, d, sfx); w.type = 'sawtooth'; w.frequency.setValueAtTime(f * r, t + dt); w.frequency.exponentialRampToValueAtTime(f * r2, t + dt + d);
      w.connect(filt('bandpass', a, 5, gain(1, e))); w.connect(filt('bandpass', b, 9, gain(0.6, e))); w.connect(filt('lowpass', 260, 0.7, gain(0.35, e))); w.start(t + dt); w.stop(t + dt + d + 0.05);
    }
  }

  // ---- The kit --------------------------------------------------------------------
  const kick = (t, v, to = mus) => { tone(t, 165, 0.2, v, { to, bend: [[0.045, 66], [0.2, 46]] }); tone(t, 330, 0.03, v * 0.35, { to, bend: [[0.03, 150]] }); hiss(t, 0.006, v * 0.3, 'highpass', 2000, 0.7, { to }); };
  const clap = (t, v, to = mus) => { for (const d of [0, 0.011, 0.021]) hiss(t + d, 0.012, v, 'bandpass', 1500, 0.9, { to }); hiss(t + 0.03, 0.1, v * 0.8, 'bandpass', 1750, 0.8, { to }); };
  const hat = (t, v, d = 0.028, to = mus) => hiss(t, d, v, 'highpass', 7200, 0.7, { to });
  const dha = (t, v, to = mus) => { tone(t, 94, 0.2, v, { to, bend: [[0.04, 136], [0.2, 86]] }); tone(t, 190, 0.09, v * 0.4, { to, bend: [[0.08, 150]] }); hiss(t, 0.018, v * 0.3, 'lowpass', 900, 0.7, { to }); };
  const tak = (t, v, to = mus) => { tone(t, 450, 0.05, v * 0.6, { to, bend: [[0.05, 330]] }); hiss(t, 0.022, v * 0.8, 'bandpass', 2700, 1.2, { to }); };
  // The low note, with enough of its overtones left in for a phone's tiny speaker.
  const deep = (t, deg, d, v, to = mus) => { const f = hz(deg - 10); tone(t, f, d, v, { to }); tone(t, f * 2, d * 0.8, v * 0.5, { to, type: 'triangle' }); tone(t, f * 3, d * 0.5, v * 0.2, { to }); };
  const HOOK = [
    [[0, 5], [3, 5], [4, 4], [6, 5], [8, 6], [10, 5], [12, 4], [14, 3]], [[0, 3], [3, 3], [4, 2], [6, 3], [8, 4], [11, 3], [12, 2], [14, 1]],
    [[0, 5], [3, 5], [4, 4], [6, 5], [8, 7], [10, 6], [12, 5], [14, 4]], [[0, 3], [2, 4], [4, 3], [6, 2], [8, 1], [10, 2], [12, 0]],
  ].map(bar => new Map(bar)), ROOT = [0, 0, -2, -1];

  // ---- Keeping time ---------------------------------------------------------------
  // The page tells us the beat it is on. Strokes are booked a little ahead on the audio clock.
  let anchor = null, step = null, queue = [];
  const ready = () => ac && on && ac.state === 'running';
  const when = b => anchor.t + (b - anchor.b) / anchor.bps;
  function follow(beat, bps, loud = 1) {
    if (!ready()) { anchor = null; return; }
    const now = ac.currentTime;
    if (!anchor || anchor.bps !== bps || Math.abs(when(beat) - now) > 0.045) { anchor = { b: beat, t: now, bps }; const s = Math.ceil(beat * 4 - 0.04); if (step === null || step < s || step > s + 6) step = s; }
    while (when(step / 4) < now + 0.13) { stroke(step, Math.max(now, when(step / 4)), bps, loud); step++; }
    queue = queue.filter(q => { if (when(q.b) > now + 0.13) return true; if (when(q.b) > now - 0.2) q.fn(Math.max(now, when(q.b))); return false; });
  }
  // Four quarter-beats to a beat: kick on every beat, claps in between, the odd ones a hair late so it swings.
  function stroke(i, t, bps, loud) {
    if (bps > 3.2) { if (i % 2) return; i /= 2; } // past about 190 bpm the band goes to half time
    const bar = Math.floor(i / 16), k = i % 16, turn = bar % 4; if (k % 2) t += 0.03 / bps;
    if (k % 4 === 0) kick(t, 0.85 * loud); if (k === 3 || k === 6 || k === 11 || k === 14) { clap(t, 0.36 * loud); if (k % 8 === 3) dha(t, 0.4 * loud); else tak(t, 0.32 * loud); }
    if (turn === 3 && k > 11) tak(t, 0.4 * loud); hat(t, (k % 4 === 2 ? 0.2 : 0.09) * loud, k % 4 === 2 ? 0.08 : 0.025);
    if (k === 0 || k === 3 || k === 8 || k === 11) deep(t, ROOT[turn], k % 8 ? 0.16 : 0.28, 0.5 * loud);
    const n = HOOK[turn].get(k); if (n !== undefined) pluck(t, n, (loud < 1 ? 0.2 : 0.3) * loud);
  }
  // Short phrases: [beats from now, step of the scale]
  const TUNES = {
    in: [[[0, 2], [0.5, 3], [0.75, 4], [1, 5]], [[0, 5], [0.5, 4], [0.75, 5], [1, 7]], [[0, 0], [0.25, 2], [0.5, 3], [1, 5]], [[0, 7], [0.5, 5], [0.75, 4], [1, 5]]],
    win: [[[0, 5], [0.25, 7], [0.5, 8], [1, 10]], [[0, 5], [0.25, 6], [0.5, 7], [0.75, 8], [1, 10]], [[0, 7], [0.25, 8], [0.5, 10], [0.75, 8], [1, 10]]],
    lose: [[[0.5, 3], [1, 2], [1.5, 1], [2.25, -5]]],
    fast: [[[0, 0], [0.25, 1], [0.5, 2], [0.75, 3], [1, 4], [1.25, 5], [1.5, 6], [1.75, 7], [2, 8], [2.5, 10]]],
  };
  let turn = 0;
  function tune(name, beat) { const set = TUNES[name], p = set[turn++ % set.length]; for (const [b, deg] of p) queue.push({ b: beat + b, fn: t => { pluck(t, deg, 0.46); if (name === 'win') pluck(t, deg - 5, 0.24); } }); if (name === 'fast') for (let i = 0; i < 12; i++) queue.push({ b: beat + i * 0.25, fn: t => (i % 3 ? tak(t, 0.3 + i * 0.02) : dha(t, 0.5)) }); }
  function hush() { anchor = null; step = null; queue = []; bed(null); }

  // ---- Noises -----------------------------------------------------------------------
  const steel = (t, f, v, d = 0.12) => { for (const [k, a] of [[1, 1], [2.76, 0.6], [5.4, 0.35]]) tone(t, f * k, d / Math.sqrt(k), v * a); };
  const bell = (t, f, v, d = 0.35) => { tone(t, f, d, v); tone(t, f * 2, d * 0.6, v * 0.35); tone(t, f * 3.01, d * 0.3, v * 0.15); };
  const beep = (t, f, d, v) => { tone(t, f, d, v, { a: 0.004, type: 'triangle' }); };
  const crackle = (t, n, len, v, lo = 1600, hi = 5200) => { for (let i = 0; i < n; i++) hiss(t + rnd(0, len), rnd(0.008, 0.03), v * rnd(0.5, 1), 'bandpass', rnd(lo, hi), 1.4); };
  const FX = {
    // Ghar
    rustle(t) { crackle(t, 9, 0.2, 0.5); hiss(t, 0.18, 0.12, 'highpass', 3000, 0.7, { a: 0.05 }); },
    gasp(t) { hiss(t, 0.16, 0.3, 'bandpass', 900, 1.4, { a: 0.09, bend: [[0.2, 2100]] }); for (const [d, f] of [[0.16, 0], [0.31, 1], [0.46, -2]]) { deep(t + d, f + 5, 0.16, 0.5, sfx); clap(t + d, 0.2, sfx); } },
    swipe(t) { hiss(t, 0.07, 0.3, 'bandpass', 900, 1.3, { a: 0.02, bend: [[0.08, 2600]] }); },
    snooze(t) { steel(t, 1500, 0.16, 0.06); beep(t + 0.03, 980, 0.05, 0.22); beep(t + 0.09, 660, 0.09, 0.22); },
    bark(t) { for (const d of [0, 0.17]) mumble(t + d, 320, [[0, 0.08, 780, 1500, 1.35, 0.8]], 1.1); },
    oops(t) { mumble(t, 250, [[0, 0.1, 640, 1100, 1.15], [0.15, 0.24, 460, 820, 0.86, 0.72]], 0.9); },
    bless(t) { [5, 7, 10].forEach((d, i) => bell(t + i * 0.055, hz(d), 0.2, 0.4)); steel(t, 2800, 0.05, 0.25); },
    crumple(t) { crackle(t, 12, 0.13, 0.6); tone(t + 0.13, 300, 0.05, 0.3, { bend: [[0.05, 130]] }); },
    // Phone
    buzz(t) { for (const d of [0, 0.12]) { tone(t + d, 146, 0.07, 0.24, { type: 'square', a: 0.004 }); tone(t + d, 155, 0.07, 0.2, { type: 'sawtooth', a: 0.004 }); } },
    key(t) { tone(t, 1250, 0.035, 0.28); hiss(t, 0.006, 0.3, 'highpass', 3000, 0.7); },
    plug(t) { bell(t, 784, 0.24, 0.16); bell(t + 0.09, 1175, 0.28, 0.4); },
    ping(t) { tone(t, 700, 0.05, 0.2, { bend: [[0.04, 1050]] }); bell(t + 0.05, 1400, 0.18, 0.22); },
    like(t) { tone(t, 420, 0.09, 0.45, { bend: [[0.08, 980]] }); tone(t + 0.1, 620, 0.12, 0.4, { bend: [[0.1, 1300]] }); },
    // College
    call(t, s) { const n = s && s.calls ? s.calls[s.i] || 7 : 7, r = 1 + (n % 5) * 0.045; mumble(t, 128, [[0, 0.11, 430 + (n * 37) % 240, 1500 + (n * 91) % 600, r], [0.14, 0.13, 380 + (n * 53) % 320, 1200 + (n * 67) % 900, r * 0.94, r * 0.76]], 1); },
    present(t) { mumble(t, 236, [[0, 0.06, 520, 1800, 1.05], [0.075, 0.1, 440, 1950, 1.2], [0.22, 0.17, 600, 1250, 1.1, 0.9]], 1); },
    pop(t) { tone(t, 460, 0.05, 0.5, { bend: [[0.045, 1300]] }); hiss(t, 0.008, 0.3, 'highpass', 2500, 0.7); },
    whoosh(t) { hiss(t, 0.13, 0.3, 'bandpass', 600, 1.2, { a: 0.06, bend: [[0.09, 2000], [0.2, 700]] }); },
    send(t) { hiss(t, 0.16, 0.26, 'bandpass', 700, 1.4, { a: 0.05, bend: [[0.2, 3600]] }); bell(t + 0.14, 1047, 0.2, 0.2); bell(t + 0.22, 1568, 0.2, 0.35); },
    snore(t) { for (let i = 0; i < 14; i++) hiss(t + i * 0.026, 0.02, 0.5 * (0.4 + i / 14), 'bandpass', 420 + i * 16, 1.6); mumble(t, 74, [[0, 0.36, 330, 900, 1, 1.25]], 0.8); tone(t + 0.46, 900, 0.22, 0.09, { bend: [[0.2, 520]] }); },
    blink(t) { tone(t, 560, 0.05, 0.34, { bend: [[0.05, 940]] }); },
    shutter(t) { for (const d of [0, 0.07]) { hiss(t + d, 0.014, 0.8, 'bandpass', 3400, 1); steel(t + d, 1700, 0.12, 0.03); } hiss(t + 0.02, 0.05, 0.2, 'highpass', 4000, 0.7); },
    // Hostel
    thud(t) { tone(t, 120, 0.18, 0.7, { bend: [[0.16, 55]] }); hiss(t, 0.06, 0.4, 'lowpass', 700, 0.8); },
    flop(t) { hiss(t, 0.09, 0.8, 'lowpass', 620, 0.9); tone(t, 170, 0.07, 0.4, { bend: [[0.07, 95]] }); },
    slurp(t) { for (let i = 0; i < 10; i++) hiss(t + i * 0.034, 0.028, 0.34, 'bandpass', 900 + i * 210, 3.4); tone(t + 0.36, 700, 0.05, 0.3, { bend: [[0.05, 1500]] }); },
    slap(t) { hiss(t, 0.045, 0.7, 'bandpass', 1500, 0.8); tone(t, 210, 0.06, 0.4, { bend: [[0.06, 105]] }); },
    nope(t) { beep(t, 370, 0.07, 0.34); beep(t + 0.09, 277, 0.11, 0.34); },
    yep(t) { beep(t, 587, 0.06, 0.3); beep(t + 0.07, 880, 0.12, 0.3); },
    step(t, s) { clap(t, 0.5, sfx); dha(t, 0.5, sfx); pluck(t, 3 + ((s && s.i) || 1), 0.55, sfx); },
    // Bahar
    moo(t) { mumble(t, 168, [[0, 0.62, 340, 760, 0.86, 0.62], [0.05, 0.5, 560, 900, 0.86, 0.64]], 0.9); },
    crash(t) { for (let i = 0; i < 7; i++) steel(t + i * 0.06 + rnd(0, 0.03), rnd(480, 1300), 0.24 * (1 - i * 0.1), 0.14); FX.thud(t); hiss(t, 0.2, 0.4, 'lowpass', 1600, 0.7); },
    tick(t, s) { const n = Math.min(14, (s && s.n) || 1); tone(t, 520 + n * 46, 0.05, 0.34, { type: 'triangle' }); hiss(t, 0.008, 0.4, 'bandpass', 2600, 1); },
    coin(t) { hiss(t, 0.02, 0.5, 'highpass', 4200, 0.7); steel(t + 0.02, 2100, 0.12, 0.2); steel(t + 0.09, 2640, 0.14, 0.42); },
    slam(t) { for (let i = 0; i < 8; i++) { hiss(t + i * 0.032, 0.02, 0.5, 'bandpass', 1500 - i * 60, 1.2); steel(t + i * 0.032, 620 + (i % 2) * 90, 0.09, 0.04); } tone(t + 0.27, 130, 0.2, 0.8, { bend: [[0.18, 52]] }); hiss(t + 0.27, 0.12, 0.6, 'lowpass', 1400, 0.7); },
    lock(t) { beep(t, 1760, 0.04, 0.16); beep(t + 0.06, 1760, 0.05, 0.16); },
    paid(t) { [5, 7, 8, 10].forEach((d, i) => bell(t + i * 0.07, hz(d), 0.2, 0.32)); mumble(t + 0.42, 205, [[0, 0.07, 700, 1300, 1], [0.09, 0.09, 420, 1900, 1], [0.24, 0.07, 480, 1700, 1.06], [0.33, 0.13, 420, 2000, 1.06]], 0.7); },
    // The feed
    scroll(t) { hiss(t, 0.16, 0.22, 'bandpass', 420, 1, { a: 0.07, bend: [[0.22, 1900]] }); },
    heart(t) { tone(t, 380, 0.07, 0.42, { bend: [[0.07, 820]] }); tone(t + 0.085, 560, 0.1, 0.4, { bend: [[0.09, 1180]] }); },
    boom(t) { tone(t, 104, 0.85, 0.85, { bend: [[0.09, 58], [0.85, 36]] }); tone(t, 208, 0.4, 0.4, { type: 'triangle', bend: [[0.1, 112], [0.4, 74]] }); hiss(t, 0.5, 0.36, 'lowpass', 420, 0.8, { bend: [[0.5, 90]] }); hiss(t, 0.02, 0.4, 'bandpass', 900, 0.7); },
    prize(t) { [5, 7, 8, 10, 12].forEach((d, i) => { bell(t + i * 0.06, hz(d), 0.17, 0.4); pluck(t + i * 0.06, d - 5, 0.25, sfx); }); crackle(t + 0.25, 8, 0.3, 0.12, 6000, 9000); },
    off(t) { tone(t, 740, 0.75, 0.3, { type: 'triangle', bend: [[0.75, 70]] }); tone(t, 370, 0.75, 0.24, { type: 'sawtooth', bend: [[0.75, 40]] }); beep(t + 0.86, 220, 0.1, 0.2); },
    press(t) { tone(t, 240, 0.05, 0.6, { bend: [[0.05, 120]] }); hiss(t, 0.008, 0.5, 'highpass', 2200, 0.7); bell(t + 0.03, 880, 0.12, 0.18); },
    tock(t) { steel(t, 1960, 0.07, 0.07); tone(t, 980, 0.03, 0.12); },
    tap(t) { tone(t, 620, 0.04, 0.34, { bend: [[0.04, 420]] }); hiss(t, 0.006, 0.3, 'highpass', 2600, 0.7); },
    over(t) { for (const [d, k] of [[0, 5], [0.24, 3], [0.36, 4], [0.6, 2], [0.84, 0]]) { pluck(t + d, k, 0.5, sfx); deep(t + d, k - 5, 0.14, 0.3, sfx); } kick(t + 0.84, 0.7, sfx); clap(t + 0.84, 0.34, sfx); },
  };
  // Levels found by measuring each noise (test/sound.js), so none jumps out and none is lost.
  const LEVEL = { swipe: 3, key: 2.4, pop: 2.2, whoosh: 2.3, blink: 2.4, shutter: 1.8, flop: 2.2, slap: 2.3, tick: 2.8, lock: 1.7, scroll: 2.2, press: 1.4, tock: 3.2, tap: 2.2, crumple: 1.2, rustle: 1.3, snooze: 1.2, gasp: 0.8, plug: 0.8, moo: 0.75, slam: 0.7, boom: 0.9, prize: 0.8, over: 0.7 };
  function one(name, t, s) { const bus = sfx; sfx = gain(LEVEL[name] || 1, bus); FX[name](t, s); sfx = bus; }
  function play(name, s) { if (ready() && FX[name]) one(name, ac.currentTime + 0.003, s); }

  // ---- Sounds that go on: alarms, a faulty cable, sir's lecture, the scooter, the market -----
  // wave: [type, ratio] oscillators, or none for noise. gate: on and off so many times a second. drift: [times a second, hz] on the filter.
  const BEDS = {
    ring: { wave: [['square', 1], ['square', 1.5]], pass: ['bandpass', 2100, 0.9], gate: 11 }, hum: { wave: [['sawtooth', 1], ['square', 2.01]], pass: ['bandpass', 420, 0.8] },
    sir: { wave: [['sawtooth', 1]], pass: ['bandpass', 620, 3.2], gate: 4.3, drift: [1.7, 260] }, engine: { wave: [['sawtooth', 1], ['square', 0.5]], pass: ['lowpass', 620, 0.8], gate: 23 },
    crowd: { pass: ['bandpass', 560, 1.3], drift: [2.3, 190] }, dread: { wave: [['triangle', 1], ['triangle', 1.059]], pass: ['lowpass', 1200, 0.7], gate: 6 }, fill: { wave: [['triangle', 1], ['sine', 2]], pass: ['lowpass', 3000, 0.7] },
  };
  function loop(name) {
    if (beds[name]) return beds[name];
    const B = BEDS[name], g = gain(0, sfx), am = gain(1, g), b = filt(...B.pass, am), w = [];
    for (const [type, r] of B.wave || []) { const o = ac.createOscillator(); o.type = type; o.frequency.value = 200 * r; o.connect(b); o.start(); w.push([o, r]); }
    if (!B.wave) { const s = ac.createBufferSource(); s.buffer = white; s.loop = true; s.connect(b); s.start(); }
    const slow = (rate, depth, to) => { const o = ac.createOscillator(); o.frequency.value = rate; const g2 = ac.createGain(); g2.gain.value = depth; g2.connect(to); o.connect(g2); o.start(); };
    if (B.gate) { am.gain.value = 0.55; slow(B.gate, 0.45, am.gain); } if (B.drift) slow(B.drift[0], B.drift[1], b.frequency);
    return (beds[name] = { g, f: (v, t) => { for (const [o, r] of w) o.frequency.setTargetAtTime(v * r, t, 0.04); } });
  }
  function bed(s) {
    if (!ac) return; const want = {};
    if (s && !s.end && on) {
      if (s.id === 'snooze') { const n = s.list.filter(a => a.left && a.off < 0 && s.b >= a.t).length; if (n) want.ring = [0.03 + 0.012 * n, 1480]; }
      if (s.id === 'charger') want.hum = [0.05 * s.q * (s.q < 1 ? 0.6 + 0.4 * Math.sin(s.b * 9) : 0.5), 118];
      if (s.id === 'lecture') want.sir = [0.24 * (1 - s.q * 0.8), 112 + 9 * Math.sin(s.b * 1.3)]; // his voice fades as your eyes close
      if (s.id === 'gaddha') want.engine = [0.075, 84 + 14 * Math.abs(s.tx - s.x) / 60];
      if (s.id === 'bargain') want.crowd = [0.16, 0]; if (s.id === 'stalk') want.dread = [0.055, 220 + 60 * s.b / s.beats];
      if ((s.id === 'scan' || s.id === 'group') && s.on) want.fill = [0.06, 440 + 520 * Math.min(1, s.got)];
    }
    for (const k of new Set([...Object.keys(want), ...Object.keys(beds)])) { const b = want[k] ? loop(k) : beds[k], t = ac.currentTime; b.g.gain.setTargetAtTime(want[k] ? Math.max(0, want[k][0]) : 0, t, 0.03); if (want[k]) b.f(want[k][1], t); }
  }

  // Call this from a tap. Phones also stop the sound for calls and other apps, so every tap wakes it again.
  function boot(ctx) {
    if (!ctx && ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return ac; }
    try {
      ac = ctx || new (root.AudioContext || root.webkitAudioContext)();
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.14; const end = ac.createGain(); end.gain.value = 0.86; lim.connect(end); end.connect(ac.destination);
      out = gain(0.86, lim); mus = gain(0.6, out); sfx = gain(1, out); beds = {}; const nose = filt('peaking', 2100, 1.1, mus); nose.gain.value = 8; twang = filt('highpass', 320, 0.7, nose);
      white = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = white.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      strings = []; for (let k = -5; k <= 12; k++) strings.push(wind(hz(k), k < 0 ? 1 : 0.6));
      if (!ctx && ac.state !== 'running') ac.resume().catch(() => {});
    } catch (e) { ac = null; }
    return ac;
  }
  function enable(v) { on = v; if (!v) hush(); }

  root.Sound = { boot, play, one, follow, tune, bed, hush, enable, FX, BEDS, hz, get ctx() { return ac; }, get on() { return on; } };
})(self);
