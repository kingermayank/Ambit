// The rules of the twenty reels. No drawing and no page code in here, so the
// tests can play thousands of rounds without a browser.
//
// Every reel is played on a 360×560 field, and time is counted in beats of the song.
//   beats           how long the reel lasts: a number, or a function of the state
//   make(r,lv,sec)  a new round. r() is random 0..1, lv is 1..3, sec is seconds per beat
//                   (Games.make also takes hurry: 1, or less deep into an endless run)
//   step(s,d)       runs every frame; d is the beats since the last one
//   down/move/up    the finger, in field coordinates
//   over(s)         time is up: return true if that is a win
// A round ends early when it calls win(s) or lose(s). fx(s,name) asks for a sound.
(function (root) {
  'use strict';
  const W = 360, H = 560;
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

  // So many beats, but never less time than a person needs, however fast the song gets.
  // Deep into an endless run even that gives way (hurry), or a good player would never lose.
  let hurry = 1;
  const slack = (beats, secs, sec) => Math.max(beats, secs * hurry / sec);
  // A stroke of `far` pixels one way. Come back a little and you can go again without lifting.
  function stroke(s, v, far, back) {
    if (s.from === null || s.from === undefined) return false;
    if (s.armed) { s.from = Math.min(s.from, v); s.pull = clamp((v - s.from) / far, 0, 1); if (v - s.from >= far) { s.armed = false; s.from = v; return true; } } else { s.from = Math.max(s.from, v); if (s.from - v > back) { s.armed = true; s.from = v; } }
    return false;
  }
  const grip = (s, v) => { s.from = v; s.armed = true; s.pull = 0; };
  const drop = s => { s.from = null; s.pull = 0; };

  // Red and green flags for the roommate cards: [words, red?, picture]
  const FLAGS = [
    ['Six alarms, wakes up to none', 1, 'alarm'], ['Uses your towel', 1, 'towel'], ['"I only had one bite"', 1, 'bite'], ['Calls on speaker at 1 AM', 1, 'speaker'],
    ['Socks on the fan', 1, 'socks'], ['Borrows it, never returns it', 1, 'charger'], ['Lights on all night', 1, 'bulb'], ['Eats your ghar ka khana', 1, 'dabba'],
    ['Shares ghar ka khana', 0, 'dabba'], ['Wears headphones', 0, 'phones'], ['Knows the Wi-Fi password', 0, 'wifi'], ['Returns your charger', 0, 'charger'],
    ['Wakes you for the exam', 0, 'alarm'], ['Fills the water bottle', 0, 'bottle'], ['Makes noodles for two', 0, 'noodles'], ['Lends you notes', 0, 'notes'],
  ];
  const LANES = [84, 180, 276];

  const RULES = {
    // ---- Ghar: home -----------------------------------------------------------
    papa: { // hold to scroll, let go while Papa looks over the newspaper
      beats: s => s.T,
      make(r, lv, sec) {
        const n = lv === 1 ? 1 : lv === 2 ? 2 : 3, trick = lv === 3 ? 1 + Math.floor(r() * 2) : -1, looks = []; let t = btw(r, 1.7, 2.5), shut = 0;
        for (let i = 0; i < n; i++) {
          const warn = slack(0.95, 0.46, sec), len = i === trick ? 0 : btw(r, 1.1, 1.7);
          looks.push({ w: t, a: t + warn, z: t + warn + len, fake: i === trick }); shut += warn + len; t += warn + len + slack(btw(r, 1.3, 2.1), 0.75, sec);
        }
        const T = t + 0.4; return { looks, T, on: false, got: 0, need: Math.max(1.4, (T - shut - (n + 1) * 0.36 / sec) * 0.78), eye: 0 };
      },
      step(s, d) {
        const l = s.look = s.looks.find(l => s.b >= l.w && s.b < l.z + 0.3) || null, was = s.eye;
        s.eye = !l ? 0 : s.b < l.a ? 0.34 * clamp((s.b - l.w) / 0.25, 0, 1) : l.fake || s.b > l.z ? Math.max(0, s.eye - d * 4) : clamp(0.34 + (s.b - l.a) * 7, 0, 1);
        if (!was && s.eye) fx(s, 'rustle'); s.sees = !!l && !l.fake && s.b >= l.a && s.b < l.z;
        if (s.on && s.sees && s.b > l.a + 0.1 / s.sec) { fx(s, 'gasp'); return lose(s); }
        if (s.on) { const k = Math.floor(s.got * 5); s.got = Math.min(1, s.got + d / s.need); if (Math.floor(s.got * 5) > k) fx(s, 'swipe'); if (s.got >= 1) win(s); }
      },
      down(s) { s.on = true; }, up(s) { s.on = false; },
    },
    snooze: { // tap every alarm; some of them start again
      beats: s => slack(9, 3, s.sec),
      make(r, lv, sec) {
        const room = Math.floor((slack(9, 3, sec) * sec - 0.7) / 0.4), n = Math.min(room, 3 + lv), again = lv === 1 ? 0 : Math.min(lv - 1, room - n);
        const cells = shuffle(r, [[76, 146], [286, 142], [66, 262], [296, 264], [112, 372], [252, 374], [88, 482], [272, 484]]);
        return { list: Array.from({ length: n }, (_, i) => ({ x: cells[i][0] + btw(r, -14, 14), y: cells[i][1] + btw(r, -12, 12), t: i < 2 ? -1 : (i - 1) * slack(0.7, 0.26, sec), left: i < again ? 2 : 1, off: -9, kind: i % 3 })) };
      },
      step(s) { for (const a of s.list) if (a.left && a.off > 0 && s.b - a.off > slack(1, 0.4, s.sec)) a.off = -9; },
      down(s, x, y) {
        const a = s.list.filter(a => a.left && a.off < 0 && s.b >= a.t).sort((a, b) => dist(x, y, a.x, a.y) - dist(x, y, b.x, b.y))[0];
        if (!a || dist(x, y, a.x, a.y) > 54) return; a.left--; a.off = Math.max(s.b, 0.001); fx(s, 'snooze'); if (s.list.every(a => !a.left)) win(s);
      },
    },
    pair: { // swipe down to touch the feet of elders, and of nobody else
      beats: s => s.t0 + s.line.length * s.dur + 0.5,
      make(r, lv, sec) {
        const n = 3 + lv, kids = lv === 1 ? 1 : 2, who = shuffle(r, ['dadi', 'tau', 'mausi', 'nana', 'dadi', 'tau']).slice(0, n - kids - 1), other = shuffle(r, lv === 1 ? ['kutta', 'chhotu'] : ['kutta', 'chhotu', 'dost']).slice(0, kids);
        const line = ['tau', ...shuffle(r, [...who, ...other])].map(w => ({ who: w, old: !['kutta', 'chhotu', 'dost'].includes(w), done: 0 }));
        for (let i = 1; i < line.length; i++) if (line[i].who === line[i - 1].who) line[i].who = line[i].who === 'dadi' ? 'nana' : 'mausi';
        return { line, dur: slack(1.75 - lv * 0.12, 0.8, sec), t0: 0.4, i: 0, bow: -9 };
      },
      step(s) {
        const i = Math.floor((s.b - s.t0) / s.dur); if (i <= s.i) return;
        const p = s.line[s.i]; s.i = i; if (p && p.old && !p.done) return lose(s); if (i >= s.line.length) win(s);
      },
      down(s, x, y) { grip(s, y); },
      move(s, x, y) {
        if (!stroke(s, y, 54, 26)) return; const p = s.line[s.i]; if (!p || s.b < s.t0 || p.done) return;
        s.bow = s.b; p.done = s.b; if (!p.old) { fx(s, p.who === 'kutta' ? 'bark' : 'oops'); return lose(s); }
        fx(s, 'bless'); if (s.line.every(q => !q.old || q.done)) win(s);
      },
      up(s) { drop(s); },
    },
    morning: { // the gallery is full: throw out the good morning pictures, keep the rest
      beats: s => slack(9.5, s.n * 0.44 + 1.1, s.sec),
      make(r, lv) {
        const n = 3 + lv, at = shuffle(r, Array.from({ length: 12 }, (_, i) => i)).slice(0, n), mine = shuffle(r, ['selfie', 'notes', 'food', 'dog', 'gang', 'marks', 'sunset', 'cat', 'shoes']);
        const gm = shuffle(r, ['rose', 'sun', 'chai', 'baby', 'dove', 'lotus']); let k = 0, g = 0;
        return { n, left: n, list: Array.from({ length: 12 }, (_, i) => ({ x: 66 + (i % 3) * 114, y: 116 + Math.floor(i / 3) * 114, gm: at.includes(i), kind: at.includes(i) ? gm[g++ % 6] : mine[k++ % 9], off: 0 })) };
      },
      down(s, x, y) {
        const p = s.list.find(p => !p.off && Math.abs(x - p.x) < 57 && Math.abs(y - p.y) < 57); if (!p) return;
        p.off = Math.max(s.b, 0.001); if (!p.gm) { fx(s, 'oops'); return lose(s); } fx(s, 'crumple'); if (!--s.left) win(s);
      },
    },

    // ---- Phone: online life -------------------------------------------------------
    otp: { // the code shows for a moment; bank keypads like to shuffle their keys
      beats: s => s.show + slack(6.6, 2.6, s.sec),
      make(r, lv, sec) {
        let code = ''; while (code.length < 4) { const d = Math.floor(r() * 10); if (code[code.length - 1] !== String(d)) code += d; }
        const keys = lv === 3 ? shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
        return { code, typed: '', show: slack(lv === 1 ? 2.8 : 2.2, 1.25, sec), keys: keys.map((d, i) => ({ d: String(d), x: i === 9 ? 180 : 78 + (i % 3) * 102, y: 292 + Math.floor(i / 3) * 74 })), hit: null };
      },
      down(s, x, y) {
        const k = s.keys.find(k => Math.abs(x - k.x) < 51 && Math.abs(y - k.y) < 37); if (!k) return; s.hit = k; s.hb = s.b; s.typed += k.d;
        if (s.code[s.typed.length - 1] !== k.d) { fx(s, 'buzz'); return lose(s); } fx(s, 'key'); if (s.typed.length === 4) win(s);
      },
    },
    charger: { // bend the cable until it charges, then do not move
      beats: s => slack(9.5, 3.4, s.sec),
      make(r, lv, sec) { const side = r() < 0.5 ? -1 : 1; return { a: -side * btw(r, 20, 50), c: side * btw(r, 14, 50), goal: 0, tol: 9.5 - lv, got: 0, need: slack(1.8, 0.8, sec), drift: lv === 3 ? 9 : 0, ph: r() * 6, q: 0 }; },
      step(s, d) {
        s.goal = clamp(s.c + s.drift * Math.sin(s.b * Math.min(1.3, 2.4 * s.sec) + s.ph), -58, 58); if (s.tx !== undefined) { const v = clamp((s.tx - 180) / 150 * 62, -62, 62); s.a += (v - s.a) * Math.min(1, d * 0.5 / 0.02 * s.sec); }
        const off = Math.abs(s.a - s.goal), was = s.q; s.q = off < s.tol ? 1 : clamp(1 - (off - s.tol) / 26, 0, 0.8); if (s.q === 1 && was < 1) fx(s, 'plug');
        if (s.q === 1) { s.got += d / s.need; if (s.got >= 1) win(s); } else s.got = Math.max(0, s.got - d * 0.5);
      },
      down(s, x) { s.tx = x; }, move(s, x) { s.tx = x; }, up() {},
    },
    group: { // hold your own meme until it is deleted, while the chat keeps moving
      beats: s => slack(9.5, 3.5, s.sec),
      make(r, lv, sec) {
        const list = [], add = (me, kind, h) => list.push({ me, kind, h, y: 0 }), pre = shuffle(r, ['ok', 'haha', 'gn', 'ji']); let k = 0;
        add(0, 'bua', 58); if (lv > 1) add(1, pre[k++], 46); add(0, 'chachu', 58); if (r() < 0.5 && lv > 2) { add(1, 'dog', 104); add(0, 'mausi', 46); add(1, 'meme', 104); } else { add(1, 'meme', 104); if (lv > 2) { add(0, 'mausi', 46); add(1, 'dog', 104); } }
        const next = shuffle(r, ['typing', 'who', 'lol', 'bua2', 'tau', 'mausi2', 'chachu2']).map(kind => ({ me: 0, kind, h: kind === 'tau' ? 66 : 50, y: 0 }));
        return { list, next, gap: slack(1.75 - lv * 0.2, 0.62, sec), t: 1.2, need: slack(1.5, 0.62, sec), up: 0, on: null, got: 0, base: 470 };
      },
      step(s, d) {
        if (s.b >= s.t && s.next.length) { s.t += s.gap; const m = s.next.shift(); s.list.push(m); s.up += m.h + 10; fx(s, 'ping'); }
        s.up = Math.max(0, s.up - Math.max(d * 260 * s.sec * 2.1, s.up * d * 2)); let y = s.base + s.up; for (let i = s.list.length - 1; i >= 0; i--) { const m = s.list[i]; y -= m.h; m.y = y; y -= 10; }
        const p = s.list.find(m => m.kind === 'meme'); if (p.y + p.h < 104) return lose(s);
        if (s.on) { const m = s.list.find(m => m.me && s.fx_ > 120 && s.fy > m.y - 8 && s.fy < m.y + m.h + 8); if (m !== s.on) { s.on = m || null; s.got = 0; return; } s.got += d / s.need; if (s.got >= 1) { s.gone = s.on; if (s.on === p) { fx(s, 'crumple'); win(s); } else { fx(s, 'oops'); lose(s); } } }
      },
      down(s, x, y) { s.fx_ = x; s.fy = y; s.on = s.list.find(m => m.me && x > 120 && y > m.y - 8 && y < m.y + m.h + 8) || null; s.got = 0; if (s.on) fx(s, 'key'); },
      move(s, x, y) { s.fx_ = x; s.fy = y; }, up(s) { s.on = null; s.got = 0; },
    },
    stalk: { // one wrong tap and they know: touch nothing
      beats: s => slack(5.5 + s.lv * 0.7, 2.2, s.sec), make: (r, lv) => ({ lv, bait: lv === 1 ? 'heart' : lv === 2 ? 'fly' : 'gift', x: btw(r, 110, 250), y: btw(r, 220, 330) }), over: () => true,
      down(s, x, y) { s.x = x; s.y = y; fx(s, 'like'); lose(s); },
    },

    // ---- College ---------------------------------------------------------------------
    proxy: { // answer for two people, and only for them
      beats: s => s.t0 + s.calls.length * s.dur + 0.4,
      make(r, lv, sec) {
        const n = 5 + lv, calls = []; let v = 1 + Math.floor(r() * 6); for (let i = 0; i < n; i++) { calls.push(v); v += 1 + Math.floor(r() * 9); }
        const at = shuffle(r, Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, lv === 3 ? 3 : 2).sort((a, b) => a - b); return { calls, mine: at.map(i => calls[i]), at, dur: slack(1.5 - lv * 0.1, 0.68, sec), t0: 0.5, i: -1, ok: [] };
      },
      step(s) {
        const i = Math.floor((s.b - s.t0) / s.dur); if (i === s.i) return; const was = s.i; s.i = i;
        if (s.at.includes(was) && !s.ok.includes(was)) return lose(s); if (i < s.calls.length) fx(s, 'call');
      },
      down(s) { if (s.i < 0 || s.ok.includes(s.i)) return; s.hand = s.b; if (!s.at.includes(s.i)) { fx(s, 'buzz'); return lose(s); } s.ok.push(s.i); fx(s, 'present'); if (s.ok.length === s.at.length) win(s); },
    },
    submit: { // clear the pop-ups, then press the button they were hiding
      beats: s => slack(9, s.n * 0.44 + 1.7, s.sec),
      make(r, lv, sec) {
        const n = 2 + lv, kinds = shuffle(r, ['update', 'cookie', 'battery', 'robot', 'survey']), list = Array.from({ length: n }, (_, i) => ({ kind: kinds[i], x: btw(r, 142, 218), y: 200 + i * (190 / n) + btw(r, -14, 14), w: 236, h: 132, left: lv > 1 && r() < 0.5, off: 0, shake: -9 }));
        list[n - 1].y = 392; return { n, lv, list, bx: 180, by: 420, jump: 0, sent: 0 };
      },
      step(s) { if (s.lv === 3 && s.clear && !s.jump && s.b - s.clear > 0.22 / s.sec) { s.jump = s.b; s.by = 296; fx(s, 'whoosh'); } },
      down(s, x, y) {
        for (let i = s.list.length - 1; i >= 0; i--) {
          const p = s.list[i]; if (p.off) continue; const cx = p.x + (p.left ? -1 : 1) * (p.w / 2 - 20), cy = p.y - p.h / 2 + 20;
          if (dist(x, y, cx, cy) < 32) { p.off = Math.max(s.b, 0.001); fx(s, 'pop'); if (s.list.every(q => q.off)) s.clear = Math.max(s.b, 0.001); return; }
          if (Math.abs(x - p.x) < p.w / 2 && Math.abs(y - p.y) < p.h / 2) { p.shake = s.b; fx(s, 'buzz'); return; }
        }
        if (Math.abs(x - s.bx) < 110 && Math.abs(y - s.by) < 40) { s.sent = s.b; fx(s, 'send'); win(s); }
      },
    },
    lecture: { // eyelids fall, swipe up to lift them
      beats: s => slack(8.5, 2.9, s.sec),
      make(r, lv, sec) { return { q: 0.2, rate: 0.44 / slack(1.35 - lv * 0.17, 0.46, sec), n: 0 }; },
      step(s, d) { s.q += d * s.rate * (0.8 + 0.4 * s.b / s.beats); if (s.q >= 1) { s.q = 1; fx(s, 'snore'); lose(s); } }, over: () => true,
      down(s, x, y) { grip(s, -y); }, move(s, x, y) { if (stroke(s, -y, 56, 26)) { s.q = Math.max(0, s.q - 0.46); s.n++; s.hit = s.b; fx(s, 'blink'); } }, up(s) { drop(s); },
    },
    selfie: { // one tap, when nobody is blinking
      beats: s => s.T,
      make(r, lv, sec) {
        const n = 2 + lv, parts = []; let t = 0, was = 0;
        const shut = len => { const k = len > 1.5 ? 2 : 1; for (let i = 0; i < k; i++) { let m; do m = 1 << Math.floor(r() * n) | (lv < 3 && r() < 0.5 ? 1 << Math.floor(r() * n) : 0); while (m === was); was = m; parts.push([t, t + len / k, m]); t += len / k; } }, clear = () => { const w = slack(1.35 - lv * 0.12, 0.64, sec); parts.push([t, t + w, 0]); t += w; };
        shut(btw(r, 1.3, 2.4)); clear(); shut(btw(r, 0.9, 1.7)); clear(); shut(btw(r, 0.9, 1.4)); return { n, parts, T: t, mask: 0 };
      },
      step(s) { const p = s.parts.find(p => s.b < p[1]) || s.parts[s.parts.length - 1]; if (s.b > 0.05 && p[2] !== s.mask && !p[2]) s.clear = s.b; s.mask = p[2]; },
      down(s) { s.shot = s.b; fx(s, 'shutter'); s.mask ? lose(s) : win(s); },
    },

    // ---- Hostel ------------------------------------------------------------------------
    kursi: { // drop one more thing on the chair
      beats: s => slack(8.5, s.n * 1.05 + 1.3, s.sec),
      make(r, lv, sec) { return { n: lv === 1 ? 2 : 3, k: 0, x: 180, cx: 180, dir: r() < 0.5 ? 1 : -1, w: Math.min(1.3 + lv * 0.15, (2.5 + lv * 0.3) * sec), tol: 58 - lv * 5, drop: null, pile: [], kinds: shuffle(r, ['tee', 'jeans', 'towel', 'hoodie', 'kurta']).slice(0, 3), ph: 0 }; },
      step(s, d) {
        if (s.drop) {
          s.drop.y += d * Math.max(560, 1300 * s.sec); const floor = 330 - s.pile.length * 26; if (s.drop.y < floor) return; const off = s.drop.x - s.cx;
          if (Math.abs(off) > s.tol) { s.fell = { x: s.drop.x, kind: s.drop.kind, dir: Math.sign(off) }; s.drop = null; fx(s, 'thud'); return lose(s); }
          s.pile.push({ x: s.drop.x, kind: s.drop.kind, b: s.b }); s.cx += off * 0.4; s.drop = null; s.k++; fx(s, 'flop'); if (s.k >= s.n) win(s); return;
        }
        s.ph += d * s.w; s.x = 180 + s.dir * 124 * Math.sin(s.ph + 0.6);
      },
      down(s) { if (!s.drop && s.k < s.n) { s.drop = { x: s.x, y: 120, kind: s.kinds[s.k] }; fx(s, 'whoosh'); } },
    },
    bite: { // everyone wants one bite: slap the hands away
      beats: s => s.list[s.list.length - 1].t + s.dur + 0.4,
      make(r, lv, sec) {
        const n = 3 + lv, dur = slack(2.6 - lv * 0.2, 1.12, sec), gap = slack(1.15 - lv * 0.12, 0.44, sec), ways = shuffle(r, [-2.95, -2.35, -1.57, -0.8, -0.2, 3.5 - 6.283 + 0.35]); return { n, dur, left: n, list: Array.from({ length: n }, (_, i) => ({ a: ways[i % ways.length] + btw(r, -0.12, 0.12), t: 0.3 + i * gap, off: 0, q: 0, skin: Math.floor(r() * 4) })) };
      },
      step(s) { for (const h of s.list) { if (h.off || s.b < h.t) continue; h.q = (s.b - h.t) / s.dur; const R = 262 - 196 * h.q; h.x = 180 + Math.cos(h.a) * R; h.y = 356 + Math.sin(h.a) * R; if (h.q >= 1) { s.thief = h; fx(s, 'slurp'); return lose(s); } } },
      down(s, x, y) { const h = s.list.filter(h => !h.off && h.x !== undefined).sort((a, b) => dist(x, y, a.x, a.y) - dist(x, y, b.x, b.y))[0]; if (!h || dist(x, y, h.x, h.y) > 58) return; h.off = s.b; fx(s, 'slap'); if (!--s.left) win(s); },
    },
    flags: { // roommate cards: red flags left, green flags right
      beats: s => slack(9, s.n * 1.0 + 0.9, s.sec),
      make(r, lv) {
        const n = lv === 1 ? 3 : 4, red = shuffle(r, FLAGS.filter(f => f[1])), green = shuffle(r, FLAGS.filter(f => !f[1])); let mix; do mix = Array.from({ length: n }, () => r() < 0.5); while (mix.every(v => v === mix[0]));
        const used = new Set(), take = a => { const f = a.find(f => !used.has(f[2])); used.add(f[2]); return f; }; return { n, i: 0, dx: 0, cards: mix.map(m => take(m ? red : green)).map(f => ({ text: f[0], red: !!f[1], pic: f[2], out: 0, dir: 0 })) };
      },
      down(s, x) { s.sx = x; s.dx = 0; },
      move(s, x) {
        if (s.sx === null || s.sx === undefined) return; s.dx = x - s.sx; if (Math.abs(s.dx) < 62) return;
        const c = s.cards[s.i], left = s.dx < 0; c.dir = left ? -1 : 1; c.out = Math.max(s.b, 0.001); c.dx = s.dx; s.sx = null; s.dx = 0; s.i++; if (left !== c.red) { fx(s, 'oops'); return lose(s); } fx(s, left ? 'nope' : 'yep'); if (s.i >= s.n) win(s);
      },
      up(s) { s.sx = null; s.dx = 0; },
    },
    reel: { // the step is up, down, left, right
      beats: s => slack(8.5, s.seq.length * 0.46 + 1, s.sec),
      make(r, lv) { const seq = []; while (seq.length < 3 + lv) { const d = Math.floor(r() * 4), n = seq.length; if (n > 0 && seq[n - 1] === d && (n < 2 || seq[n - 2] === d || r() < 0.6)) continue; seq.push(d); } return { seq, i: 0, pose: -1, at: -9, miss: -9 }; }, // 0 right, 1 down, 2 left, 3 up
      down(s, x, y) { s.sx = x; s.sy = y; },
      move(s, x, y) {
        if (s.sx === null || s.sx === undefined) return; const dx = x - s.sx, dy = y - s.sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 46) return; s.sx = null;
        const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3; s.pose = d; if (d !== s.seq[s.i]) { s.miss = s.b; fx(s, 'buzz'); return; } s.at = s.b; s.i++; fx(s, 'step'); if (s.i >= s.seq.length) win(s);
      },
      up(s) { s.sx = null; },
    },

    // ---- Bahar: out and about -------------------------------------------------------------
    ticket: { // green seats are free, but not for long
      beats: s => s.last + s.life + 0.3,
      make(r, lv, sec) {
        const need = 1 + lv, n = need + 3, life = slack(2 - lv * 0.15, 0.92, sec), gap = slack(1 - lv * 0.06, 0.5, sec), cells = shuffle(r, Array.from({ length: 25 }, (_, i) => i)).slice(0, n);
        return { need, got: 0, life, last: 0.4 + (n - 1) * gap, list: cells.map((c, i) => ({ c, x: 60 + (c % 5) * 60, y: 236 + Math.floor(c / 5) * 58, t: 0.4 + i * gap, off: 0 })) };
      },
      step(s) { let open = 0; for (const c of s.list) { if (c.off) continue; if (s.b >= c.t && !c.on) { c.on = true; fx(s, 'ping'); } if (s.b >= c.t + s.life) { c.off = s.b; fx(s, 'nope'); } else open++; } if (s.got + open < s.need) lose(s); },
      down(s, x, y) { const c = s.list.find(c => c.on && !c.off && Math.abs(x - c.x) < 34 && Math.abs(y - c.y) < 34); if (!c) return; c.off = s.b; c.mine = true; s.got++; fx(s, 'yep'); if (s.got >= s.need) win(s); },
    },
    gaddha: { // slide the scooter round the potholes
      beats: s => s.rows[s.rows.length - 1].t + 0.5,
      make(r, lv, sec) {
        const n = 3 + lv, gap = slack(1.5 - lv * 0.12, 0.6, sec), fall = slack(2.3, 1.05, sec), rows = []; let free = 1;
        for (let i = 0; i < n; i++) { const two = lv > 1 && i > 0 && r() < 0.4 + lv * 0.1; let open; if (two) { open = [clamp(free + (r() < 0.5 ? -1 : 1), 0, 2)]; } else { const hole = free; open = [0, 1, 2].filter(l => l !== hole); } rows.push({ t: fall * 0.86 + i * gap, open, cow: lv === 3 && !two && r() < 0.5 }); free = pick(r, open.filter(l => Math.abs(l - free) < 2).length ? open.filter(l => Math.abs(l - free) < 2) : open); }
        return { rows, fall, x: 180, tx: 180, y: 440, past: 0 };
      },
      step(s, d) {
        s.x += clamp(s.tx - s.x, -d * s.sec * 1100, d * s.sec * 1100);
        while (s.past < s.rows.length && s.b >= s.rows[s.past].t) { const w = s.rows[s.past++]; if (LANES.some((l, i) => !w.open.includes(i) && Math.abs(l - s.x) < 50)) { s.hit = w; fx(s, w.cow ? 'moo' : 'crash'); return lose(s); } fx(s, 'whoosh'); if (s.past === s.rows.length) win(s); }
      },
      down(s, x) { s.tx = clamp(x, 60, 300); }, move(s, x) { s.tx = clamp(x, 60, 300); }, up() {},
    },
    bargain: { // tap the price down into the green, then stop
      beats: s => slack(8.5, s.k / 4.4 + 2.2, s.sec),
      make(r, lv, sec) {
        const k = 4 + lv * 2 + Math.floor(r() * 2), wide = lv === 3 ? 2 : 3, cut = pick(r, [40, 50, 60]), low = pick(r, [4, 5, 6]) * 50, lo = low, from = low + (k + wide - 1) * cut;
        return { k, wide, cut, from, price: from, lo, hi: lo + (wide - 1) * cut, n: 0, hit: -9, need: slack(1.4, 0.66, sec), wait: 0 };
      },
      step(s, d) { if (s.price <= s.hi && s.price >= s.lo) { s.wait += d; if (s.wait >= s.need) { fx(s, 'coin'); win(s); } } },
      down(s) { s.n++; s.hit = s.b; s.wait = 0; s.price -= s.cut; if (s.price < s.lo) { fx(s, 'slam'); return lose(s); } fx(s, 'tick'); },
    },
    scan: { // keep the box on the code while the shopkeeper's hand shakes
      beats: s => slack(9.5, 3.6, s.sec),
      make(r, lv, sec) { return { x: 180, y: 430, ph: r() * 6, w: Math.min(0.62 + lv * 0.12, (1.45 + lv * 0.2) * sec), qx: 180, qy: 250, tol: 50 - lv * 4, got: 0, need: slack(3, 1.35, sec), on: false }; },
      step(s, d) {
        const t = s.b * s.w + s.ph; s.qx = 180 + 84 * Math.sin(t * 1.3); s.qy = 262 + 66 * Math.sin(t * 1.9 + 1); const was = s.on; s.on = dist(s.x, s.y, s.qx, s.qy) < s.tol; if (s.on && !was) fx(s, 'lock');
        if (s.on) { s.got += d / s.need; if (s.got >= 1) { fx(s, 'paid'); win(s); } } else s.got = Math.max(0, s.got - d * 0.12);
      },
      down(s, x, y) { s.lx = x; s.ly = y; }, move(s, x, y) { if (s.lx === undefined) { s.lx = x; s.ly = y; } s.x = clamp(s.x + (x - s.lx) * 1.15, 40, 320); s.y = clamp(s.y + (y - s.ly) * 1.15, 110, 500); s.lx = x; s.ly = y; }, up() {},
    },
  };

  function make(id, r, lv, sec, rush = 1) {
    hurry = rush; const s = Object.assign(RULES[id].make(r, lv, sec), { id, lv, sec, rush, b: 0, fx: [], end: null, eb: 0 });
    const n = RULES[id].beats; s.beats = typeof n === 'function' ? n(s) : n;
    if (RULES[id].step) RULES[id].step(s, 0);
    return s;
  }
  function tick(s, d) {
    hurry = s.rush; if (s.end) s.eb += d;
    s.b += d;
    if (RULES[s.id].step && !s.end) RULES[s.id].step(s, d);
    if (!s.end && s.b >= s.beats) RULES[s.id].over && RULES[s.id].over(s) ? win(s) : lose(s);
  }
  function touch(s, kind, x, y) { hurry = s.rush; if (!s.end && RULES[s.id][kind]) RULES[s.id][kind](s, x, y); }

  const api = { W, H, RULES, FLAGS, LANES, make, tick, touch, rng, btw, pick, shuffle, clamp, dist };
  if (typeof module !== 'undefined') module.exports = api; else root.Games = api;
})(typeof self !== 'undefined' ? self : this);
