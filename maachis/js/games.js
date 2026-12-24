// The rules of the twenty games. No drawing and no page code in here, so the
// tests can play thousands of rounds without a browser.
//
// Every game lives on a 360×540 label, and time is counted in beats of the tabla.
//   beats           how long the match burns: a number, or a function of the state
//   make(r,lv,sec)  a new round. r() is random 0..1, lv is 1..3, sec is seconds per beat
//   step(s,d)       runs every frame; d is the beats since the last one
//   down/move/up    the finger, in label coordinates
//   over(s)         the match has burnt out: return true if that is a win
// A round ends early when it calls win(s) or lose(s). fx(s,name) asks for a sound.
(function (root) {
  'use strict';
  const W = 360, H = 540;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  function rng(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const btw = (r, a, b) => a + (b - a) * r();
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  const fx = (s, n) => s.fx.push(n);
  const finish = (s, how) => { if (!s.end) { s.end = how; s.eb = 0; } };
  const win = s => finish(s, 'win');
  const lose = s => finish(s, 'lose');

  // Tapping games ask for a steady rate, so they stay possible as the tempo climbs.
  const quota = (perSec, beats, sec, least) => Math.max(least, Math.round(perSec * beats * sec * 0.78));
  // A timing window in beats that never gets shorter than a human reflex.
  const slack = (beats, secs, sec) => Math.max(beats, secs / sec);

  // Do the segments a-b and c-d cross?
  function cross(ax, ay, bx, by, cx, cy, dx, dy) {
    const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
    return o(ax, ay, bx, by, cx, cy) * o(ax, ay, bx, by, dx, dy) < 0 && o(cx, cy, dx, dy, ax, ay) * o(cx, cy, dx, dy, bx, by) < 0;
  }

  const RULES = {
    // ---- Ghar -------------------------------------------------------------
    seeti: {
      beats: s => s.t[s.n] + 0.6,
      make(r, lv) {
        const n = lv === 1 ? 2 : lv === 2 ? 3 : pick(r, [3, 4]), t = [];
        for (let i = 0, at = 1.3; i <= n; i++) { t.push(at); at += btw(r, 1.5, 2.1); }
        return { n, t, blown: 0 };
      },
      step(s) {
        const k = s.t.filter(t => t <= s.b).length;
        if (k > s.blown) { s.blown = k; s.at = s.b; fx(s, 'seeti'); if (k > s.n) lose(s); }
      },
      down(s) { s.off = true; fx(s, 'click'); s.blown === s.n ? win(s) : lose(s); },
    },
    macchar: {
      beats: 8,
      make(r, lv, sec) {
        const bugs = [], n = Math.min(lv + 1, Math.floor(8 * sec * 0.8 / 0.42)), slow = Math.min(1, sec / 0.3);
        for (let i = 0; i < n; i++) bugs.push({ cx: btw(r, 110, 250), cy: btw(r, 180, 330), ax: btw(r, 50, 80), ay: btw(r, 30, 60), p: r() * 6, q: r() * 6, f: btw(r, 0.55, 0.8) * (1 + lv * 0.12) * slow });
        return { bugs };
      },
      step(s) {
        for (const g of s.bugs) if (!g.hit) {
          g.x = clamp(g.cx + g.ax * Math.sin(s.b * g.f + g.p) + 9 * Math.sin(s.b * 5 + g.q), 40, 320);
          g.y = clamp(g.cy + g.ay * Math.cos(s.b * g.f * 1.4 + g.q) + 7 * Math.cos(s.b * 6 + g.p), 125, 400);
        }
      },
      down(s, x, y) {
        s.swat = { x, y, b: s.b };
        let best = null, bd = 46;
        for (const g of s.bugs) if (!g.hit && dist(x, y, g.x, g.y) < bd) { best = g; bd = dist(x, y, g.x, g.y); }
        if (best) { best.hit = s.b; fx(s, 'zap'); if (s.bugs.every(g => g.hit)) win(s); } else fx(s, 'whoosh');
      },
    },
    batti: {
      beats: 10,
      make(r, lv) {
        const cells = [];
        for (let i = 0; i < 12; i++) cells.push([78 + (i % 3) * 102, 158 + Math.floor(i / 3) * 96]);
        const far = shuffle(r, cells.filter(p => dist(p[0], p[1], 180, 300) > 110));
        const c = far.pop(), rest = shuffle(r, cells.filter(p => p !== c));
        const things = shuffle(r, ['ghadi', 'matka', 'radio', 'chhata', 'billi', 'kitab', 'gend']).slice(0, 5 + (lv > 1 ? 1 : 0) + (lv > 2 ? 1 : 0));
        if (!things.includes('billi')) things[0] = 'billi';
        return { cx: c[0], cy: c[1], things: things.map((k, i) => ({ k, x: rest[i][0], y: rest[i][1] })), x: 180, y: 300, tx: 180, ty: 300, R: [80, 68, 58][lv - 1], hold: 0 };
      },
      step(s, d) {
        const k = Math.min(1, d * 14);
        s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k;
        s.hold = dist(s.x, s.y, s.cx, s.cy) < 40 ? s.hold + d : 0;
        if (s.hold > 0.5) { fx(s, 'strike'); win(s); }
      },
      down(s, x, y) { s.tx = x; s.ty = y; }, move(s, x, y) { s.tx = x; s.ty = y; },
    },
    antenna: {
      beats: 10,
      make(r, lv) {
        const a = (r() < 0.5 ? -1 : 1) * btw(r, 32, 60);
        let g; do g = btw(r, -58, 58); while (Math.abs(g - a) < 38);
        return { a, goal: g, g0: g, lv, tol: [12, 9.5, 8][lv - 1], hold: 0, q: 0 };
      },
      step(s, d) {
        if (s.lv > 2) s.goal = s.g0 + 9 * Math.sin(s.b * 0.8);
        const e = Math.abs(s.a - s.goal);
        s.q = clamp(1 - (e - s.tol * 0.6) / 42, 0, 1);
        s.hold = e < s.tol ? s.hold + d : 0;
        if (s.hold > slack(0.8, 0.3, s.sec)) win(s);
      },
      down(s, x) { s.a = clamp((x - 180) / 150, -1, 1) * 68; }, move(s, x) { s.a = clamp((x - 180) / 150, -1, 1) * 68; },
    },

    // ---- Gali -------------------------------------------------------------
    cricket: {
      beats: s => s.hit + 1.4,
      make(r, lv, sec) {
        const go = btw(r, 1, 2.2), fly = [2.3, 1.9, 1.6][lv - 1] * (lv > 1 && r() < 0.35 ? 1.4 : 1);
        return { go, fly, hit: go + fly, tol: slack([0.36, 0.3, 0.26][lv - 1], 0.12, sec), t: 0 };
      },
      step(s) {
        s.t = (s.b - s.go) / s.fly;
        if (!s.thrown && s.t >= 0) { s.thrown = true; fx(s, 'whoosh'); }
        if (s.b > s.hit + s.tol) { fx(s, 'wicket'); lose(s); }
      },
      down(s) {
        if (s.swung !== undefined) return;
        s.swung = s.b;
        if (Math.abs(s.b - s.hit) <= s.tol) { fx(s, 'bat'); win(s); } else fx(s, 'whoosh');
      },
    },
    chappal: {
      beats: 8,
      make(r, lv, sec) {
        const fly = slack([1.75, 1.6, 1.5][lv - 1], 0.62, sec), n = Math.min(lv === 1 ? 3 : 4, Math.floor((7.3 - fly) / (0.45 / sec) + 0.4)), gap = (7.3 - fly) / (n - 0.4);
        return { lv, fly, lane: 1, x: 180, air: [], next: 0, times: Array.from({ length: n }, (_, i) => 0.6 + i * gap), side: r() < 0.5 ? -1 : 1 };
      },
      step(s, d) {
        s.x += (80 + s.lane * 100 - s.x) * Math.min(1, d * 10);
        while (s.next < s.times.length && s.b >= s.times[s.next]) {
          s.air.push({ lane: s.lane, b: s.b });
          if (s.lv > 2 && s.next % 2) { const o = s.lane === 1 ? 1 + s.side : 1; s.air.push({ lane: o, b: s.b }); s.side = -s.side; }
          s.threw = s.b; s.next++; fx(s, 'whoosh');
        }
        for (const k of s.air) {
          k.t = (s.b - k.b) / s.fly;
          if (!k.past && k.t >= 0.88) { k.past = true; if (Math.abs(80 + k.lane * 100 - s.x) < 46) { k.bonk = true; fx(s, 'bonk'); lose(s); } else fx(s, 'slap'); }
        }
      },
      down(s, x) { s.lane = clamp(Math.floor((x - 30) / 100), 0, 2); }, move(s, x) { s.lane = clamp(Math.floor((x - 30) / 100), 0, 2); },
      over: () => true,
    },
    horn: {
      beats: 8,
      make: (r, lv, sec) => ({ need: quota([2.3, 2.8, 3.3][lv - 1], 8, sec, 4), n: 0, hit: -9 }),
      down(s) { s.n++; s.hit = s.b; fx(s, 'horn'); if (s.n >= s.need) win(s); },
    },
    golgappa: {
      beats: s => s.list[s.list.length - 1].b + s.fall + 0.5,
      make(r, lv, sec) {
        const fall = slack(2.3, 0.7, sec), gap = slack([1.75, 1.45, 1.25][lv - 1], 0.42, sec), n = Math.min(lv + 2, Math.floor((8.4 - fall) / gap) + 1), list = [];
        for (let i = 0, x = 180; i < n; i++) {
          let nx; do nx = btw(r, 62, 298); while (Math.abs(nx - x) > 165 || Math.abs(nx - x) < 45);
          x = nx; list.push({ x, b: 0.4 + i * gap });
        }
        return { list, fall, x: 180, tx: 180, ate: 0, w: [48, 44, 40][lv - 1] };
      },
      step(s, d) {
        s.x += (s.tx - s.x) * Math.min(1, d * 16);
        for (const g of s.list) if (!g.gone) {
          const t = (s.b - g.b) / s.fall; if (t < 0) continue;
          g.y = 128 + 300 * t * t * 0.55 + 300 * t * 0.45;
          if (g.y > 392 && g.y < 446 && Math.abs(g.x - s.x) < s.w) { g.gone = s.b; s.ate++; s.chew = s.b; fx(s, 'crunch'); if (s.ate === s.list.length) win(s); }
          else if (g.y > 470) { g.gone = s.b; g.spilt = true; fx(s, 'slap'); lose(s); }
        }
      },
      down(s, x) { s.tx = clamp(x, 60, 300); }, move(s, x) { s.tx = clamp(x, 60, 300); },
    },

    // ---- Bazaar -----------------------------------------------------------
    chai: {
      beats: 9,
      make(r, lv, sec) {
        const half = [0.085, 0.066, 0.055][lv - 1], mid = btw(r, 0.56, 0.86);
        return { lo: mid - half, hi: mid + half, fill: 0, on: false, head: 0, tail: 0, rate: 0.27 * Math.min(1, sec / 0.34), rest: 0 };
      },
      // The stream takes a moment to land, and what is in the air still falls after you let go.
      step(s, d) {
        const fall = 1 / 0.3;
        if (s.on) { s.head = Math.min(1, s.head + d * fall); s.tail = 0; } else if (s.head > 0) { s.head = Math.min(1, s.head + d * fall); s.tail += d * fall; if (s.tail >= 1) s.head = s.tail = 0; }
        s.pouring = s.head >= 1;
        if (s.pouring) { s.fill += s.rate * d; s.rest = 0; } else if (!s.on && s.head === 0) s.rest += d;
        if (s.fill > s.hi) { fx(s, 'spill'); lose(s); }
        if (s.fill >= s.lo && !s.on && s.head === 0 && s.rest > 0.12) win(s);
      },
      down(s) { s.on = true; if (s.tail > 0) { s.head = 0; s.tail = 0; } }, up(s) { s.on = false; },
      over: s => s.fill >= s.lo && s.fill <= s.hi,
    },
    jalebi: {
      beats: 8,
      make: (r, lv, sec) => ({ need: Math.max(1.3, [0.85, 1.05, 1.25][lv - 1] * 8 * sec * 0.78) * Math.PI * 2, turn: 0, a: null, x: 180, y: 220 }),
      down(s, x, y) { s.a = Math.atan2(y - 312, x - 180); if (s.a0 === undefined) s.a0 = s.a; s.x = x; s.y = y; },
      move(s, x, y) {
        s.x = x; s.y = y;
        if (dist(x, y, 180, 312) < 20) { s.a = null; return; }
        const a = Math.atan2(y - 312, x - 180);
        if (s.a !== null) { let e = a - s.a; if (e > Math.PI) e -= Math.PI * 2; if (e < -Math.PI) e += Math.PI * 2; s.turn += e; }
        s.a = a;
        if (Math.abs(s.turn) >= s.need) { fx(s, 'sizzle'); win(s); }
      },
      up(s) { s.a = null; },
    },
    chhutta: {
      beats: s => (s.lv === 1 ? 10 : 12),
      make(r, lv) {
        for (;;) {
          const pool = Array.from({ length: lv === 1 ? 5 : 6 }, () => pick(r, [1, 1, 2, 2, 5, 5, 10, 20]));
          const k = lv === 1 ? 2 : 3, price = shuffle(r, pool).slice(0, k).reduce((a, b) => a + b, 0);
          if (pool.includes(price) || new Set(pool).size < 3 || price > 40) continue;
          const n = pool.length, xs = n === 5 ? [[80, 402], [180, 402], [280, 402], [130, 466], [230, 466]] : [[80, 402], [180, 402], [280, 402], [80, 466], [180, 466], [280, 466]];
          return { lv, price, sum: 0, coins: pool.map((v, i) => ({ v, x: xs[i][0], y: xs[i][1], in: false })) };
        }
      },
      down(s, x, y) {
        const k = s.coins.find(k => dist(x, y, k.x, k.y) < 38);
        if (!k) return;
        k.in = !k.in; k.b = s.b; s.sum += k.in ? k.v : -k.v; fx(s, 'coin');
        if (s.sum === s.price) win(s); else if (s.sum > s.price) lose(s);
      },
    },
    rumaal: {
      beats: 8,
      make(r, lv) {
        const at = lv === 1 ? [[112, 232], [248, 232], [112, 352], [248, 352]] : [[78, 232], [180, 232], [282, 232], [78, 352], [180, 352], [282, 352]];
        const empty = Math.floor(r() * at.length);
        let fake = -1; if (lv > 2) do fake = Math.floor(r() * at.length); while (fake === empty);
        const folk = shuffle(r, [0, 1, 2, 3, 4, 5]);
        return { seats: at.map((p, i) => ({ x: p[0], y: p[1], who: i === empty ? null : folk[i], late: i === fake })), empty, w: lv === 1 ? 104 : 88, bus: 1, pop: 0 };
      },
      step(s) {
        s.bus = Math.pow(clamp(1 - s.b / 1.1, 0, 1), 2);
        s.pop = clamp((s.b - 2.3) * 4, 0, 1);
      },
      down(s, x, y) {
        if (s.b < 0.8) return;
        const i = s.seats.findIndex(k => Math.abs(k.x - x) < s.w / 2 + 6 && Math.abs(k.y - y) < 56);
        if (i < 0) return;
        s.pick = i; fx(s, 'whoosh'); i === s.empty ? win(s) : lose(s);
      },
    },

    // ---- Mela -------------------------------------------------------------
    patang: {
      beats: 8, after: true, // the cut kite keeps drifting once the round is over
      make(r, lv) {
        const flip = r() < 0.5, fx_ = x => (flip ? 360 - x : x), kites = [];
        const add = (x, y, ax, own) => kites.push({ x0: fx_(x), y0: y, ax: fx_(ax), p: r() * 6, own });
        if (lv < 3) add(btw(r, 210, 290), btw(r, 165, 230), btw(r, 200, 320)); else { add(btw(r, 188, 215), btw(r, 200, 240), 214); add(btw(r, 280, 306), btw(r, 160, 200), 318); }
        if (lv > 1) add(btw(r, 74, 104), btw(r, 170, 230), 70, true);
        return { kites };
      },
      step(s, d) {
        for (const k of s.kites) {
          if (k.cut) { k.x += k.vx * d; k.y += (30 + 50 * (s.b - k.cut)) * d; } else { k.x = k.x0 + 16 * Math.sin(s.b * 1.2 + k.p); k.y = k.y0 + 10 * Math.sin(s.b * 1.7 + k.p * 2); }
        }
      },
      down(s, x, y) { s.px = x; s.py = y; s.trail = [[x, y, s.b]]; },
      move(s, x, y) {
        if (s.px === undefined) return;
        for (const k of s.kites) if (!k.cut && cross(s.px, s.py, x, y, k.x, k.y + 30, k.ax, 505)) {
          k.cut = s.b; k.vx = k.x0 < 180 ? -26 : 26; fx(s, 'snip');
          if (k.own) lose(s);
        }
        s.px = x; s.py = y; (s.trail = s.trail || []).push([x, y, s.b]);
        if (!s.end && s.kites.every(k => k.cut || k.own)) win(s);
      },
      up(s) { s.px = undefined; },
    },
    kolam: {
      beats: s => (s.lv === 1 ? 9 : 11),
      make(r, lv) {
        const u = 66, g = {
          1: [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]],
          2: [[-0.5, -1], [0.5, -1], [-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1]],
          3: [[0, -2], [-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],
        }[lv];
        const cy = lv === 3 ? 334 : 304;
        return { lv, dots: g.map(p => ({ x: 180 + p[0] * u * 1.18, y: cy + p[1] * u * 1.05 })), path: [], cx: 180, cy };
      },
      down(s, x, y) { s.path = []; s.x = s.lx = x; s.y = s.ly = y; s.live = true; RULES.kolam.touch(s); },
      move(s, x, y) { if (!s.live) return; s.lx = s.x; s.ly = s.y; s.x = x; s.y = y; RULES.kolam.touch(s); },
      // Fast fingers skip pixels, so check the whole stretch since the last move.
      touch(s) {
        const n = Math.ceil(dist(s.lx, s.ly, s.x, s.y) / 12) || 1;
        for (let i = 0; i <= n; i++) {
          const x = s.lx + (s.x - s.lx) * i / n, y = s.ly + (s.y - s.ly) * i / n;
          s.dots.forEach((p, k) => { if (!s.path.includes(k) && dist(x, y, p.x, p.y) < 25) { s.path.push(k); fx(s, 'dot'); } });
        }
        if (s.path.length === s.dots.length) win(s);
      },
      up(s) { if (!s.end) { s.path = []; s.live = false; } },
    },
    diya: {
      beats: 8,
      make(r, lv) {
        const n = lv + 3, set = { 4: [[84, 400], [276, 400], [132, 270], [228, 270]], 5: [[70, 420], [180, 420], [290, 420], [122, 282], [238, 282]], 6: [[70, 430], [180, 430], [290, 430], [104, 320], [256, 320], [180, 220]] }[n];
        return { lv, lamps: set.map(p => ({ x: p[0], y: p[1], lit: 0 })), x: 180, y: 480, wind: lv > 1 ? btw(r, 2.6, 3.4) : 99 };
      },
      step(s) {
        if (!s.gust && s.b > s.wind) { const k = s.lamps.find(k => k.lit); if (k) { s.gust = { b: s.b, k }; k.lit = 0; fx(s, 'puff'); } }
      },
      down(s, x, y) { s.held = true; s.x = x; s.y = y; RULES.diya.touch(s, x, y, x, y); },
      move(s, x, y) { RULES.diya.touch(s, s.x, s.y, x, y); s.x = x; s.y = y; },
      touch(s, ax, ay, bx, by) {
        const n = Math.ceil(dist(ax, ay, bx, by) / 14) || 1;
        for (let i = 0; i <= n; i++) for (const k of s.lamps) if (!k.lit && dist(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, k.x, k.y - 12) < 32) { k.lit = s.b || 0.001; fx(s, 'light'); }
        if (s.lamps.every(k => k.lit)) win(s);
      },
    },
    dhol: {
      beats: 8,
      make(r, lv, sec) {
        const n = quota([1.9, 2.3, 2.7][lv - 1], 8, sec, 4), seq = [];
        for (let i = 0; i < n; i++) seq.push(lv === 1 ? i % 2 : lv === 2 ? (i % 3 ? 1 : 0) : i > 1 && seq[i - 1] === seq[i - 2] ? 1 - seq[i - 1] : r() < 0.5 ? 0 : 1);
        return { seq, n: 0, hit: -9, side: 0 };
      },
      down(s, x) {
        const k = x < 180 ? 0 : 1;
        s.side = k; s.hit = s.b;
        if (k === s.seq[s.n]) { s.n++; fx(s, k ? 'dholR' : 'dholL'); if (s.n >= s.seq.length) win(s); } else { s.bad = s.b; fx(s, 'thud'); s.n = Math.max(0, s.n - 1); }
      },
    },

    // ---- Chhutti ----------------------------------------------------------
    aam: {
      beats: 10,
      make: (r, lv) => ({ lv, mx0: btw(r, 86, 274), my: btw(r, 190, 245), p: r() * 6, dots: [13, 8, 5][lv - 1], pull: null, shot: null, tries: 0 }),
      step(s, d) {
        s.mx = s.mx0 + (s.lv > 2 ? 26 * Math.sin(s.b * 0.9 + s.p) : 0);
        const q = s.shot; if (!q) return;
        for (let i = 0; i < 4; i++) {
          q.x += q.vx * d / 4; q.y += q.vy * d / 4; q.vy += 300 * d / 4;
          if (dist(q.x, q.y, s.mx, s.my) < 31) { s.shot = null; fx(s, 'bonk'); win(s); return; }
        }
        if (q.y > 520 || q.x < 0 || q.x > 360 || q.y < 60) s.shot = null;
      },
      down(s, x, y) { if (!s.shot) s.pull = { sx: x, sy: y, dx: 0, dy: 0 }; },
      move(s, x, y) {
        if (!s.pull) return;
        let dx = x - s.pull.sx, dy = y - s.pull.sy; const l = Math.hypot(dx, dy);
        if (l > 84) { dx *= 84 / l; dy *= 84 / l; }
        s.pull.dx = dx; s.pull.dy = dy;
      },
      up(s) {
        const p = s.pull; s.pull = null;
        if (!p || Math.hypot(p.dx, p.dy) < 16) return;
        s.shot = { x: 180, y: 408, vx: -p.dx * 7, vy: -p.dy * 7 }; s.tries++; fx(s, 'twang');
      },
    },
    statue: {
      beats: 6,
      make: r => ({ from: r() < 0.5 ? -1 : 1 }),
      down(s) { s.moved = true; lose(s); },
      over: () => true,
    },
    dabba: {
      beats: s => (s.n === 2 ? 9 : 12),
      make: (r, lv, sec) => {
        const w = [0.95, 1.15, 1.35][lv - 1];
        return { n: lv === 1 ? 2 : 3, put: [], w, p: r() * 6, tol: Math.max([29, 26, 24][lv - 1], 96 * w * 0.1 / sec), x: 180, drop: null };
      },
      step(s, d) {
        if (!s.drop) s.x = 180 + 96 * Math.sin(s.b * s.w + s.p);
        else {
          s.drop.t += d / 0.28;
          if (s.drop.t >= 1) {
            const e = s.drop.x - 180;
            if (Math.abs(e) <= s.tol) { s.put.push(e * 0.35); fx(s, 'katak'); s.drop = null; s.p = Math.asin(clamp(e / 96, -1, 1)) - s.b * s.w; if (s.put.length === s.n) win(s); } else { s.fell = e; fx(s, 'clatter'); lose(s); }
          }
        }
      },
      down(s) { if (!s.drop) s.drop = { x: s.x, t: 0 }; },
    },
    scooter: {
      beats: 8,
      make: (r, lv, sec) => ({ need: quota([1.05, 1.25, 1.5][lv - 1], 8, sec, 2), n: 0, k: 0, hit: -9, top: null, low: null }),
      step(s, d) { s.k = Math.max(0, s.k - d * 3); },
      down(s, x, y) { s.top = y; s.low = y; s.armed = true; },
      // A kick is a push down of 64px. Come back up a little and you can kick again without lifting.
      move(s, x, y) {
        if (s.top === null) return;
        if (s.armed) {
          s.top = Math.min(s.top, y); s.k = Math.max(s.k, clamp((y - s.top) / 64, 0, 1));
          if (y - s.top >= 64) { s.armed = false; s.low = y; s.n++; s.hit = s.b; s.k = 1; if (s.n >= s.need) { fx(s, 'engine'); win(s); } else fx(s, 'phut'); }
        } else { s.low = Math.max(s.low, y); if (s.low - y > 34) { s.armed = true; s.top = y; } }
      },
      up(s) { s.top = null; },
    },
  };

  function make(id, r, lv, sec) {
    const s = Object.assign(RULES[id].make(r, lv, sec), { id, sec, b: 0, fx: [], end: null, eb: 0 });
    const n = RULES[id].beats; s.beats = typeof n === 'function' ? n(s) : n;
    if (RULES[id].step) RULES[id].step(s, 0);
    return s;
  }
  function tick(s, d) {
    if (s.end) s.eb += d;
    s.b += d;
    if (RULES[s.id].step && (!s.end || RULES[s.id].after)) RULES[s.id].step(s, d);
    if (!s.end && s.b >= s.beats) RULES[s.id].over && RULES[s.id].over(s) ? win(s) : lose(s);
  }
  function touch(s, kind, x, y) { if (!s.end && RULES[s.id][kind]) RULES[s.id][kind](s, x, y); }

  const api = { W, H, RULES, make, tick, touch, rng, btw, pick, shuffle, clamp, dist };
  if (typeof module !== 'undefined') module.exports = api; else root.Games = api;
})(typeof self !== 'undefined' ? self : this);
