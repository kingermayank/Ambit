// The canvas: the cover, and the feed with its battery, comments and "still there?" breaks.
// It asks Core what comes next and Games what happened, and only draws.
(function (root) {
  'use strict';
  const K = root.Ink, F = root.Folk, A = root.Art, { I, SKIN, mix, alpha, fill, line, circ, oval, rect, poly, ring, at, within, stick, spr, txt, wide, halves } = K, { SC, cl, lerp, ease, pop, says, cut } = A;
  const { Core, Games: G, Sound, Reels: { REELS, HANDLES, NAGS, IDS } } = root, { who } = F;
  const BPM = 126, PI = Math.PI, sin = Math.sin, cos = Math.cos, any = a => a[Math.floor(Math.random() * a.length)];
  const el = document.getElementById('stage'), cv = document.getElementById('play'), ctx = cv.getContext('2d', { alpha: false }), live = document.getElementById('say');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const hooks = { over() {}, hand() {}, pause() {}, keep() {}, save: null };

  let V = null, mode = 'home', R = null, held = false, last = 0, clock = 0, sharp = 1, art = null, old = null;

  // ---- Fitting the screen -----------------------------------------------------
  // Whatever does not move is drawn once on a sheet of its own, then copied pixel for pixel.
  function sheet(w, h, clear) { const e = document.createElement('canvas'); e.width = Math.ceil(w * V.dpr - 0.01); e.height = Math.ceil(h * V.dpr - 0.01); const g = e.getContext('2d', { alpha: !!clear }); g.scale(V.dpr, V.dpr); K.on(g); return [e, g]; }
  // Copies a sheet y pixels down the screen, and only the part of it that shows.
  function copy(e, y = 0, fade = 1) { y = Math.round(y * V.dpr); const a = Math.max(0, -y), h = Math.min(e.height - a, cv.height - y - a); if (h < 1) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fade; ctx.drawImage(e, 0, a, e.width, h, 0, y + a, e.width, h); ctx.restore(); }
  function measure() {
    const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
    const dpr = Math.min(root.devicePixelRatio || 1, 2) * sharp, flat = H < 480, short = H < 620, top = flat ? 78 : short ? 94 : 114, low = flat ? 40 : short ? 58 : 72;
    const k = Math.min(W / 360, (H - top - low) / 560), snap = v => Math.round(v * dpr) / dpr, ox = snap((W - 360 * k) / 2), oy = snap(top + (H - top - low - 560 * k) * 0.45);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    V = { W, H, dpr, k, ox, oy, top, low, flat, short, v: { l: -ox / k, t: -oy / k, r: (W - ox) / k, b: (H - oy) / k } };
    slow = seen = 0; settle = 4; art = old = null; K.scale(k * dpr); if (R) print();
  }
  // A phone that can't keep up gets a coarser screen rather than a slower game. If coarser
  // is no faster, the phone is only saving power, so the sharp picture comes back for good.
  let slow = 0, seen = 0, settle = 0, strikes = 0, before = 0, step = 1, fixed = false;
  function pace(ms) {
    if (fixed || settle-- > 0) return; slow += Math.min(ms, 120); seen++; if (slow < 650) return;
    const avg = slow / seen; slow = seen = 0;
    if (before && avg > before * 0.88) { sharp /= step; fixed = true; return measure(); }
    before = 0; strikes = avg > 40 ? 2 : avg > 23 ? strikes + 1 : 0; const least = Math.max(0.5, 0.9 / Math.min(root.devicePixelRatio || 1, 2)); if (strikes < 2 || sharp <= least) return;
    const to = Math.max(least, sharp * cl(Math.sqrt(17 / avg), 0.6, 0.85)); before = avg; strikes = 0; step = to / sharp; sharp = to; measure();
  }
  const field = fn => { K.c.save(); K.c.translate(V.ox, V.oy); K.c.scale(V.k, V.k); fn(); K.c.restore(); };
  const buzz = n => { try { if (hooks.save && hooks.save.sound && navigator.vibrate) navigator.vibrate(n); } catch (_) { /* not allowed here */ } };

  // ---- What surrounds a reel -------------------------------------------------------
  const FANS = ['aru', 'zoya', 'sim', 'noor', 'tenzin', 'dev', 'chhotu'], TINT = [I.haldi, I.sky, I.pista, '#ffb3cc', I.aam, I.firozi];
  const face = (x, y, r, name, bg) => { circ(x, y, r + 2, I.pap); circ(x, y, r, bg); within(() => K.c.arc(x, y, r, 0, 7), () => at(x, y + r * 0.2, () => F.head(who(name, { bags: false, eyes: 'open', mouth: 'smile' })), 0, r / 66)); };
  function rows(str, size, w) { const out = ['']; for (const x of str.split(' ')) { const t = (out[out.length - 1] + ' ' + x).trim(); if (wide(t, size) > w && out[out.length - 1]) out.push(x); else out[out.length - 1] = t; } return out; }
  // What the reel is about, in the white boxes people put over their videos.
  function caption(pov) {
    const h = V.top - 60, [e] = sheet(V.W, h, true), size = V.short ? 16.5 : 18.5, s = `POV: ${pov}`, a = wide(s, size) > V.W - 46 && h > 46 ? halves(s) : [s], lh = Math.min(size * 1.5, h / a.length + 1);
    const y = i => h / 2 + (i - (a.length - 1) / 2) * (lh - 1.5); a.forEach((r, i) => { const w = Math.min(V.W - 16, wide(r, size) + 24); rect((V.W - w) / 2, y(i) - lh / 2, w, lh, 9, I.pap); }); a.forEach((r, i) => txt(r, V.W / 2, y(i) + size * 0.33, size, I.ink, { max: V.W - 34 })); return e;
  }
  // Whose reel it is, and what to do. This stays on screen while you play.
  function foot(id, by, help) {
    const h = V.low + 30, [e, g] = sheet(V.W, h, true), sh = g.createLinearGradient(0, 0, 0, h), i = IDS.indexOf(id), r = V.short ? 12 : 15, big = V.short ? 17 : 19;
    for (const [q, a] of [[0, 0], [0.45, 0.62], [1, 0.82]]) sh.addColorStop(q, alpha(I.ink, a)); g.fillStyle = sh; g.fillRect(0, 0, V.W, h);
    if (!V.flat) { const y = h - (V.short ? 42 : 52); face(12 + r, y, r, FANS[i % 7], TINT[i % 6]); txt(by, 21 + 2 * r, y + 5, V.short ? 15 : 16.5, I.pap, { a: 'left', f: 'B' }); } txt(help, V.flat ? V.W / 2 : 12, h - (V.short ? 13 : 16), big, I.pap, { a: V.flat ? 'center' : 'left', max: V.W - 24 }); return e;
  }
  function print() {
    const { id } = R.cfg, m = REELS[id]; document.body.style.background = SC[id].col; R.help = typeof m.help === 'function' ? m.help(R.s) : m.help;
    const [e] = sheet(V.W, V.H); field(() => SC[id].back(R.s, V.v)); R.back = e; R.cap = caption(m.pov); R.foot = foot(id, m.by, R.help); if (R.note) R.note = note(...R.said); K.on(ctx);
  }

  // ---- A run -----------------------------------------------------------------------------
  // A finger that is already down when a reel starts counts for these, since it is where the hand rests.
  const LATE = { hold: 1, slide: 1, drag: 1, down: 1, up: 1, flick: 1, swipe: 1 };
  function begin(run, from = 0) { const cover = mode === 'home' && V; old = null; if (cover) { still(); from = from || 0.001; } R = { run, beat: 0, bump: 9, news: [], from }; K.scale(V.k * V.dpr); Sound.boot(); carry(); }
  // Goes on with the run in hand: after a power bank, or when the phone has been passed.
  function carry() { mode = 'run'; held = false; turnkey(true); if (R.cfg) old = null; deal(); }
  function turnkey(v) { document.getElementById('pause').hidden = !v; }
  // Keeps a picture of the screen, to be pushed up and away by the next reel.
  function still() { if (!old || old.width !== cv.width || old.height !== cv.height) { old = document.createElement('canvas'); old.width = cv.width; old.height = cv.height; } old.getContext('2d', { alpha: false }).drawImage(cv, 0, 0); }
  function deal(again) {
    const run = R.run, c = again ? R.cfg : Core.next(run); R.cfg = c; R.who = run.players && run.players[run.turn]; R.s = G.make(c.id, G.rng(c.seed), c.lv, 60 / BPM / c.speed, c.rush); R.bps = BPM / 60 * c.speed; const m = REELS[c.id];
    const a = hooks.save && hooks.save.pack[c.id]; R.first = !a || a.met < 2; R.fresh = []; R.note = null; K.flush();
    R.phase = 'in'; R.t0 = clock; if (again) old = null; R.b0 = Math.ceil(R.beat); R.len = Math.max(R.first ? 4 : 3, Math.ceil((R.first ? 2.05 : 1.2) * R.bps)); R.hit = false; R.left = 1; print();
    Sound.tune('in', R.b0 + 0.5); if (old) Sound.play('scroll'); live.textContent = `${m.say} ${R.help}`;
  }
  function go(over) {
    R.phase = 'play'; R.b0 += R.len; R.tock = 0; G.tick(R.s, Math.max(0, over)); const p = fingers.get(lead);
    if (p && LATE[REELS[R.cfg.id].how]) G.touch(R.s, 'down', p[0], p[1]);
  }
  function done() {
    const s = R.s, run = R.run, won = s.end === 'win', m = REELS[R.cfg.id]; R.phase = 'out'; R.won = won; R.bEnd = R.beat; R.tEnd = clock; R.left = cl(1 - s.b / s.beats); R.rang = false;
    R.fresh = hooks.save ? Core.record(hooks.save, R.cfg.id, R.cfg.lv, won) : []; for (const k of R.fresh) R.news.push([R.cfg.id, k]);
    R.b1 = Math.ceil(R.beat + Math.max(won ? 2.6 : 4, (won ? (R.fresh.length ? 1.95 : 1.05) : 2) * R.bps) - 0.2);
    hooks.keep(); R.pip = R.who ? R.who.lives : run.lives; R.ev = Core.book(run, won); if (won) R.bump = 0; R.said = [any(won ? m.won : m.lost), any(HANDLES), any(FANS), any(TINT)]; R.note = note(...R.said); K.on(ctx);
    Sound.bed(null); Sound.tune(won ? 'win' : 'lose', R.beat + 0.1); Sound.play(won ? 'heart' : 'boom'); buzz(won ? 12 : [30, 40, 70]); if (R.ev.bonus) Sound.play('prize');
    live.textContent = won ? 'Cleared' : `Missed.${run.max ? ` ${R.who ? R.who.lives : run.lives} percent battery left` : ''}`;
  }
  function onward() {
    const run = R.run, ev = R.ev, flat_ = run.over && run.max && !run.passed && run.kind !== 'pass';
    if (flat_ && R.phase === 'out') { R.phase = 'dead'; turnkey(false); R.t0 = clock; Sound.hush(); Sound.play('off'); buzz(80); return; }
    if (run.over) { leave(); hooks.over(run, R.news); } else if (run.kind === 'pass') { leave(); hooks.hand(run); }
    else if (ev.faster && R.phase === 'out') { scene(0); still(); R.phase = 'nag'; R.t0 = clock; R.b0 = Math.ceil(R.beat); R.len = Math.max(4, Math.ceil(1.9 * R.bps)); K.flush(); Sound.tune('fast', R.b0 + 0.5); Sound.play('scroll'); live.textContent = `${NAGS[(run.n / Core.STEP - 1) % NAGS.length][1]}. Faster now`; }
    else { R.phase === 'nag' ? nag() : scene(0); still(); deal(); }
  }
  function leave() { mode = 'menu'; Sound.hush(); turnkey(false); fingers.clear(); lead = null; }

  function play(dt) {
    const s = R.s, d = dt * R.bps; R.beat += d; R.bump += dt; const p = R.beat - R.b0;
    if (R.phase === 'in') { if (p >= R.len) go(p - R.len); }
    else if (R.phase === 'play') { G.tick(s, d); const n = Math.ceil(s.beats - s.b); if (n <= 3 && n > 0 && R.tock !== n && s.id !== 'stalk') { R.tock = n; Sound.play('tock'); } }
    else if (R.phase === 'out') { G.tick(s, d); if (R.fresh.length && !R.rang && clock - R.tEnd > 0.62) { R.rang = true; Sound.play('prize'); buzz(14); } if (R.beat >= R.b1) { onward(); if (mode !== 'run') return; } }
    else if (R.phase === 'nag') { if (!R.hit && p > R.len * 0.5) { R.hit = true; Sound.play('press'); buzz(14); } if (p >= R.len) onward(); }
    else if (R.phase === 'dead' && clock - R.t0 > 1.15) { onward(); return; }
    for (const f of s.fx.splice(0)) { Sound.play(f, s); if (/slap|crash|thud|gasp|snooze|bark|slam|shutter/.test(f)) buzz(9); }
    if (R.phase === 'play') { if (s.end) done(); else Sound.bed(s); }
    if (R.phase !== 'dead') Sound.follow(R.beat, R.bps, R.phase === 'play' ? 0.75 : 1); draw(); 
  }

  // ---- Drawing the feed -----------------------------------------------------------------------
  function scene(y) {
    copy(R.back, y); K.on(ctx); ctx.save(); ctx.translate(0, y); field(() => SC[R.cfg.id].draw(R.s, clock, V.v)); ctx.restore(); K.on(ctx);
    copy(R.foot, y + V.H - V.low - 30); copy(R.cap, y + 60); if (R.phase === 'out') result(); K.on(ctx);
  }
  function draw() {
    if (R.phase === 'dead') return dead();
    // Each reel pushes the one before it off the top of the screen, as in any feed.
    const q = !old || calm.matches || !/in|nag/.test(R.phase) ? 1 : cl(R.from + ease((clock - R.t0) / 0.36) * (1 - R.from)); if (q >= 1 && old) { old = null; R.from = 0; }
    if (q < 1) copy(old, -q * V.H); K.on(ctx); const y = (1 - q) * V.H;
    if (R.phase === 'nag') { ctx.save(); ctx.translate(0, y); nag(); ctx.restore(); } else { scene(y); if (R.phase === 'in') { ctx.save(); ctx.translate(0, y); field(() => intro(R.beat - R.b0)); ctx.restore(); } } hud();
  }

  // Time along the top, battery on the left, likes in the middle. The pause button is part of the page.
  function hud() {
    const run = R.run, s = R.s, out = R.phase === 'out', p = R.beat - R.b0, left = R.phase === 'play' ? 1 - cl(s.b / s.beats) : out ? R.left : R.phase === 'in' ? cl((p + 0.6) / R.len) : 1, hot = R.phase === 'play' && left < 0.32, W = V.W;
    const g = hot && !calm.matches ? 1.5 * Math.abs(sin(clock * 16)) : 0; rect(8, 6 - g, W - 16, 12 + g * 2, 6 + g, I.ink); if (left > 0.004) rect(10.5, 8.5 - g, Math.max(7, (W - 21) * left), 7 + g * 2, 3.5 + g, hot ? I.mirchi : out && !R.won ? I.mirchi : I.pap);
    const pass = run.kind === 'pass', n = pass ? R.who.lives : run.lives, hurt = out && !R.won && run.max && clock - R.tEnd < 0.7;
    if (run.max) at(8 + (hurt ? sin(clock * 70) * 3 : 0), 22, () => { rect(0, 0, 104, 34, 17, I.pap); at(11, 17, () => K.battery(n, run.max, { w: 48, h: 22 })); txt(`${n}%`, 83, 24, 19, n <= 1 ? I.mirchi : I.ink, { max: 32 }); });
    const str = pass ? R.who.name : run.list ? `${Math.min(run.n + (out ? 0 : 1), run.list.length)}/${run.list.length}` : String(run.score), w = wide(str, 24) + (pass ? 30 : 56), z = 1 + (out && R.won ? 0.3 * Math.max(0, 1 - R.bump * 3.5) : 0);
    at(W / 2, 39, () => { rect(-w / 2, -17, w, 34, 17, pass ? I[R.who.ink] : I.pap); if (!pass) K.heart(-w / 2 + 20, 1.5, 0.37, I.rani); txt(str, pass ? 0 : 13, 8.5, 24, pass && R.who.ink !== 'haldi' ? I.pap : I.ink); }, 0, z);
    if (out && R.ev.bonus) at(60, 78, () => K.shout('+1%', 0, 0, 34, I.pudina), -0.08, pop((clock - R.tEnd) * 3) + 0.01);
  }

  // The shout, the same in English, and a hand that shows how.
  function intro(p) {
    const id = R.cfg.id, m = REELS[id], a = pop((p + 0.1) * 1.1), o = cl((p - R.len + 0.45) / 0.45), z = a * (1 - o * o); if (p < -0.1 || z < 0.01) return;
    const v = V.v; rect(v.l, v.t, v.r - v.l, v.b - v.t, 0, alpha(I.ink, 0.5 * cl(p * 2.4 + 0.24) * (1 - o))); const two = wide(R.help, 25) > 290 ? halves(R.help) : [R.help], h = two.length * 30 + 20;
    at(180, lerp(250, 40, o * o), () => {
      spr('shout' + id, [-190, -110, 190, 120], () => { K.stick(() => txt(m.say, 0, 0, 86, SC[id].col === I.rani ? I.haldi : I.rani, { f: 'M', max: 326 }), 8, 0); });
      at(0, 38 + h / 2, () => spr('help' + id, [-180, -h / 2 - 10, 180, h / 2 + 10], () => { const w = Math.min(336, Math.max(...two.map(r => wide(r, 25))) + 36); rect(-w / 2, -h / 2, w, h, 20, I.pap); two.forEach((r, i) => txt(r, 0, (i - (two.length - 1) / 2) * 30 + 8.5, 25, I.ink, { max: 312 })); }));
      at(0, 38 + h + 74, () => how(m.how, clock), 0, 1.12);
    }, -0.03 * (1 - o), z);
  }
  function how(k, t) {
    const tip = (x, y, down) => at(x, y + (down ? 0 : 10), F.finger), wave = (r, a) => ring(0, 0, r, 5 * a + 0.5, I.pap), bar = d => { line(d, 13, I.pap); line(d, 6, I.rani); }, arrow = (x, y, r, col = I.pap) => at(x, y, () => poly([[17, 0], [-7, -15], [-7, 15]], col), r), u = (t * 1.3) % 1, dial = q => { ring(0, 0, 27, 11, I.pap); ring(0, 0, 27, 6, I.rani, -PI / 2, -PI / 2 + q * 2 * PI + 0.01); };
    if (k === 'tap') { if (u < 0.6) wave(8 + u * 46, 1 - u); tip(0, 0, u < 0.3); }
    if (k === 'mash') { const q = (t * 4.5) % 1; for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.4, r = 20 + q * 14; line(`M${cos(a) * r},${sin(a) * r} L${cos(a) * (r + 11)},${sin(a) * (r + 11)}`, 5, I.pap); } tip(0, 0, q < 0.5); }
    if (k === 'hold' || k === 'press') { dial((t * (k === 'hold' ? 0.7 : 1)) % 1); tip(0, 0, 1); }
    if (k === 'slide') { bar('M-76,0 H76'); arrow(90, 0, 0); arrow(-90, 0, PI); tip(sin(t * 4.2) * 60, 0, 1); }
    if (k === 'drag') { const x = 52 * sin(t * 3), y = 20 * sin(t * 4.3 + 1); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) line(`M${x + a * 30},${y + b * 14} v${b * 14} h${-a * 14}`, 7, I.haldi); tip(x, y, 1); }
    if (k === 'down' || k === 'up') { const d = k === 'down' ? 1 : -1, q = ease(u * 1.5); bar(`M0,${-40 * d} V${26 * d}`); arrow(0, 40 * d, PI / 2 * d); tip(0, d * (-38 + 64 * q), 1); }
    if (k === 'flick') { const d = Math.floor(t * 1.1) % 2 ? 1 : -1, q = ease(((t * 1.1) % 1) * 1.7); at(-96, 0, () => arrow(0, 0, PI, I.mirchi), 0, d < 0 ? 1.35 : 1); at(96, 0, () => arrow(0, 0, 0, I.pudina), 0, d > 0 ? 1.35 : 1); tip(d * 62 * q, 0, 1); }
    if (k === 'swipe') { const d = Math.floor(t * 1.4) % 4, q = ease(((t * 1.4) % 1) * 1.8), a = d * PI / 2; for (let i = 0; i < 4; i++) arrow(66 * cos(i * PI / 2), 44 * sin(i * PI / 2), i * PI / 2, i === d ? I.haldi : I.pap); tip(cos(a) * 44 * q, sin(a) * 28 * q, 1); }
    if (k === 'none') { tip(-4, -6, 0); for (const [w, c2] of [[17, I.pap], [10, I.mirchi]]) { ring(4, 22, 46, w, c2); line('M-28,-11 L36,55', w, c2); } }
  }

  // Somebody always has something to say about it.
  function note(say, name, fan, bg) {
    const size = V.short ? 17 : 18.5, w = V.W - 16, [, g] = sheet(4, 4, true); K.on(g); const a = rows(say, size, w - 78), h = a.length * size * 1.2 + 36, [e] = sheet(V.W, h + 12, true);
    rect(8, 7, w, h, 20, alpha(I.ink, 0.25)); rect(8, 3, w, h, 20, I.pap); face(37, 3 + h / 2, 19, fan, bg); txt(name, 66, 22, 14.5, I.grey, { a: 'left', f: 'B' }); a.forEach((r, i) => txt(r, 66, 22 + size * 1.12 + i * size * 1.2, size, I.ink, { a: 'left' })); return e;
  }
  function result() {
    const t = clock - R.tEnd, nh = R.note.height / V.dpr, y = V.H - V.low - 26 - nh; copy(R.note, y + (1 - (calm.matches ? 1 : ease((t - 0.12) * 4))) * (nh + V.low + 40)); K.on(ctx);
    if (R.won) { // the heart you get for tapping twice, where your finger last was
      const [x, yy] = R.spot || [180, 280], z = pop(t * 4) * (1 - cl((t - 0.5) * 4)); if (z > 0.01) field(() => at(cl(x, 70, 290), cl(yy, 90, 420), () => cut('like', [-60, -60, 60, 60], () => fill(K.HEART, I.rani)), -0.12, z * 1.7));
      if (!calm.matches) for (let i = 0; i < 7; i++) { const q = t * 0.9 - i * 0.09; if (q <= 0 || q >= 1) continue; at(V.W - 34 + 16 * sin(q * 7 + i * 2), y - 10 - q * V.H * 0.5, () => fill(K.HEART, i % 3 ? I.rani : i % 2 ? I.haldi : I.pap), 0.4 * sin(q * 5 + i), (0.34 + 0.1 * (i % 3)) * (1 - q * 0.5)); }
      if (R.fresh.length && t > 0.62) { const k = R.fresh[0]; field(() => at(180, 236, () => { at(0, 0, () => K.spiky(0, 0, 138, 112, 18, I.haldi, calm.matches ? 0 : clock * 0.4)); spr('new' + k, [-128, -126, 128, 128], () => K.stick(() => SC[R.cfg.id].pic(k), 7, 0)); at(0, 116, () => K.shout('New sticker!', 0, 0, 42, I.rani)); }, 0.05, pop((t - 0.62) * 2.8) + 0.01)); }
    } else if (R.run.max) { // the last thing the scene does is worth seeing, so the battery waits for it
      const q = pop((t - 0.85) * 3), n = R.who ? R.who.lives : R.run.lives, drop = cl((t - 1.1) * 5); if (q > 0.01) field(() => at(180, 262, () => { spr(`cell${drop > 0.5 ? n : R.pip}`, [-120, -84, 120, 84], () => K.stick(() => at(-94, 0, () => K.battery(drop > 0.5 ? n : R.pip, R.run.max, { w: 172, h: 96, col: (drop > 0.5 ? n : R.pip) <= 1 ? I.mirchi : I.pudina })), 9, 0)); at(0, 98, () => K.shout(n ? `${n}% left` : '0%', 0, 0, 58, n > 1 ? I.pudina : I.mirchi)); }, drop > 0 && drop < 1 ? sin(clock * 60) * 0.04 : -0.03, q));
    }
  }

  // Every few reels the phone asks whether you are still there. You always give the same answer.
  function nag() {
    const n = R.run.n, i = n / Core.STEP - 1, [say, en] = NAGS[i % NAGS.length], bg = [I.haldi, I.firozi, I.aam, I.neel, I.pudina][i % 5], p = (R.beat - R.b0) / R.len, W = V.W, H = V.H, u = Math.min(W / 380, H / 700), hit = p > 0.5, near = ease(cl((p - 0.12) / 0.36)); document.body.style.background = bg;
    rect(0, 0, W, H, 0, bg); K.burst(W / 2, H * 0.5, 16, mix(bg, -0.18), Math.hypot(W, H), calm.matches ? 0 : clock * 0.25);
    at(W / 2, H * 0.47, () => {
      cut('ask' + i, [-176, -186, 176, 190], () => { rect(-158, -168, 316, 336, 30, I.pap); if (K.cutting) return; txt(Core.clockAt(n), 0, -84, 62, I.ink, { f: 'M', max: 280 }); const a = wide(say, 30) > 282 ? halves(say) : [say]; a.forEach((r, j) => txt(r, 0, -28 + j * 34 - (a.length - 1) * 8, 30, I.ink, { max: 286 })); txt(en, 0, a.length > 1 ? 32 : 6, 19, I.grey, { f: 'B' }); }, 6);
      at(0, 98, () => cut('yes' + (hit ? 1 : 0), [-148, -52, 148, 54], () => { rect(-130, -38, 260, 76, 38, hit ? mix(I.rani, 0.2) : I.rani); txt('Bas ek aur', 0, 15, 44, I.pap, { f: 'M' }); }, hit ? 1 : 5), 0, hit ? 0.95 : 1);
      if (hit) { const q = pop((p - 0.5) * 6); at(118, -168, () => cut('x' + n, [-90, -90, 90, 90], () => { K.spiky(0, 0, 74, 58, 14, I.mirchi); txt(`${Core.speedAt(n).toFixed(1)}x`, 0, 14, 46, I.pap, { f: 'M', max: 104 }); }), 0.14, q + 0.01); }
      at(lerp(190, 34, near), lerp(330, 116, near) + (hit ? 0 : 6), () => at(0, 0, F.finger, -0.24, 1.7));
    }, 0, u);
  }
  // The battery runs out: the screen goes black, and only the charging sign is left.
  function dead() { const t = clock - R.t0; rect(0, 0, V.W, V.H, 0, alpha('#0e0a16', cl(t * 6))); if (t > 0.17) { rect(0, 0, V.W, V.H, 0, '#0e0a16'); at(V.W / 2, V.H * 0.44, () => { rect(-62, -34, 118, 68, 17, '#4b425c'); rect(56, -14, 13, 28, 6, '#4b425c'); rect(-54, -26, 102, 52, 11, '#0e0a16'); if (t % 0.5 < 0.3) rect(-48, -20, 16, 40, 6, I.mirchi); }); } document.body.style.background = '#0e0a16'; }

  // ---- The cover ----------------------------------------------------------------------
  // It is the first reel in the feed: two in the morning, one more video. Swipe it away to start.
  const C = { y: 0, id: null, from: 0, then: null, go: 0 };
  const DESK = { k: 0 };
  function bench() { const N = document.getElementById('nav').offsetTop || V.H, k = Math.min(V.W / 360, N / 640), x = (V.W - 360 * k) / 2, y = (N - 640 * k) / 2; return { k, x, y, v: { l: -x / k, t: -y / k, r: (V.W - x) / k, b: (N - y) / k } }; }
  function cover() {
    const { k, x, y, v } = DESK.v ? DESK : Object.assign(DESK, bench()), t = calm.matches ? 2 : clock, inside = fn => { K.c.save(); K.c.translate(x, y); K.c.scale(k, k); fn(); K.c.restore(); };
    if (!art) { K.scale(k * V.dpr); Object.assign(DESK, bench()); const [e] = sheet(V.W, V.H); art = e; inside(() => room(DESK.v)); }
    copy(art); K.on(ctx); inside(() => bed(t, v));
  }
  function room(v) {
    A.wall(v, I.rani); for (let y = v.t; y < v.b; y += 64) rect(v.l, y, v.r - v.l, 32, 0, mix(I.rani, 0.045));
    // the title, as big as the screen allows
    const y1 = v.t + 112, top = DESK.top = y1 + 128; at(20, y1, () => stick(() => txt('Bas Ek', 0, 0, 116, I.haldi, { f: 'M', a: 'left', max: 292 }), 9, 6), -0.035); at(26, y1 + 92, () => stick(() => txt('Aur', 0, 0, 116, I.haldi, { f: 'M', a: 'left' }), 9, 6), -0.035); at(287, y1 + 66, () => stick(() => { rect(-60, -24, 120, 48, 13, I.ink); if (!K.cutting) txt('बस एक और', 0, 9, 24, I.pap, { max: 102 }); }, 5, 4), 0.07);
    const d = mix(I.rani, 0.3); rect(284, top + 6, 104, v.b - top, 0, mix(I.rani, 0.42)); rect(293, top + 15, 104, v.b - top, 0, d); for (const y of [top + 34, top + 190]) rect(309, y, 70, 134, 6, mix(I.rani, 0.38)); circ(304, top + 176, 7, I.haldi);
    stick(() => rect(18, top, 252, v.b - top + 60, 34, '#8d3b5f'), 6, 5); rect(34, top + 18, 220, v.b, 22, I.pap); stick(() => rect(56, top + 30, 176, 116, 30, I.firozi), 4, 3); for (let i = 0; i < 4; i++) line(`M${80 + i * 43},${top + 42} V${top + 134}`, 5, mix(I.firozi, -0.35));
  }
  // Beside the bed: tomorrow's books, and a clock nobody is looking at.
  function table(v, t) { at(324, v.b, () => { cut('table', [-52, -150, 80, 20], () => { rect(-36, -66, 100, 100, 8, I.wood); rect(-26, -50, 80, 28, 5, mix(I.wood, 0.2)); circ(14, -36, 5, I.haldi); for (const [y, c, w] of [[-80, I.neel, 84], [-94, I.pudina, 74]]) { rect(-30, y, w, 15, 3, c); rect(-22, y + 4, w, 7, 1, I.pap); } rect(-24, -132, 72, 40, 10, I.ink); }); txt(t % 1 < 0.6 ? '2:07' : '2 07', 12, -103, 25, '#ff6b5e', { max: 60 }); }); }
  function bed(t, v) {
    // Someone looks in every ten seconds. For two of them you are fast asleep.
    const u = t % 10, come = u > 6 && u < 9 ? ease((u - 6) * 3) * (1 - ease((u - 8.5) * 2.4)) : 0, hide = u > 6.05 && u < 8.9 ? ease((u - 6.05) * 7) * (1 - ease((u - 8.55) * 4)) : 0, top = DESK.top, hy = top + 108, breath = sin(t * 1.7) * 2, look = Math.floor(t * 1.1) % 3 - 1, asleep = hide > 0.5;
    if (come > 0.01) { const x = lerp(388, 293, come); rect(x, top + 15, 95, v.b - top, 0, '#ffe79a'); within(() => K.c.rect(x - 34, top - 30, 200, v.b), () => at(338 + 70 * (1 - come), hy + 34, () => cut('mum', [-96, -100, 96, 190], () => F.person(who('mummy', { eyes: 'sly', look: [-1, 0], brow: 1, mouth: 'flat' }), { col: I.pudina, wear: 'saree' })), -0.07, 0.98)); }
    table(v, t);
    if (!asleep) { const f = [I.sky, '#ffe08a', '#d9c8ff'][Math.floor(t / 1.3) % 3]; poly([[104, hy + 178], [184, hy + 178], [244, hy - 54], [44, hy - 54]], alpha(f, 0.55)); }
    at(144, hy + breath * 0.5, () => cut(`you${asleep ? 9 : look}`, [-90, -100, 90, 92], () => F.head(who('aru', asleep ? { eyes: 'shut', mouth: 'smile' } : { eyes: 'half', look: [look * 0.5, 0.9], mouth: look > 0 ? 'smirk' : 'flat' }))), 0.02 * sin(t * 0.8), 1.42);
    const qy = hy + 82; at(144, qy + breath, () => cut('blanket', [-134, -26, 134, v.b - qy + 40], () => { const d = `M-118,8 C-80,-18 -34,6 2,-6 C44,-18 84,4 118,-2 V${v.b - qy + 60} H-118Z`; fill(d, I.haldi); within(d, () => { for (let y = 34, j = 0; y < v.b; y += 44, j++) for (let i = -3; i < 4; i++) at(i * 48 + (j % 2) * 24, y, () => fill(K.STAR, mix(I.haldi, -0.42)), 0.2, 0.36); }); }));
    // Under the blanket it is still playing.
    if (asleep) at(144, qy + 74, () => { rect(-46, -76, 92, 152, 20, alpha('#ffffff', 0.35 + 0.12 * sin(t * 5))); rect(-34, -64, 68, 128, 12, alpha('#ffffff', 0.4)); });
    else at(144, qy + 58 + hide * 60, () => { cut('cell', [-54, -86, 54, 92], () => { F.phone(0, 0, 78, 138, I.neel, { col: I.neel }); circ(-20, -48, 9, I.ink); circ(2, -48, 9, I.ink); K.heart(0, 14, 0.62, I.rani); }); for (const d of [-1, 1]) at(d * 45, 30 + (d > 0 && u < 6 ? 5 * Math.max(0, sin(t * 7)) : 0), () => cut('grip', [-26, -30, 26, 30], () => { for (let i = 0; i < 3; i++) rect(-14, -20 + i * 13, 28, 12, 6, SKIN[1]); }), d * 0.1); });
    if (asleep) for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; A.zed(74 - q * 34, hy - 62 - q * 92, 0.55 + q * 0.6, q > 0.8 ? (1 - q) * 5 : 1); }
    if (come > 0.01) { poly([[294, top + 16], [294, v.b], [v.l - 4, v.b + 200], [v.l - 4, hy + 40]], alpha('#fff3b0', 0.3 * come)); if (u > 6.4 && u < 8.5) says(236, hy - 82, 'So gaye?', 306, hy + 2, { size: 25, z: pop((u - 6.4) * 5) }); }
    const by = v.b - 26, up = (t * 0.75) % 1; const room_ = by - 112 > qy + 128; if (room_) for (let i = 0; i < 3; i++) { const q = (up + i / 3) % 1; line(`M126,${by - 34 - q * 52} l18,-16 l18,16`, 8, alpha(I.ink, 0.9 * (1 - q) * Math.min(1, q * 5))); } cut('go', [30, by - 30, 262, by + 14], () => txt('Swipe up to start', 144, by, 26, I.ink), 0); if (room_) at(230, by - 92 - 44 * ease(up * 1.4), F.finger, 0.06, 1.05);
  }
  // The whole cover is one real button: a swipe, a tap or the Enter key all start the feed.
  function swipeable(btn, then) {
    const start = from => { if (C.go) return; C.go = 1; C.id = null; then(from); C.go = 0; };
    btn.addEventListener('pointerdown', e => { C.id = e.pointerId; C.from = e.clientY; C.run = false; try { btn.setPointerCapture(e.pointerId); } catch (_) { /* old browsers */ } });
    btn.addEventListener('pointermove', e => { if (C.id !== e.pointerId || C.run) return; const d = C.from - e.clientY; if (d > 34) { C.run = true; start(cl(d / V.H, 0, 0.4)); } });
    btn.addEventListener('pointercancel', () => { C.id = null; });
    btn.addEventListener('click', () => { if (C.run) { C.run = false; return; } start(0); });
  }

  // ---- Fingers -------------------------------------------------------------------------------
  const fingers = new Map(); let lead = null, flick = null;
  const spot = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left - V.ox) / V.k, (e.clientY - b.top - V.oy) / V.k]; };
  const send = (k, p) => { if (R && R.phase === 'play' && !held) { R.spot = p; G.touch(R.s, k, p[0], p[1]); } };
  cv.addEventListener('pointerdown', e => {
    if (mode !== 'run' || e.button > 0) return; e.preventDefault(); const p = spot(e); if (lead !== null && lead !== e.pointerId && LATE[REELS[R.cfg.id].how]) send('up', p); lead = e.pointerId; fingers.set(e.pointerId, p); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine without */ }
    // Once a result has been on screen for a moment, a fresh swipe up moves on, as in any feed.
    flick = R.phase === 'out' && clock - R.tEnd > (R.fresh.length ? 1.1 : 0.45) || R.phase === 'nag' ? { id: e.pointerId, y: e.clientY } : null; send('down', p);
  });
  cv.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId)) { if (e.pointerType === 'mouse' && R && REELS[R.cfg.id].how === 'slide') send('move', spot(e)); return; }
    if (flick && flick.id === e.pointerId && flick.y - e.clientY > 48) { flick = null; if (mode === 'run' && !held && (R.phase === 'out' && !(R.run.over) || R.phase === 'nag')) { R.beat = Math.max(R.beat, R.phase === 'out' ? R.b1 : R.b0 + R.len); } }
    const many = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const v of many.length ? many : [e]) { const p = spot(v); fingers.set(e.pointerId, p); if (e.pointerId === lead) send('move', p); }
  });
  const lift = e => { if (!fingers.has(e.pointerId)) return; const p = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (e.pointerId === lead) { lead = null; send('up', p); } };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault());
  // Phones only let a page make sound once a tap has ended, and stop it again for calls.
  for (const k of ['pointerup', 'keydown']) document.addEventListener(k, () => { if (Sound.on) Sound.boot(); }, true);

  // ---- The clock --------------------------------------------------------------------------------
  function frame(now) {
    requestAnimationFrame(frame); const ms = now - last; last = now; if (!V || held || mode === 'menu') return;
    const dt = cl(ms / 1000, 0, 0.1); clock += dt; pace(ms); ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); mode === 'home' ? cover() : play(dt);
  }
  function pause() { if (mode !== 'run' || held || R.phase === 'dead') return; held = true; Sound.hush(); fingers.clear(); lead = null; hooks.pause(); }
  // A paused reel starts again from its shout, exactly as it was dealt.
  function resume() { if (!held) return; held = false; last = performance.now(); settle = 4; if (R.phase === 'in' || R.phase === 'play') { R.beat = Math.ceil(R.beat); deal(true); } }
  function home() { R = null; held = false; mode = 'home'; old = null; DESK.v = null; C.run = false; turnkey(false); Sound.hush(); document.body.style.background = I.rani; if (V) measure(); }
  function menu() { mode = 'menu'; }
  function start() { new ResizeObserver(() => { DESK.v = null; measure(); }).observe(el); measure(); requestAnimationFrame(t => { last = t; frame(t); }); }

  root.Stage = { hooks, start, begin, carry, pause, resume, home, menu, swipeable, face, FANS, TINT, get run() { return R; }, get mode() { return mode; }, get held() { return held; }, get view() { return V; }, get sharp() { return sharp; } };
})(self);
