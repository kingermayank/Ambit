// A player with human limits: it sees things late, its aim shakes, and its
// finger has a top speed. `node test/bots.js` prints how often it wins each
// reel at four speeds, and how long whole runs last for four kinds of player.
// That is how the game is tuned. It fails if any run would never end.
const G = require('../js/games.js');

// Each plan is a generator. It yields what the finger does next:
//   ['wait',sec] ['tap',x,y] ['go',x,y,pxPerSec,stop] ['down'] ['up'] ['until',fn]
function plans(s, r) {
  const n = sd => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * sd; };
  const react = () => 0.24 + r() * 0.16;
  // One quick stroke from the middle of the screen.
  function* flick(dx, dy) { yield ['go', 180 - dx / 2, 300 - dy / 2, 2600]; yield ['down']; yield ['go', 180 + dx / 2, 300 + dy / 2, 1100]; yield ['up']; }
  return {
    *papa() {
      yield ['wait', react()];
      for (;;) { yield ['down']; yield ['until', () => s.eye > 0]; yield ['wait', react()]; yield ['up']; yield ['until', () => s.eye === 0]; yield ['wait', react() * 0.8]; }
    },
    *snooze() {
      yield ['wait', react()]; let at = { x: 180, y: 300 };
      for (;;) { let a; yield ['until', () => (a = s.list.filter(a => a.left && a.off < 0 && s.b >= a.t).sort((p, q) => G.dist(at.x, at.y, p.x, p.y) - G.dist(at.x, at.y, q.x, q.y))[0])]; at = a; yield ['wait', 0.1]; yield ['tap', a.x + n(9), a.y + n(9)]; yield ['wait', 0.2 + r() * 0.1]; }
    },
    *pair() {
      for (let i = 0; i < s.line.length; i++) { yield ['until', () => s.i >= i && s.b > s.t0 + i * s.dur + 0.1]; yield ['wait', react() + 0.08]; if (s.line[i].old !== r() < 0.012) yield* flick(n(8), 100); }
    },
    *morning() { yield ['wait', react() + 0.2]; for (const p of s.list.filter(p => p.gm)) { yield ['tap', p.x + n(9), p.y + n(9)]; yield ['wait', 0.3 + r() * 0.12]; } },
    *otp() {
      yield ['until', () => s.b * s.sec > 0.75 + r() * 0.2]; const c = r() < 0.03 ? s.code.slice(0, 3) + (+s.code[3] + 1) % 10 : s.code;
      for (const d of c) { const k = s.keys.find(k => k.d === d); yield ['wait', 0.24 + r() * 0.12 + (s.lv === 3 ? 0.14 : 0)]; yield ['tap', k.x + n(8), k.y + n(7)]; }
    },
    *charger() {
      const X = a => 180 + a / 62 * 150; yield ['wait', react()]; yield ['go', X(s.a), 420, 900]; yield ['down'];
      yield ['go', X(s.a < 0 ? 62 : -62), 420, 330, () => s.q > 0.35]; yield ['wait', 0.12]; for (;;) { yield ['go', X(s.goal + n(s.tol * 0.3)), 420, 240]; yield ['wait', 0.25]; }
    },
    *group() {
      yield ['wait', react() + 0.25 + 0.1 * s.lv]; const m = s.list.find(m => m.kind === 'meme');
      for (;;) { yield ['go', 262 + n(10), m.y + m.h * 0.5 + n(10), 1600]; yield ['down']; let y = 0; for (let i = 0; i < 12; i++) { y = m.y + m.h * 0.5; yield ['go', 262, y + n(6), 700]; yield ['wait', 0.09]; } yield ['up']; }
    },
    *stalk() { yield ['wait', 99]; },
    *proxy() { for (let i = 0; i < s.calls.length; i++) { yield ['until', () => s.i >= i]; const mine = s.at.includes(i) !== r() < 0.008; if (mine) { yield ['wait', react() + 0.05]; yield ['tap', 180, 440]; } } },
    *submit() {
      yield ['wait', react() + 0.1];
      for (let i = s.list.length - 1; i >= 0; i--) { const p = s.list[i]; while (!p.off) { yield ['tap', p.x + (p.left ? -1 : 1) * (p.w / 2 - 20) + n(8), p.y - p.h / 2 + 20 + n(8)]; yield ['wait', 0.27 + r() * 0.12]; } }
      while (!s.sent) { const y = s.by; yield ['wait', 0.14]; yield ['tap', s.bx + n(14), y + n(8)]; yield ['wait', 0.2]; }
    },
    *lecture() { yield ['wait', react()]; for (;;) { yield ['until', () => s.q > 0.3]; yield ['wait', 0.06 + r() * 0.08]; yield* flick(n(8), -110); yield ['wait', 0.07]; } },
    *selfie() { yield ['until', () => s.b > 0.1 && !s.mask]; yield ['wait', react() + 0.05]; yield ['tap', 180, 480]; },
    *kursi() {
      while (s.k < s.n) {
        yield ['until', () => !s.drop]; yield ['wait', 0.2]; let last = s.x; const off = n(0.05) * 124 * s.w / s.sec;
        yield ['until', () => { const a = last, b = s.x; last = b; return (a - s.cx - off) * (b - s.cx - off) <= 0 && a !== b; }]; yield ['tap', 180, 300]; yield ['wait', 0.05];
      }
    },
    *bite() { yield ['wait', react()]; for (;;) { let h; yield ['until', () => (h = s.list.filter(h => !h.off && h.q > 0.16).sort((a, b) => b.q - a.q)[0])]; yield ['wait', 0.13]; yield ['tap', h.x + n(11), h.y + n(11)]; yield ['wait', 0.2 + r() * 0.1]; } },
    *flags() { for (const c of s.cards) { yield ['wait', 0.5 + r() * 0.3]; const wrong = r() < 0.012; yield* flick(c.red !== wrong ? -120 : 120, n(8)); } },
    *reel() { yield ['wait', react()]; while (s.i < s.seq.length) { yield ['wait', 0.13 + r() * 0.1]; const d = r() < 0.03 ? (s.seq[s.i] + 1) % 4 : s.seq[s.i]; yield* flick([100, 0, -100, 0][d] + n(6), [0, 100, 0, -100][d] + n(6)); } },
    *ticket() { for (;;) { let c; yield ['until', () => (c = s.list.find(c => c.on && !c.off))]; yield ['wait', react() + 0.1]; yield ['tap', c.x + n(8), c.y + n(8)]; yield ['wait', 0.1]; } },
    *gaddha() {
      yield ['wait', react() * 0.5]; yield ['down'];
      for (let i = 0; i < s.rows.length; i++) { const w = s.rows[i]; yield ['until', () => s.past >= i && s.b > w.t - s.fall + 0.25 / s.sec]; yield ['wait', react() * 0.6]; const l = w.open.slice().sort((a, b) => Math.abs(G.LANES[a] - s.x) - Math.abs(G.LANES[b] - s.x))[0]; yield ['go', G.LANES[l] + n(8), 440, 850]; }
      yield ['wait', 9];
    },
    *bargain() { yield ['wait', react()]; while (s.price > s.hi) { yield ['tap', 180, 430]; yield ['wait', s.price - s.hi > s.cut * 2 ? 0.15 + r() * 0.04 : 0.2 + r() * 0.12]; } if (r() < 0.05) yield ['tap', 180, 430]; },
    *scan() { yield ['wait', react()]; yield ['go', 180, 430, 2000]; yield ['down']; let fx = 180, fy = 430; for (;;) { const ex = s.qx - s.x + n(5), ey = s.qy - s.y + n(5); fx += ex / 1.15; fy += ey / 1.15; yield ['go', fx, fy, 520]; yield ['wait', 0.05]; } },
  }[s.id]();
}

