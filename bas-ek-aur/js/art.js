// Things the scenes share. A scene is SC[id] = { col, back(s,v), draw(s,t,v), pic(k) }:
//   back   what never moves, drawn once. v is the visible part of the field: it is wider or
//          taller than 360×560 on most phones, so backgrounds run to v's edges.
//   draw   everything else, every frame. t is seconds, s.b beats, s.eb beats since the end
//   pic    sticker k of this reel, about 200 wide around 0,0, without its words
(function (root) {
  'use strict';
  const K = root.Ink, F = root.Folk, { I, mix, fill, line, oval, circ, rect, poly, at, within, stick, spr, txt, wide } = K, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, q) => a + (b - a) * q, ease = q => { q = cl(q); return 1 - (1 - q) ** 3; }, pop = q => { q = cl(q); return q === 0 ? 0 : 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2; };
  // 1 on the beat, falling to 0 before the next: everybody bounces to the same song.
  const bump = s => (1 - (s.b % 1 + 1) % 1) ** 2;
  // Some people ask their phone for less movement: nothing flickers or flashes for them.
  const less = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => less.matches;
  const shake = (t, a, f = 50) => [sin(t * f) * a, cos(t * f * 1.3) * a];

  const wall = (v, col) => K.c.fillRect && (K.c.fillStyle = col, K.c.fillRect(v.l - 2, v.t - 2, v.r - v.l + 4, v.b - v.t + 4));
  function sun(v, x, y, n, col, turn = 0) { const R = Math.hypot(v.r - v.l, v.b - v.t); K.burst(x, y, n, col, R, turn); }
  function dots(v, gap, r, col) { for (let j = 0, y = v.t; y < v.b + gap; y += gap * 0.86, j++) for (let x = v.l + (j % 2 ? gap / 2 : 0); x < v.r + gap; x += gap) circ(x, y, r, col); }
  const cut = (key, b, fn, sh) => spr(key, b, () => stick(fn), sh); // a die-cut figure, drawn once

  // Words in a white rounded bubble with a tail to (tx,ty).
  function says(x, y, str, tx, ty, o = {}) {
    const size = o.size || 21, lines = Array.isArray(str) ? str : [str], w = Math.max(...lines.map(l => wide(l, size))) + 30, h = lines.length * size * 1.14 + 20;
    at(x, y, () => stick(() => { K.speech(0, 0, w, h, tx - x, ty - y, o.bg || I.pap); lines.forEach((l, i) => txt(l, 0, (i - (lines.length - 1) / 2) * size * 1.14 + size * 0.34, size, o.col || I.ink)); }, o.w || 4, 3), o.r || 0, o.z === undefined ? 1 : Math.max(0.01, o.z));
  }
  function clockFace(r, h, m, o = {}) { circ(0, 0, r, o.rim || I.rani); circ(0, 0, r * 0.8, I.pap); for (let i = 0; i < 12; i++) at(0, 0, () => rect(-r * 0.03, -r * 0.72, r * 0.06, r * (i % 3 ? 0.08 : 0.16), 1, I.ink), i * PI / 6); line(`M0,0 L${sin((h + m / 60) * PI / 6) * r * 0.42},${-cos((h + m / 60) * PI / 6) * r * 0.42}`, r * 0.11); line(`M0,0 L${sin(m * PI / 30) * r * 0.62},${-cos(m * PI / 30) * r * 0.62}`, r * 0.08); circ(0, 0, r * 0.08, I.mirchi); }
  function alarm(kind, ring = 0) {
    if (kind === 1) { F.phone(0, 0, 50, 84, I.jamun); circ(0, -14, 13, I.haldi); line('M0,-20 V-13 H6', 3.4); rect(-17, 8, 34, 11, 5.5, I.pap); rect(-17, 23, 34, 9, 4.5, I.rani); return; }
    const col = kind ? I.pudina : I.rani; line('M-17,26 L-25,38 M17,26 L25,38', 7, mix(col, 0.25)); at(-20, -28, () => fill('M-15,6 A15,15 0 0 1 15,6Z', mix(col, 0.25)), -0.65 + ring); at(20, -28, () => fill('M-15,6 A15,15 0 0 1 15,6Z', mix(col, 0.25)), 0.65 + ring); rect(-3, -44, 6, 12, 2, I.ink); clockFace(34, 8, kind ? 15 : 0, { rim: col });
  }
  function noodles(r) { // from above
    circ(0, 0, r, I.haldi); within(() => K.c.arc(0, 0, r, 0, 7), () => { for (let i = 0; i < 7; i++) { const y = -r + i * r / 3; line(`M${-r},${y} q${r / 4},${r / 5} ${r / 2},0 t${r / 2},0 t${r / 2},0 t${r / 2},0`, r * 0.085, i % 2 ? '#e59a12' : '#ffdf7a'); } }); for (const [x, y, c] of [[-0.4, -0.3, I.pudina], [0.35, -0.42, I.mirchi], [0.1, 0.3, I.pudina], [0.55, 0.2, I.mirchi], [-0.5, 0.35, I.pudina]]) circ(x * r, y * r, r * 0.09, c);
  }
  const cup = (col = I.pap) => { rect(14, -14, 26, 26, 12, col); rect(20, -8, 13, 14, 7, I.aam); fill('M-28,-22 H26 L20,20 C18,28 -20,28 -22,20Z', col); oval(-1, -22, 27, 7, '#b5652f'); };
  const steam = (x, y, t, n = 2) => { for (let i = 0; i < n; i++) { const q = (t * 0.5 + i / n) % 1; line(`M${x + i * 16 - 8},${y - q * 20} q-7,-9 0,-18 t0,-18`, 4.5 * (1 - q) + 0.5, I.pap); } };
  // A street dog, side on, feet at 0,0.
  function dog(o = {}) { const c1 = o.col || '#c98a4a', c2 = mix(c1, 0.2), w = o.wag || 0; line(`M44,-46 q18,${-8 - w * 6} ${20 + w * 4},${-28 - w * 8}`, 9, c1); for (const x of [-30, -14, 22, 37]) rect(x, -30, 11, 30, 5, x === -30 || x === 22 ? c2 : c1); rect(-38, -58, 88, 34, 17, c1); at(-44, -66, () => { fill('M-20,-14 L-26,-34 L-6,-24Z', c2); fill('M12,-20 L22,-34 L26,-10Z', c2); oval(0, -4, 25, 22, c1); oval(-11, 5, 17, 12, mix(c1, -0.45)); oval(-22, 0, 6, 4.6, I.ink); circ(-6, -9, 3.6, I.ink); circ(12, -9, 3.6, I.ink); if (o.tongue) fill('M-14,12 h9 v9 c0,6 -9,6 -9,0Z', '#ff6b7d'); else line('M-18,11 q8,5 15,-1', 3); }, o.tilt || 0); }
  const zed = (x, y, z, q) => at(x, y, () => stick(() => txt('Z', 0, 0, 34, I.neel, { f: 'M' }), 3.5, 0), -0.15, z * q + 0.01);
  // A row of small counters: n of max done.
  function tally(x, y, n, max, icon) { const w = max * 24 + 14; at(x, y, () => { cut(`tally${max}`, [-w / 2 - 8, -26, w / 2 + 8, 26], () => rect(-w / 2, -16, w, 32, 16, I.ink)); for (let i = 0; i < max; i++) at((i - (max - 1) / 2) * 24, 0, () => icon(i < Math.floor(n + 0.001))); }); }

  root.Art = { calm, SC: {}, cl, lerp, ease, pop, bump, shake, wall, sun, dots, cut, says, clockFace, alarm, noodles, cup, steam, dog, zed, tally };
})(self);
