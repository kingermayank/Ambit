// A player with human limits: it sees things late, its aim shakes, and its
// finger has a top speed. `node test/bots.js` prints how often it wins each
// game at four speeds, which is how the games are tuned.
const G = require('../js/games.js');

// Each plan is a generator. It yields what the finger does next:
//   ['wait',sec] ['tap',x,y] ['go',x,y,pxPerSec] ['down'] ['up'] ['until',fn]
function plans(s, r) {
  const n = sd => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * sd; };
  const react = () => 0.24 + r() * 0.16;
  const near = (from, list) => { const out = []; let p = from; list = list.slice(); while (list.length) { list.sort((a, b) => G.dist(p.x, p.y, a.x, a.y) - G.dist(p.x, p.y, b.x, b.y)); p = list.shift(); out.push(p); } return out; };
  return {
    *seeti() { yield ['until', () => s.blown === s.n]; yield ['wait', react()]; yield ['tap', 180, 400]; },
    *macchar() {
      yield ['wait', react()];
      for (let g; (g = s.bugs.find(g => !g.hit));) { const x = g.x, y = g.y; yield ['wait', 0.11]; yield ['tap', x + n(9), y + n(9)]; yield ['wait', 0.26 + r() * 0.12]; }
    },
    *batti() {
      yield ['wait', react()]; yield ['down'];
      const spots = near({ x: 180, y: 300 }, [[90, 190], [270, 190], [90, 300], [270, 300], [90, 410], [270, 410], [180, 200], [180, 430]].map(p => ({ x: p[0], y: p[1] })));
      for (const p of spots) { if (G.dist(s.x, s.y, s.cx, s.cy) < s.R + 14) break; yield ['go', p.x, p.y, 620, () => G.dist(s.x, s.y, s.cx, s.cy) < s.R + 14]; }
      yield ['wait', 0.2]; yield ['go', s.cx + n(6), s.cy + n(6), 500]; yield ['wait', 3];
    },
    *antenna() {
      const X = a => 180 + a / 68 * 150;
      yield ['wait', react()]; yield ['go', X(s.a), 420, 900]; yield ['down'];
      yield ['go', X(s.a < 0 ? 68 : -68), 420, 330, () => s.q > 0.35]; yield ['wait', 0.12];
      for (;;) { yield ['go', X(s.goal + n(s.tol * 0.3)), 420, 240]; yield ['wait', 0.25]; }
    },
    *cricket() { yield ['until', () => s.b >= s.hit + n(0.045) / s.sec - 0.01]; yield ['tap', 180, 400]; },
    *chappal() {
      yield ['down'];
      for (let k = 0; k < s.times.length; k++) {
        yield ['until', () => s.next > k]; yield ['wait', react()];
        const hot = s.air.filter(a => !a.past).map(a => a.lane), free = [0, 1, 2].filter(l => !hot.includes(l)).sort((a, b) => Math.abs(a - s.lane) - Math.abs(b - s.lane));
        yield ['go', 80 + free[0] * 100, 430, 900];
      }
      yield ['wait', 9];
    },
    *horn() { yield ['wait', react()]; for (;;) { yield ['tap', 100, 400]; yield ['wait', 0.17 + r() * 0.05]; } },
    *golgappa() {
      yield ['down'];
      for (const g of s.list) { yield ['until', () => s.b >= g.b]; yield ['wait', react() * 0.8]; yield ['go', g.x + n(7), 430, 1000]; yield ['until', () => g.gone]; }
    },
    *chai() {
      yield ['wait', react()]; yield ['go', 180, 300, 2000]; yield ['down'];
      const aim = (s.lo + s.hi) / 2 - s.rate * 0.3 + n(0.045) / s.sec * s.rate;
      yield ['until', () => s.fill >= aim]; yield ['up']; yield ['wait', 0.5 * s.sec + 0.2];
      while (s.fill < s.lo) { yield ['down']; yield ['wait', 0.35 * s.sec]; yield ['up']; yield ['wait', 0.6 * s.sec]; }
    },
    *jalebi() {
      yield ['wait', react()]; yield ['go', 260, 312, 2000]; yield ['down'];
      for (let a = 0; ; a += 0.42) yield ['go', 180 + 78 * Math.cos(a) + n(5), 312 + 78 * Math.sin(a) + n(5), 980];
    },
    *chhutta() {
      yield ['wait', 0.75 + r() * 0.7 + s.lv * 0.12];
      const c = s.coins; let best = null;
      for (let m = 1; m < 1 << c.length; m++) { const set = c.filter((_, i) => m >> i & 1); if (set.reduce((a, k) => a + k.v, 0) === s.price && (!best || set.length < best.length)) best = set; }
      for (const k of best) { yield ['tap', k.x + n(6), k.y + n(6)]; yield ['wait', 0.26 + r() * 0.1]; }
    },
    *rumaal() {
      yield ['until', () => s.bus < 0.04]; yield ['wait', 0.35 + r() * 0.35];
      if (s.seats.some(k => k.late)) yield ['until', () => s.pop > 0.6 || r() < 0.004]; yield ['wait', 0.15];
      const k = s.seats[r() < 0.02 ? 0 : s.empty]; yield ['tap', k.x + n(8), k.y + n(8)];
    },
    *patang() {
      yield ['wait', react()];
      for (;;) {
        const riv = s.kites.filter(k => !k.own && !k.cut).sort((a, b) => a.x - b.x); if (!riv.length) return;
        const at = (k, y) => k.x + (k.ax - k.x) * (y - k.y - 30) / (505 - k.y - 30), y = 380 + n(18), l = at(riv[0], y), h = at(riv[riv.length - 1], y);
        yield ['go', l - 30, y, 1600]; yield ['down']; yield ['go', h + 34, y + n(10), 1100]; yield ['up']; yield ['wait', 0.12];
      }
    },
    *kolam() {
      yield ['wait', react() + 0.1]; const p = near({ x: 0, y: 0 }, s.dots);
      yield ['go', p[0].x + n(5), p[0].y + n(5), 1500]; yield ['down'];
      for (const q of p) yield ['go', q.x + n(6), q.y + n(6), 560];
    },
    *diya() {
      yield ['wait', react()]; yield ['down'];
      for (let k; (k = near({ x: s.x, y: s.y }, s.lamps.filter(k => !k.lit))[0]);) yield ['go', k.x + n(6), k.y - 10 + n(6), 640];
    },
    *dhol() { yield ['wait', react()]; for (;;) { const k = r() < 0.03 ? 1 - s.seq[s.n] : s.seq[s.n]; yield ['tap', k ? 270 : 90, 330]; yield ['wait', 0.2 + r() * 0.08]; } },
    *aam() {
      yield ['wait', react()];
      for (;;) {
        yield ['until', () => !s.shot];
        // Work out the pull that lands on the mango, then shake it a little.
        const T = 0.62, vx = (s.mx - 180) / T, vy = (s.my - 408 - 150 * T * T) / T; let px = -vx / 7, py = -vy / 7; const e = 0.05;
        px *= 1 + n(e); py *= 1 + n(e); px += n(2);
        yield ['go', 180, 380, 2500]; yield ['down']; yield ['go', 180 + px, 380 + py, 420]; yield ['wait', 0.18]; yield ['up']; yield ['wait', 0.1];
      }
    },
    *statue() { yield ['wait', 99]; },
    *dabba() {
      for (;;) {
        yield ['until', () => !s.drop]; let last = s.x; yield ['wait', 0.02]; const off = n(0.036) * 96 * s.w / s.sec;
        yield ['until', () => { const a = last, b = s.x; last = b; return (a - 180 - off) * (b - 180 - off) <= 0 && a !== b; }]; yield ['tap', 180, 300]; yield ['wait', 0.05];
      }
    },
    *scooter() { yield ['wait', react()]; for (;;) { yield ['go', 180, 300, 2200]; yield ['down']; yield ['go', 180, 390, 900]; yield ['up']; yield ['wait', 0.1 + r() * 0.06]; } },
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

function round(id, lv, speed, r) {
  const sec = 60 / 126 / speed, s = G.make(id, r, lv, sec), go = driver(s, r, (k, x, y) => G.touch(s, k, x, y));
  while (!s.end) { go(1 / 60); if (!s.end) G.tick(s, 1 / 60 / sec); }
  return s;
}

module.exports = { driver, round };

if (require.main === module) {
  const N = +process.argv[2] || 400, sets = [[1, 1], [2, 1.35], [3, 1.7], [3, 2.2]], tot = sets.map(() => 0);
  console.log('game        ' + sets.map(([l, s]) => `level ${l} ×${s}`.padStart(14)).join('') + '   seconds to win at ×1');
  for (const id in G.RULES) {
    let t = 0, w = 0;
    const row = sets.map(([lv, sp], i) => {
      const r = G.rng(lv * 1000 + i); let k = 0;
      for (let j = 0; j < N; j++) { const s = round(id, lv, sp, r); if (s.end === 'win') { k++; if (!i) { t += s.b * s.sec; w++; } } }
      tot[i] += k / N; return `${Math.round(k / N * 100)}%`.padStart(14);
    });
    console.log(id.padEnd(12) + row.join('') + '   ' + (t / w).toFixed(1));
  }
  console.log('average     ' + tot.map(t => `${Math.round(t / 20 * 100)}%`.padStart(14)).join(''));
}
