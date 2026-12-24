// The canvas: the matchbox cover, and a run of labels with its burning match.
// It asks Core what comes next and Games what happened, and only draws.
(function (root) {
  'use strict';
  const K = root.Ink, { I, tint, on, at, fig, ell, box, poly, ln, flat, dots, rays, star, puff, txt, flame, match, striker } = K;
  const { Art: A, Label, Core, Games: G, Sound, Labels: { LABELS } } = root, { cl, ease, pop, lerp } = A;
  const BPM = 126, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const el = document.getElementById('stage'), cv = document.getElementById('play'), ctx = cv.getContext('2d', { alpha: false }), live = document.getElementById('say');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const hooks = { over() {}, hand() {}, pause() {}, keep() {}, save: null };

  let V = null, mode = 'home', R = null, held = false, last = 0, clock = 0, sharp = 1, art = {};

  // ---- Fitting the screen -----------------------------------------------------
  // Things that do not move are drawn once on a sheet of their own, then copied pixel for pixel.
  function sheet(w, h, alpha = false) { const e = document.createElement('canvas'); e.width = Math.ceil(w * V.dpr - 0.01); e.height = Math.ceil(h * V.dpr - 0.01); const g = e.getContext('2d', { alpha }); g.scale(V.dpr, V.dpr); on(g); return [e, g]; }
  function copy(e, x = 0, y = 0, sx = 0, sy = 0, w = e.width, h = e.height) { if (w < 1 || h < 1) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(e, sx, sy, w, h, x, y, w, h); ctx.restore(); }
  function measure() {
    const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
    const dpr = Math.min(root.devicePixelRatio || 1, 2) * sharp, top = H < 520 ? 48 : 60, low = H < 520 ? 44 : 76;
    // The label is a whole number of pixels wide and starts on one, or copying it would mean resampling it.
    const px = 2 * Math.floor(Math.min((W - 14) / 360, (H - top - low - 6) / 540) * 180 * dpr), k = px / 360 / dpr, snap = v => Math.round(v * dpr) / dpr;
    const lh = 540 * k, rest = H - top - lh, sh = Math.round(Math.max(low, Math.min(124, rest * 0.6)));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    V = { W, H, dpr, k, top, lx: snap((W - 360 * k) / 2), ly: snap(top + Math.max(0, rest - sh) * 0.42), sy: H - sh, sh };
    const [d, g] = sheet(360 * k, 540 * k, true); g.scale(k, k); Label.dust(g); V.dust = d;
    slow = seen = 0; settle = 4; art = {}; if (R) print();
  }
  // A phone that can't keep up gets a coarser screen rather than a slower match. If coarser
  // is no faster, the phone is only saving power, so the sharp picture comes back for good.
  let slow = 0, seen = 0, settle = 0, strikes = 0, before = 0, cut = 1, plain = false, fixed = false;
  function pace(ms) {
    if (fixed || settle-- > 0) return; slow += Math.min(ms, 120); seen++; if (slow < 650) return;
    const avg = slow / seen; slow = seen = 0;
    if (before && avg > before * 0.88) { sharp /= cut; plain = sharp < 0.95; fixed = true; return measure(); }
    before = 0; strikes = avg > 40 ? 2 : avg > 23 ? strikes + 1 : 0; const least = Math.max(0.5, 0.9 / Math.min(root.devicePixelRatio || 1, 2)); if (strikes < 2 || sharp <= least) return;
    const to = Math.max(least, sharp * cl(Math.sqrt(17 / avg), 0.6, 0.85)); before = avg; strikes = 0; cut = to / sharp; sharp = to; plain = true; measure();
  }

  // ---- Paper goods --------------------------------------------------------------
  const FLAME = new Path2D('M0,4 C-17,4 -23,-16 -13,-31 C-12,-22 -6,-21 -5,-28 C-7,-42 2,-52 1,-64 C15,-50 24,-30 18,-12 C15,-1 9,4 0,4Z');
  function wrap(g, W, H, col) { g.fillStyle = col; for (let j = 0, y = 24; y < H + 30; y += 38, j++) for (let x = j % 2 ? 23 : 0; x < W + 24; x += 46) { g.save(); g.translate(x, y); g.rotate(j % 2 ? 0.3 : -0.3); g.scale(0.27, 0.27); g.fill(FLAME); g.restore(); } }
  function ground(ink) {
    const [e, g] = sheet(V.W, V.H); flat(-1, -1, V.W + 3, V.H + 3, I[ink]); wrap(g, V.W, V.sy, 'rgba(0,0,0,.09)');
    striker(0, V.sy, V.W, V.sh); flat(0, V.sy - 4, V.W, 4, I.blk); return e;
  }
  function print() {
    const c = R.cfg, m = LABELS[c.id]; R.ground = ground(R.ink); document.body.style.background = I[R.ink];
    const [e, g] = sheet(360 * V.k, 540 * V.k); g.scale(V.k, V.k); Label.back(g, c.id, R.s, { title: m.say, sub: typeof m.help === 'function' ? m.help(R.s) : m.help }); if (plain) Label.dust(g); R.back = e;
  }

  // Thumb and finger, pinching the end of a match at 0,0.
  function pinch(jolt = 0) {
    at(-jolt * 26, jolt * 18, () => {
      fig('M-90,64 C-84,20 -56,-22 -20,-24 C-4,-25 6,-14 -2,-6 C-22,-4 -34,14 -38,64Z', I.skin); ln('M-18,-18 C-10,-20 -4,-16 -4,-12', 2.2);
      fig('M-110,70 C-92,26 -52,4 -14,2 C4,1 10,14 -2,19 C-26,24 -44,40 -52,74Z', I.skin); fig('M-10,6 C0,4 5,12 -2,15 C-10,16 -16,9 -10,6Z', I.pap, { over: true, lw: 2 });
    }, jolt * -0.3);
  }

  // ---- Sparks and smoke -----------------------------------------------------------
  let bits = [];
  function spark(x, y, n, dir = 1) { if (calm.matches) n = Math.min(n, 3); for (let i = 0; i < n && bits.length < 120; i++) { const a = -PI / 2 + (Math.random() - 0.5) * 2.4, v = 90 + Math.random() * 260; bits.push({ x, y, vx: cos(a) * v + dir * 120 * Math.random(), vy: sin(a) * v, a: 0, z: 0.25 + Math.random() * 0.4, w: 1.5 + Math.random() * 2.4 }); } }
  function smoke(x, y, n) { for (let i = 0; i < n; i++) bits.push({ x: x + Math.random() * 8 - 4, y, vx: Math.random() * 24 - 12, vy: -34 - Math.random() * 40, a: -i * 0.09, z: 0.9, s: 0.22 + Math.random() * 0.2 }); }
  function fly(dt) {
    bits = bits.filter(b => (b.a += dt) < b.z);
    for (const b of bits) { if (b.a < 0) continue; b.x += b.vx * dt; b.y += b.vy * dt; if (b.s) puff(b.x, b.y, b.s * (1 + b.a * 1.6) * (b.a > b.z - 0.2 ? (b.z - b.a) / 0.2 : 1) + 0.01, I.pap, { lw: 5 }); else { b.vy += 620 * dt; ln(() => { ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03); }, b.w * (1 - b.a / b.z) + 0.6, b.a < b.z * 0.4 ? I.pap : I.yel); } }
  }

  // ---- The cover ----------------------------------------------------------------------
  // The whole screen is one matchbox: the label above, the striking strip along the bottom.
  const C = { x: 0, lit: 0, auto: 0, drag: null, run: 0, then: null };
  function cover(dt) {
    const { W, H } = V, nav = document.getElementById('nav'), box_ = document.getElementById('strike'), S = box_.offsetTop, sh = box_.offsetHeight, N = nav.offsetTop;
    const top = 8, h = N - 14 - top, big = Math.min(W * 0.235, h * 0.25, 112), cx = W / 2, room = h - big * 1.5 - 34, r = Math.min(W * 0.37, room * 0.5), cy = top + big * 1.46 + room / 2;
    if (!art.cover || art.S !== S || art.N !== N) {
      const [e, g] = sheet(W, H); art = { cover: e, S, N }; flat(-1, -1, W + 3, H + 3, I.red); wrap(g, W, S, 'rgba(0,0,0,.1)');
      g.save(); g.beginPath(); g.rect(8, top, W - 16, h); g.clip(); flat(0, 0, W, N, I.yel); rays(cx, cy, 22, I.org, H); g.restore();
      ln(() => g.rect(8, top, W - 16, h), 4); ln(() => g.rect(14, top + 6, W - 28, h - 12), 1.8);
      txt('Maachis', cx, top + big * 0.98, big, I.red, { max: W - 56, line: I.blk, lw: big * 0.2, sh: [big * 0.055, big * 0.06, I.blk] });
      K.circ(cx, cy, r, I.blu, { lw: 5 }); dots(() => g.arc(cx, cy, r - 2, 0, 7), I.navy, 8, 2); K.circ(cx, cy, r - 9, null, { lw: 2, line: I.pap });
      flat(8, top + h - 28, W - 16, 28, I.red); ln(`M8,${top + h - 28} H${W - 8}`, 3); ln(() => g.rect(8, top, W - 16, h), 4);
      txt('SAFETY MATCHES', 20, top + h - 8, 17, I.pap, { f: 'K', a: 'left' }); txt('AV. CONTENTS 20 GAMES', W - 20, top + h - 8, 17, I.pap, { f: 'K', a: 'right' });
      striker(0, S, W, sh); flat(0, S - 4, W, 4, I.blk);
    }
    copy(art.cover); on(ctx);
    const bob = calm.matches ? 0 : Math.abs(sin(clock * 3.3)) * 3; ctx.save(); ctx.beginPath(); ctx.rect(10, top + 2, W - 20, h - 32); ctx.clip();
    at(cx + r * 0.0, cy + r * 0.14 - bob, () => A.rooster(clock, C.lit ? 1 : 0), 0, r / 122); ctx.restore();
    const z = cl(r / 126, 0.66, 1.05), sy = top + h - 32 - 42 * z, turn = calm.matches ? 0 : clock * 0.16;
    at(16 + 44 * z, sy, () => { star(0, 0, 46, 37, 15, I.red, {}, turn); txt('20', 0, 7, 33, I.yel, { line: I.blk, lw: 6 }); txt('GAMES', 0, 24, 15, I.pap, { f: 'K' }); }, -0.12, z);
    // The right-hand badge sells the game to a newcomer, then holds the score to beat.
    const best = hooks.save ? hooks.save.best : 0;
    at(W - 16 - 44 * z, sy, () => { star(0, 0, 46, 37, 15, I.red, {}, -turn); txt(String(best || 5), 0, 7, 33, I.yel, { line: I.blk, lw: 6, max: 58 }); txt(best ? 'YOUR BEST' : 'SECONDS', 0, 24, best ? 13 : 14.5, I.pap, { f: 'K' }); }, 0.1, z);
    at(cx, top + big * 1.27, () => { poly([[-78, -15], [78, -15], [68, 0], [78, 15], [-78, 15], [-68, 0]], I.blk, { over: true }); txt('माचिस', 0, 9, 27, I.pap, { f: 'K' }); }, 0, big / 92);

    // the match you strike
    const my = S + sh * 0.66, L = Math.min(150, W * 0.36), rest = W * 0.5; let x = rest + C.x;
    if (C.auto) { C.auto += dt; const q = cl(C.auto / 0.26); x = rest - 30 * sin(q * PI) + (W * 0.3) * q * q; C.x = x - rest; if (Math.random() < 0.8) spark(x, my, 2); if (q >= 1) ignite(); }
    if (!C.lit && !C.drag && !C.auto) { x += calm.matches ? 0 : Math.max(0, sin(clock * 2.4)) * 10; for (let i = 0; i < 3; i++) { const q = (clock * 1.1 + i / 3) % 1, ax = rest + 40 + i * 26; ln(`M${ax},${my - 9} l9,9 l-9,9`, 9); ln(`M${ax},${my - 9} l9,9 l-9,9`, 4.5, q < 0.4 ? I.yel : I.pap); } }
    at(x, my, () => match(0, 0, L, PI - 0.0, 1, 11)); at(x - L, my + 1, () => pinch(), 0, 0.74);
    txt('Swipe to strike', cx, S + sh * 0.31, Math.min(29, sh * 0.25), I.yel, { line: I.blk, lw: 7 });
    fly(dt);
    if (C.lit) { C.lit += dt; const q = C.lit; flame(x, my, 0.7 + q * 1.4 + Math.pow(Math.max(0, q - 0.24) * 5.2, 3) * (H / 700), clock); if (q > 0.62) { const go = C.then; reset(); go(); } }
  }
  function reset() { C.x = C.lit = C.auto = C.run = 0; C.drag = null; }
  function ignite() { if (C.lit) return; C.lit = 0.001; C.auto = 0; C.drag = null; Sound.play('strike'); spark(V.W * 0.5 + C.x, art.S + 60, 26); buzz(18); }
  // The strip is a real button, so a tap, a swipe or the Enter key all strike the match.
  function strikeable(btn, then) {
    const go = () => { C.then = then; };
    btn.addEventListener('pointerdown', e => { if (C.lit || C.auto) return; go(); Sound.boot(); C.drag = { id: e.pointerId, x: e.clientX }; C.run = 0; try { btn.setPointerCapture(e.pointerId); } catch (_) { /* old browsers */ } });
    btn.addEventListener('pointermove', e => { const d = C.drag; if (!d || d.id !== e.pointerId || C.lit) return; const dx = e.clientX - d.x; d.x = e.clientX; C.x = cl(C.x + dx, -V.W * 0.2, V.W * 0.46); C.run += Math.abs(dx); if (Math.abs(dx) > 2) { spark(V.W * 0.5 + C.x, art.S + btn.offsetHeight * 0.66, Math.min(5, Math.abs(dx) / 5), Math.sign(dx)); } if (C.run > 96) ignite(); });
    const end = () => { if (C.drag && !C.lit) { C.drag = null; C.x = 0; C.auto = 0.001; } };
    btn.addEventListener('pointerup', end); btn.addEventListener('pointercancel', () => { C.drag = null; C.x = 0; });
    btn.addEventListener('click', () => { if (!C.lit && !C.auto && !C.drag) { go(); Sound.boot(); C.auto = 0.001; } });
  }
  const buzz = n => { try { if (hooks.save && hooks.save.sound && navigator.vibrate) navigator.vibrate(n); } catch (_) { /* not allowed here */ } };

  // ---- A run -----------------------------------------------------------------------------
  const INKS = ['sky', 'red', 'yel', 'pink', 'blu', 'org'], LATE = { slide: 1, draw: 1, round: 1, hold: 1, pull: 1, kick: 1, slash: 1 };
  const FAST = ['Tez!', 'Aur tez!', 'Jaldi!', 'Bhaago!', 'Toofan!'];
  function begin(run) { R = { run, beat: 0, ink: null, side: 1, shown: 0, bump: 9, fresh: [], news: [] }; bits = []; Sound.boot(); carry(); }
  // Goes on with the run in hand: after a relight, or when the phone has been passed.
  function carry() { mode = 'run'; held = false; turnkey(true); deal(); }
  function turnkey(v) { document.getElementById('pause').hidden = !v; }
  function deal(again) {
    const run = R.run, c = again ? R.cfg : Core.next(run); R.cfg = c; R.who = run.players && run.players[run.turn]; R.s = G.make(c.id, G.rng(c.seed), c.lv, 60 / BPM / c.speed); R.bps = BPM / 60 * c.speed; const m = LABELS[c.id];
    if (!again) { const bar = m.bar; let i = INKS.indexOf(R.ink); do i = (i + 1) % INKS.length; while (INKS[i] === bar); R.ink = INKS[i]; R.side = -R.side; }
    const a = hooks.save && hooks.save.album[c.id]; R.first = !a || a.met < 2; R.fresh = [];
    R.phase = 'in'; R.b0 = Math.ceil(R.beat); R.len = Math.max(R.first ? 4 : 3, Math.ceil((R.first ? 1.95 : 1.02) * R.bps)); R.hit = false; R.left = 1; print();
    Sound.tune('in', R.b0 + 0.5); live.textContent = `${m.say} ${typeof m.help === 'function' ? m.help(R.s) : m.help}`;
  }
  function go(over) {
    R.phase = 'play'; R.b0 += R.len; R.tock = 0; G.tick(R.s, Math.max(0, over)); const p = fingers.get(lead);
    if (p && LATE[LABELS[R.cfg.id].how]) G.touch(R.s, 'down', p[0], p[1]);
  }
  function done() {
    const s = R.s, run = R.run, won = s.end === 'win'; R.phase = 'out'; R.won = won; R.bEnd = R.beat; R.left = cl(1 - s.b / s.beats); R.b1 = Math.ceil(R.beat + Math.max(won ? 1.8 : 3.4, (won ? 0.92 : 1.9) * R.bps) - 0.2);
    R.fresh = hooks.save ? Core.record(hooks.save, R.cfg.id, R.cfg.lv, won) : []; for (const e of R.fresh) R.news.push([R.cfg.id, e]);
    hooks.keep();
    R.ev = Core.book(run, won); R.bump = 0; Sound.bed(null); Sound.tune(won ? 'win' : 'lose', R.beat + 0.1); if (!won) { Sound.play('burn'); buzz([30, 40, 60]); } else buzz(12);
    if (R.fresh.length) Sound.play('prize'); if (R.ev.bonus) Sound.play('prize');
    live.textContent = won ? 'Cleared' : 'Burnt'; if (won) smoke(fuse()[0], fuse()[1] - 14, 4);
  }
  function onward() {
    const run = R.run, ev = R.ev;
    if (run.over) { leave(); hooks.over(run, R.news); } else if (run.kind === 'pass') { leave(); hooks.hand(run); }
    else if (ev.faster) { R.phase = 'fast'; R.b0 = R.b1; R.len = Math.max(3, Math.ceil(1.25 * R.bps)); Sound.tune('fast', R.b0); live.textContent = 'Faster'; } else deal();
  }
  function leave() { mode = 'menu'; Sound.hush(); turnkey(false); fingers.clear(); lead = null; }

  function play(dt) {
    const s = R.s, d = dt * R.bps; R.beat += d; R.bump += dt; const p = R.beat - R.b0;
    if (R.phase === 'in') { if (!R.hit && p > R.len - 0.6) { R.hit = true; Sound.play('strike'); spark(fuse()[0] - 20, fuse()[1], 12); } if (p >= R.len) go(p - R.len); }
    else if (R.phase === 'play') {
      G.tick(s, d); const n = Math.ceil(s.beats - s.b); if (n <= 3 && n > 0 && R.tock !== n && s.id !== 'statue') { R.tock = n; Sound.play('tick'); }
    } else if (R.phase === 'out') { G.tick(s, d); if (R.beat >= R.b1) return onward(), mode === 'run' && draw(dt); } else if (R.phase === 'fast' && p >= R.len) deal();
    for (const f of s.fx.splice(0)) { Sound.play(f, s); if (/bonk|slap|horn|dhol|bat|katak|phut/.test(f)) buzz(8); }
    if (R.phase === 'play') { if (s.end) done(); else Sound.bed(s); }
    Sound.follow(R.beat, R.bps, R.phase === 'play' ? 0.72 : 1); draw(dt);
  }

  // Where the flame is, in stage pixels.
  function fuse() {
    const y = V.sy + V.sh * 0.56, x1 = V.W - 30, x0 = 66, p = R.beat - R.b0; let left = 1, dx = 0, lit = 0;
    if (R.phase === 'in') { const q = cl((p - R.len + 0.6) / 0.6); dx = -56 * (1 - ease(q * 1.2)); lit = cl((q - 0.6) * 2.5); } else if (R.phase === 'play') { left = 1 - cl(R.s.b / R.s.beats); lit = 1; } else if (R.phase === 'out') { left = R.left; lit = R.won ? cl(1 - (R.beat - R.bEnd) * 5) : 1; }
    return [x1 + dx - (x1 - x0) * (1 - left), y, x1 + dx, x1 - x0, left, lit, x0 + dx];
  }
  function draw(dt) {
    if (R.phase === 'fast') { copy(R.ground); on(ctx); hurry(); fly(dt); return; }
    const at_ = place(), g = R.ground, x = Math.round(V.lx * V.dpr), y = Math.round(V.ly * V.dpr), w = R.back.width, h = R.back.height;
    // While the label lies still it hides most of the ground, so only what shows around it is copied.
    if (!at_.rest) copy(g); else { copy(g, 0, 0, 0, 0, g.width, y); copy(g, 0, y + h, 0, y + h, g.width, g.height - y - h); copy(g, 0, y, 0, y, x, h); copy(g, x + w, y, x + w, y, g.width - x - w, h); }
    on(ctx); top(); strip(); if (R.phase === 'out' && !R.won && burnt() > 0) ashes(); label(at_, x, y); fly(dt);
  }

  // Matches left, score, and whose turn it is.
  function top() {
    const run = R.run, y = V.top / 2, u = V.top / 60, pass = run.kind === 'pass', who = pass ? R.who : null;
    const max = run.max, n = pass ? who.lives : run.lives;
    if (max) at(12, y, () => {
      for (let i = 0; i < max; i++) { const x = 13 + i * 15; if (i < n) match(x, -19, 34, PI / 2, 1, 6); else { ln(`M${x},14 C${x - 2},2 ${x + 5},-4 ${x + 1},-15`, 4.5); if (i === n && R.phase === 'out' && !R.won) flame(x + 1, -13, 0.3 * (1 - cl((R.beat - R.bEnd) / 2)) + 0.01, clock); } }
      box(0, 0, max * 15 + 11, 23, 3, pass ? I[who.ink] : I.red); ln(`M6,16 H${max * 15 + 5}`, 3, I.pap);
    }, 0, u);
    const z = 1 + 0.35 * Math.max(0, 1 - R.bump * 4) * (R.won ? 1 : 0), cx = V.W / 2;
    at(cx, y + 13 * u, () => {
      if (pass) txt(who.name, 0, 0, 34, I[who.ink], { line: I.blk, lw: 8 });
      else if (run.list) txt(`${Math.min(run.n + (R.phase === 'out' ? 0 : 1), run.list.length)}/${run.list.length}`, 0, 0, 36, I.pap, { line: I.blk, lw: 9 });
      else txt(String(run.score), 0, 2, 44, I.pap, { line: I.blk, lw: 10 });
    }, 0, z * u);
    if (R.phase === 'out' && R.ev.bonus) at(118, y + 8, () => txt('+1 match', 0, 0, 23, I.yel, { f: 'K', a: 'left', line: I.blk, lw: 6 }), 0, pop((R.beat - R.bEnd) * 1.5) * 0.9 * u + 0.01);
  }
  function strip() {
    const [fx, y, hx, L, left, lit, tail] = fuse(), z = V.sh / 118, hot = R.phase === 'play' && left < 0.32, lost = R.phase === 'out' && !R.won, w = 12 * Math.max(0.75, z);
    if (hot && !calm.matches) { flat(0, V.sy, V.W, V.sh, tint('red', 0.16 + 0.14 * sin(clock * 22))); }
    at(hx, y, () => match(0, 0, L, PI, left, w)); at(tail, y, () => pinch(lost && left < 0.12 ? ease((R.beat - R.bEnd) * 2) : 0), hot ? sin(clock * 46) * 0.03 : 0, Math.max(0.62, z * 0.92));
    if (lit > 0.02) flame(fx, y - 2, (hot ? 0.98 : 0.8) * Math.max(0.6, z) * lit * (lost ? 1.25 : 1), clock);
  }
  // A lost label is left alone for a moment, burns, and leaves the matchbox showing.
  const burnt = () => cl(((R.beat - R.bEnd) / (R.b1 - R.bEnd) - 0.36) / 0.42);
  function ashes() {
    const max = R.run.max, n = R.who ? R.who.lives : R.run.lives, z = calm.matches ? 1 : 0.94 + 0.06 * pop(burnt() * 1.4);
    at(V.W / 2, V.ly + 270 * V.k, () => {
      txt('Phuss!', 0, max ? -66 : 24, 92, I.pap, { line: I.blk, lw: 20, sh: [6, 6, I.blk] });
      for (let i = 0; i < max; i++) { const x = (i - (max - 1) / 2) * 54; if (i < n) match(x, -14, 116, PI / 2, 1, 16); else { ln(`M${x},100 C${x - 9},66 ${x + 16},40 ${x + 3},0`, 13); if (i === n) for (let k = 0; k < 3; k++) { const u = (clock * 0.8 + k / 3) % 1; puff(x + 4 + 7 * sin(u * 7 + k), -10 - u * 42, 0.3 * (1 - u) + 0.05, I.pap, { lw: 6 }); } } }
    }, -0.05, V.k * z);
  }
  // The edge of the burn, part way up the label.
  function edge(q) { const y = 566 - q * 640, a = []; for (let i = 0; i <= 14; i++) a.push([-10 + i * 27.2, y + 15 * sin(i * 1.7 + R.cfg.seed % 7) + 8 * sin(i * 3.9 + q * 14)]); return a; }
  // Where the label is: x across, r turned, q how much of it has burnt.
  function place() {
    const p = R.beat - R.b0, still = calm.matches; let x = 0, r = 0, q = 0;
    if (R.phase === 'in' && !still) { const k = ease(p / 0.95); x = (1 - k) * V.W * 1.15 * R.side; r = (1 - k) * 0.3 * R.side; }
    if (R.phase === 'out') { const o = cl((R.beat - R.b1 + 0.55) / 0.55); if (R.won) { if (!still) { x = -o * o * V.W * 1.15 * R.side; r = -o * o * 0.25 * R.side; } } else q = burnt(); }
    return { p, x, r, q, rest: !x && !r && !q };
  }
  function label({ p, x, r, q, rest }, px, py) {
    if (q >= 1) return;
    ctx.save(); ctx.translate(V.lx + 180 * V.k + x, V.ly + 270 * V.k); ctx.rotate(r); ctx.scale(V.k, V.k); ctx.translate(-180, -270);
    const e = q ? edge(q) : null; if (e) { ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(372, -12); for (let i = e.length - 1; i >= 0; i--) ctx.lineTo(e[i][0], e[i][1]); ctx.closePath(); ctx.clip(); }
    flat(360, 7, 6, 540, 'rgba(0,0,0,.28)'); flat(6, 540, 354, 7, 'rgba(0,0,0,.28)');
    const lay = e => (rest ? copy(e, px, py) : ctx.drawImage(e, 0, 0, 360, 540)); lay(R.back); Label.front(ctx, R.cfg.id, R.s, clock); if (!plain) lay(V.dust); on(ctx);
    if (R.phase === 'in') intro(p);
    if (R.phase === 'out' && R.fresh.length) at(306, 42, () => { star(0, 0, 54, 43, 14, I.red, { lw: 4 }, calm.matches ? 0 : clock * 0.4); txt('New', 0, 4, 31, I.yel, { line: I.blk, lw: 7 }); txt('LABEL', 0, 22, 17, I.pap, { f: 'K' }); }, 0.14, pop((R.beat - R.bEnd) * 0.9) + 0.01);
    if (e) { on(ctx); const path = () => e.forEach((v, i) => (i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]))); ln(path, 34, 'rgba(23,17,13,.5)'); ln(path, 17, I.blk); ln(path, 5, I.org); }
    ctx.restore();
    if (e) { ctx.save(); ctx.translate(V.lx, V.ly); ctx.scale(V.k, V.k); on(ctx); for (let i = 1; i < e.length - 1; i += 2) flame(e[i][0], e[i][1] + 8, 0.62 + 0.3 * ((i * 7) % 5) / 5, clock + i); ctx.restore(); on(ctx); }
  }

  // Before the match is struck: the shout, the same in English, and a hand that shows how.
  function intro(p) {
    const m = LABELS[R.cfg.id], help = typeof m.help === 'function' ? m.help(R.s) : m.help, a = pop((p - 0.45) * 0.9), out = cl((p - R.len + 0.5) / 0.5), z = Math.max(0.001, a * (1 - out * out));
    if (p < 0.45) return; on(ctx); flat(8.7, 78.7, 342.6, 428.6, `rgba(23,17,13,${0.5 * cl((p - 0.45) * 3) * (1 - out)})`);
    at(180, lerp(286, 60, out * out), () => {
      star(0, 0, 176, 146, 20, I.yel, { lw: 5 }, calm.matches ? 0 : clock * 0.12); star(0, 0, 160, 133, 20, null, { lw: 2.2 }, calm.matches ? 0 : clock * 0.12);
      const tail = /[gjpqy]/.test(m.say) ? 11 : 0; txt(m.say, 0, -34 - tail, 72 - tail / 2, I.red, { max: 262, line: I.blk, lw: 15, sh: [4, 4, I.blk] }); const w = help.split(' '), two = help.length > 21;
      if (!two) txt(help, 0, 7 + tail * 0.6, 29, I.blk, { f: 'K', max: 256 });
      else { // break in the middle, or at a comma if one is close
        const cost = i => Math.abs(w.slice(0, i).join(' ').length - help.length / 2) - (w[i - 1].endsWith(',') ? 6 : 0); let cut = 1; for (let i = 2; i < w.length; i++) if (cost(i) < cost(cut)) cut = i;
        txt(w.slice(0, cut).join(' '), 0, 3 + tail * 0.6, 28, I.blk, { f: 'K', max: 256 }); txt(w.slice(cut).join(' '), 0, 30 + tail * 0.6, 28, I.blk, { f: 'K', max: 240 });
      }
      at(0, (two ? 79 : 66) + tail * 0.4, () => how(m.how, clock), 0, 0.86);
    }, -0.03 * (1 - out), z);
  }
  function how(k, t) {
    const F = (x, y, down = 0) => at(x, y + (1 - down) * 9, A.finger, 0, 0.92), ring = (r, a = 1) => ln(() => ctx.arc(0, 0, r, 0, 7), 4 * a + 0.5, I.red), arrow = (x, y, r) => at(x, y, () => poly([[14, 0], [-6, -12], [-6, 12]], I.red), r), u = (t * 1.3) % 1;
    if (k === 'tap') { if (u < 0.6) ring(8 + u * 40, 1 - u); F(0, 0, u < 0.3 ? 1 : 0); }
    if (k === 'mash') { const v = (t * 4.5) % 1; for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.4, q = 18 + v * 14; ln(`M${cos(a) * q},${sin(a) * q} L${cos(a) * (q + 10)},${sin(a) * (q + 10)}`, 4, I.red); } F(0, 0, v < 0.5 ? 1 : 0); }
    if (k === 'hold') { const v = (t * 0.7) % 1; ln(() => ctx.arc(0, 0, 24, 0, 7), 9); ln(() => ctx.arc(0, 0, 24, -PI / 2, -PI / 2 + v * 2 * PI), 5, I.red); F(0, 0, 1); }
    if (k === 'slide') { ln('M-70,0 H70', 9); ln('M-70,0 H70', 4, I.red); arrow(80, 0, 0); arrow(-80, 0, PI); F(sin(t * 4.2) * 54, 0, 1); }
    if (k === 'round') { ln(() => ctx.arc(0, 6, 34, 0, 5.2), 9); ln(() => ctx.arc(0, 6, 34, 0, 5.2), 4, I.red); arrow(34 * cos(5.2), 6 + 34 * sin(5.2), 5.2 + PI / 2); F(34 * cos(t * 5), 6 + 34 * sin(t * 5), 1); }
    if (k === 'draw') { for (const x of [-64, 0, 64]) { K.circ(x, x ? -10 : 14, 9, I.red); } const v = (t * 0.8) % 1, x = -64 + 128 * v; ln(`M-64,-10 L${Math.min(0, x)},${-10 + 24 * cl(v * 2)}${v > 0.5 ? ` L${x},${14 - 24 * (v * 2 - 1)}` : ''}`, 5, I.red); F(x, v < 0.5 ? -10 + 48 * v : 14 - 48 * (v - 0.5), 1); }
    if (k === 'slash') { const v = cl(((t * 0.9) % 1) * 1.8), x = -80 + 150 * ease(v); ln(`M-80,0 L${x},0`, 10); ln(`M-80,0 L${x},0`, 5, I.pap); F(x, 0, 1); }
    if (k === 'pull') { const v = (t * 0.8) % 1, y = -20 + 44 * cl(v * 1.8); ln(`M0,-24 V${y}`, 5, I.red, [7, 8]); if (v < 0.72) F(0, y, 1); else arrow(0, -20 - (v - 0.72) * 60, -PI / 2); }
    if (k === 'kick') { const v = (t * 1.5) % 1; ln('M0,-28 V22', 9); ln('M0,-28 V22', 4, I.red); arrow(0, 30, PI / 2); F(0, -26 + 52 * ease(v * 1.5), 1); }
    if (k === 'none') { F(-8, 0, 0); ln(() => { ctx.arc(8, 16, 36, 0, 7); ctx.moveTo(-17, -9); ctx.lineTo(33, 41); }, 12); ln(() => { ctx.arc(8, 16, 36, 0, 7); ctx.moveTo(-17, -9); ctx.lineTo(33, 41); }, 7, I.red); }
  }

  // Every few labels the tabla speeds up.
  function hurry() {
    const p = R.beat - R.b0, W = V.W, H = V.H, q = ease(p * 1.4), step = Math.round((Core.speedAt(R.run.n) - 1) / 0.09), word = R.run.kind === 'endless' ? FAST[Math.min(FAST.length - 1, step - 1)] : 'Tez!', t = calm.matches ? 0 : clock, u = Math.min(W / 390, H / 760);
    ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H * 0.52, q * Math.hypot(W, H) * 0.6 + 1, 0, 7); ctx.clip(); flat(0, 0, W, H, I.yel); rays(W / 2, H * 0.52, 18, I.org, Math.hypot(W, H), t * 0.7);
    for (let i = 0; i < 9; i++) { const y = H * (0.36 + i * 0.045), x = W * (((t * 1.9 + i * 0.37) % 1.4) - 0.3); ln(`M${x},${y} h${W * (0.14 + 0.05 * (i % 3))}`, 5, I.pap); }
    const run = R.beat * PI * 2; at(W / 2, H * 0.61 - (calm.matches ? 0 : Math.abs(sin(run))) * 20 * u, () => A.rooster(clock * 1.6, 1, calm.matches ? 0 : run), -0.14 + (calm.matches ? 0 : sin(run) * 0.045), 1.22 * u); ctx.restore();
    at(W / 2, H * 0.235, () => { txt(word, 0, 0, 104, I.red, { max: W / u - 40, line: I.blk, lw: 21, sh: [6, 6, I.blk] }); txt('Faster!', 0, 42, 34, I.blk, { f: 'K' }); }, -0.07, Math.max(0.01, pop(p * 0.9)) * u);
  }

  // ---- Fingers -------------------------------------------------------------------------------
  const fingers = new Map(); let lead = null;
  const spot = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left - V.lx) / V.k, (e.clientY - b.top - V.ly) / V.k]; };
  const send = (k, p) => { if (R && R.phase === 'play' && !held) G.touch(R.s, k, p[0], p[1]); };
  cv.addEventListener('pointerdown', e => { if (mode !== 'run' || e.button > 0) return; e.preventDefault(); Sound.boot(); const p = spot(e); if (lead !== null && lead !== e.pointerId && LATE[LABELS[R.cfg.id].how]) send('up', p); lead = e.pointerId; fingers.set(e.pointerId, p); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine without */ } send('down', p); });
  cv.addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) { if (e.pointerType === 'mouse' && R && LABELS[R.cfg.id].how === 'slide') send('move', spot(e)); return; } const all = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const v of all.length ? all : [e]) { const p = spot(v); fingers.set(e.pointerId, p); if (e.pointerId === lead) send('move', p); } });
  const lift = e => { if (!fingers.has(e.pointerId)) return; const p = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (e.pointerId === lead) { lead = null; send('up', p); } };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault());

  // ---- The clock --------------------------------------------------------------------------------
  function frame(now) {
    requestAnimationFrame(frame); const ms = now - last; last = now; if (!V || held || mode === 'menu') return;
    const dt = cl(ms / 1000, 0, 0.1); clock += dt; pace(ms); ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); mode === 'home' ? cover(dt) : play(dt);
  }
  function pause() { if (mode !== 'run' || held) return; held = true; Sound.hush(); fingers.clear(); lead = null; hooks.pause(); }
  // A paused label starts again from its shout, exactly as it was dealt.
  function resume() { if (!held) return; held = false; last = performance.now(); settle = 4; Sound.boot(); if (R.phase === 'in' || R.phase === 'play') { R.beat = Math.ceil(R.beat); deal(true); } }
  function home() { R = null; held = false; mode = 'home'; art = {}; reset(); bits = []; turnkey(false); Sound.hush(); document.body.style.background = I.red; if (V) measure(); }
  function menu() { mode = 'menu'; }
  function start() { new ResizeObserver(measure).observe(el); measure(); requestAnimationFrame(t => { last = t; frame(t); }); }

  root.Stage = { hooks, start, begin, carry, pause, resume, home, menu, strikeable, get run() { return R; }, get mode() { return mode; }, get held() { return held; }, get view() { return V; }, get sharp() { return sharp; } };
})(self);