// Drives one plan. `send(kind,x,y)` delivers the touches, so the same bot also plays the real page.
function driver(s, r, send) {
  const plan = plans(s, r), f = { x: 180, y: 300, on: false }; let cur = null, left = 0, done = false;
  const next = () => { const v = plan.next(); if (v.done) { done = true; return; } cur = v.value; left = cur[0] === 'wait' ? cur[1] : 0; };
  next();
  return dt => {
    let time = dt, guard = 0;
    while (!done && time > 0 && guard++ < 40) {
      const k = cur[0];
      if (k === 'wait') { if (left > time) { left -= time; return; } time -= left; next(); }
      else if (k === 'until') { if (!cur[1]()) return; next(); }
      else if (k === 'tap') { f.x = cur[1]; f.y = cur[2]; send('down', f.x, f.y); send('up', f.x, f.y); next(); }
      else if (k === 'down') { f.on = true; send('down', f.x, f.y); next(); }
      else if (k === 'up') { f.on = false; send('up', f.x, f.y); next(); }
      else if (k === 'go') {
        const d = G.dist(f.x, f.y, cur[1], cur[2]), m = cur[3] * time;
        if (cur[4] && cur[4]()) { next(); continue; }
        if (d <= m) { f.x = cur[1]; f.y = cur[2]; time -= d / cur[3]; if (f.on) send('move', f.x, f.y); next(); }
        else { f.x += (cur[1] - f.x) * m / d; f.y += (cur[2] - f.y) * m / d; if (f.on) send('move', f.x, f.y); return; }
      }
    }
  };
}

function round(id, lv, speed, r, rush) {
  const sec = 60 / 126 / speed, s = G.make(id, r, lv, sec, rush), go = driver(s, r, (k, x, y) => G.touch(s, k, x, y));
  while (!s.end) { go(1 / 60); if (!s.end) G.tick(s, 1 / 60 / sec); }
  return s;
}

// Whole runs of the feed. The bot above is as quick as an expert; other people are slower,
// and now and then they freeze, misread the reel or touch the wrong thing.
const PEOPLE = [['newcomer', 1.75, 0.13], ['typical', 1.4, 0.06], ['good', 1.15, 0.03], ['expert', 1, 0.01]];
function feed(seed, slow, lapse, cap = 400) {
  const C = require('../js/core.js'), run = C.start('endless', { seed }), r = G.rng(seed * 7 + 1); let secs = 0;
  while (!run.over && run.n < cap) {
    const c = C.next(run), sec = 60 / 126 / c.speed, s = G.make(c.id, G.rng(c.seed), c.lv, sec, c.rush), send = (k, x, y) => G.touch(s, k, x, y), go = driver(s, r, send), q = r(); let lost = q < lapse ? 1.2 : 0;
    if (q < lapse * 0.2) { send('down', 60 + r() * 240, 120 + r() * 380); send('up', 180, 300); }
    while (!s.end) { if (lost > 0) lost -= 1 / 60; else go(1 / 60 / slow); if (!s.end) G.tick(s, 1 / 60 / sec); }
    const won = s.end === 'win', ev = C.book(run, won); secs += (run.n < 12 ? 2 : 1.3) + s.b * sec + (won ? 1.2 : 2.1) + (ev.faster ? 2 : 0);
  }
  return { reels: run.n, secs };
}

module.exports = { driver, round, feed, PEOPLE };

if (require.main === module) {
  const N = +process.argv[2] || 400, sets = [[1, 1], [2, 1.35], [3, 1.7], [3, 2.2]], tot = sets.map(() => 0), ids = Object.keys(G.RULES);
  console.log('reel        ' + sets.map(([l, s]) => `level ${l} ×${s}`.padStart(14)).join('') + '   seconds to win, first and last');
  for (const id of ids) {
    const t = sets.map(() => 0), w = sets.map(() => 0);
    const row = sets.map(([lv, sp], i) => {
      const r = G.rng(lv * 1000 + i); for (let j = 0; j < N; j++) { const s = round(id, lv, sp, r); if (s.end === 'win') { w[i]++; t[i] += s.b * s.sec; } }
      tot[i] += w[i] / N; return `${Math.round(w[i] / N * 100)}%`.padStart(14);
    });
    console.log(id.padEnd(12) + row.join('') + `   ${(t[0] / w[0]).toFixed(1)}  ${(t[3] / w[3]).toFixed(1)}`);
  }
  console.log('average     ' + tot.map(t => `${Math.round(t / ids.length * 100)}%`.padStart(14)).join(''));
  console.log('\nwhole runs    reels: shortest tenth, half, longest tenth   minutes: half');
  for (const [who, slow, lapse] of PEOPLE) {
    const M = Math.min(200, N), all = Array.from({ length: M }, (_, i) => feed(i + 1, slow, lapse)), n = all.map(a => a.reels).sort((a, b) => a - b), t = all.map(a => a.secs).sort((a, b) => a - b), at = (a, q) => a[Math.floor(M * q)];
    console.log(who.padEnd(12), [0.1, 0.5, 0.9].map(q => String(at(n, q)).padStart(9)).join(''), (at(t, 0.5) / 60).toFixed(1).padStart(28)); if (n[M - 1] >= 400) { console.log(`FAILED: ${who} runs never end`); process.exitCode = 1; }
  }
}
