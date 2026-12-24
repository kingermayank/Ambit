// The printing press. Draws the way cheap litho matchbox labels were printed:
// a few flat inks, a heavy black key line, halftone dots, and colour plates that
// have slipped a little so a sliver of white paper shows beside the line.
// All art is drawn in a 360×540 space on whichever canvas was last given to on().
(function (root) {
  'use strict';
  const BASE = {
    red: '#e2231a', yel: '#ffc70f', blu: '#1d57ad', sky: '#1fa9c9', navy: '#1d1f5c', pink: '#ee4a86', org: '#f57c1f',
    brn: '#8f4a22', grn: '#2b9a4e', mar: '#94231f', pap: '#fdf7e8', blk: '#17110d', skin: '#dc9254', dusk: '#b86f36',
    steel: '#a9bcc8', lead: '#6f8796', chai: '#c0702a', lime: '#a9c938', gold: '#e9a21a', night: '#0f1030',
  };
  // A knock-off is printed in whatever inks were cheap that week.
  const EDITIONS = {
    asli: {},
    nakli: { red: BASE.blu, blu: '#c01d3f', yel: '#8fd3c7', sky: BASE.org, navy: '#4a1238', pink: '#7a55b8', org: '#ee4a86', mar: '#134a6b', gold: '#5fb3a8', night: '#2a0a22' },
    misprint: { red: '#ff2f6d', blu: '#009fe3', yel: '#ffe500', sky: '#3dcfe8', navy: '#5a1fa0', pink: '#ff7a1a', org: '#ff2f6d', mar: '#00857c', gold: '#ffb000', night: '#32086e' },
  };
  // A proof is the key line alone, pulled before any colour goes on. It stands for a label not won yet.
  EDITIONS.proof = Object.fromEntries(Object.keys(BASE).map(k => [k, BASE.pap]));
  Object.assign(EDITIONS.proof, { blk: '#8b8272', mar: '#e9dfc9', brn: '#efe6d3', navy: '#efe6d3', night: '#efe6d3', skin: '#f7efdd', lead: '#e4dac4', org: '#f5ecd9' });
  const I = Object.assign({}, BASE);
  let c = null, ox = 2.1, oy = 1.5, rot = 0, sx = 1, sy = 1;

  // An ink thinned with paper, so tints follow the edition too.
  const tint = (k, a) => { const n = parseInt(I[k].slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  function on(ctx) { c = ctx; rot = 0; sx = sy = 1; c.lineJoin = c.lineCap = 'round'; }
  function edition(name) {
    Object.assign(I, BASE, EDITIONS[name] || {});
    if (name === 'misprint') { ox = 7; oy = -5; } else if (name === 'nakli') { ox = -3.4; oy = 2.6; } else { ox = 2.1; oy = 1.5; }
  }

  // Move, turn and scale, then draw. The slip of the plates stays the same on the page.
  function at(x, y, fn, r = 0, kx = 1, ky = kx) {
    const o = [rot, sx, sy];
    c.save(); c.translate(x, y); if (r) c.rotate(r); if (kx !== 1 || ky !== 1) c.scale(kx, ky);
    rot += r; sx *= kx; sy *= ky; fn(); [rot, sx, sy] = o; c.restore();
  }
  function slip() { const k = Math.cos(rot), s = Math.sin(rot); c.translate((ox * k + oy * s) / (sx || 1e-3), (oy * k - ox * s) / (sy || 1e-3)); }

  const paths = new Map();
  function P(d) { let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); return p; }

  // One printed shape. d is an SVG path, a Path2D, or a function that traces a path.
  //   over: sits on another ink, so no paper shows   lw: key line width, 0 for none   line: key ink
  function fig(d, fill, o = {}) {
    const f = typeof d === 'function', p = f ? null : typeof d === 'string' ? P(d) : d;
    if (fill) {
      if (!o.over) { c.fillStyle = I.pap; if (f) { c.beginPath(); d(); c.fill(); } else c.fill(p); }
      c.save(); slip(); c.fillStyle = fill; if (f) { c.beginPath(); d(); c.fill(); } else c.fill(p); c.restore();
    }
    const lw = o.lw === undefined ? 3 : o.lw;
    if (lw) { c.lineWidth = lw; c.strokeStyle = o.line || I.blk; if (f) { c.beginPath(); d(); c.stroke(); } else c.stroke(p); }
  }
  const circ = (x, y, r, fill, o) => fig(() => c.arc(x, y, r, 0, 7), fill, o);
  const ell = (x, y, a, b, fill, o, t = 0) => fig(() => c.ellipse(x, y, a, b, t, 0, 7), fill, o);
  const box = (x, y, w, h, r, fill, o) => fig(() => c.roundRect(x, y, w, h, r), fill, o);
  const poly = (pts, fill, o) => fig(() => { pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); }, fill, o);
  function ln(d, lw = 3, col, dash) {
    c.lineWidth = lw; c.strokeStyle = col || I.blk; if (dash) c.setLineDash(dash);
    if (typeof d === 'function') { c.beginPath(); d(); c.stroke(); } else c.stroke(P(d));
    if (dash) c.setLineDash([]);
  }
  const flat = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  // Halftone: a screen of dots in one ink, kept inside a shape.
  const screens = new Map();
  function dots(d, col, gap = 6, r = 1.7) {
    const key = col + gap + r; let t = screens.get(key);
    if (!t) {
      const k = 4, e = document.createElement('canvas'); e.width = e.height = gap * 2 * k; const g = e.getContext('2d');
      g.scale(k, k); g.fillStyle = col;
      for (const [x, y] of [[0, 0], [2, 0], [0, 2], [2, 2], [1, 1]]) { g.beginPath(); g.arc(x * gap, y * gap, r, 0, 7); g.fill(); }
      t = c.createPattern(e, 'repeat'); t.setTransform(new DOMMatrix().scale(1 / k)); screens.set(key, t);
    }
    c.save();
    if (typeof d === 'function') { c.beginPath(); d(); c.clip(); } else c.clip(P(d));
    c.fillStyle = t; c.fillRect(-400, -600, 1200, 1500); c.restore();
  }

  function rays(x, y, n, col, R = 420, turn = 0) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < n; i++) { const a = turn + i * Math.PI * 2 / n, b = a + Math.PI / n; c.moveTo(x, y); c.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)); c.lineTo(x + R * Math.cos(b), y + R * Math.sin(b)); c.closePath(); }
    c.fill();
  }
  // The jagged NEW! star every label seems to have.
  function star(x, y, r1, r2, n, fill, o, turn = 0) {
    fig(() => { for (let i = 0; i <= n * 2; i++) { const a = turn + i * Math.PI / n, r = i % 2 ? r2 : r1; i ? c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)) : c.moveTo(x + r * Math.cos(a), y + r * Math.sin(a)); } }, fill, o);
  }
  function puff(x, y, s, fill = I.pap, o) { at(x, y, () => fig('M-26,8 C-40,6 -38,-14 -22,-12 C-20,-28 4,-30 8,-17 C22,-26 38,-10 28,2 C34,16 14,22 6,13 C-4,24 -22,20 -26,8Z', fill, o), 0, s); }

  const FACE = { S: '"Shrikhand"', K: '"Khand"' };
  // Lettering. f: S for the painted shout, K for the printed block. max: shrink to fit. sh: [dx,dy,ink] drop shadow.
  function txt(str, x, y, size, fill, o = {}) {
    const f = o.f || 'S'; let z = size;
    c.font = `${f === 'K' ? 700 : 400} ${z}px ${FACE[f]}, sans-serif`;
    if (o.max) { const w = c.measureText(str).width; if (w > o.max) { z = size * o.max / w; c.font = `${f === 'K' ? 700 : 400} ${z}px ${FACE[f]}, sans-serif`; } }
    c.textAlign = o.a || 'center'; c.textBaseline = 'alphabetic'; c.miterLimit = 3;
    if (o.sh) { c.fillStyle = o.sh[2]; if (o.line) { c.lineWidth = o.lw || 6; c.strokeStyle = o.sh[2]; c.strokeText(str, x + o.sh[0], y + o.sh[1]); } c.fillText(str, x + o.sh[0], y + o.sh[1]); }
    if (o.line) { c.lineWidth = o.lw || 6; c.strokeStyle = o.line; c.strokeText(str, x, y); }
    c.fillStyle = fill; c.fillText(str, x, y);
    return z;
  }

  // How wide a painted word comes out.
  function wide(str, size) { c.font = `400 ${size}px ${FACE.S}, sans-serif`; return c.measureText(str).width; }

  // t makes it flicker.
  function flame(x, y, s, t = 0, hot = I.org) {
    const w = Math.sin(t * 13) * 0.07, h = 1 + Math.sin(t * 17 + 1) * 0.07;
    at(x, y, () => {
      fig('M0,4 C-17,4 -23,-16 -13,-31 C-12,-22 -6,-21 -5,-28 C-7,-42 2,-52 1,-64 C15,-50 24,-30 18,-12 C15,-1 9,4 0,4Z', hot);
      fig('M0,2 C-9,2 -12,-10 -5,-19 C-3,-14 1,-15 1,-22 C10,-14 12,2 0,2Z', I.yel, { over: true, lw: 0 });
    }, w, s, s * h);
  }
  // A matchstick, head at x,y, lying towards angle a. left: how much wood is still unburnt (0..1).
  function match(x, y, len, a, left = 1, w = 9) {
    at(x, y, () => {
      const b = len * (1 - left);
      if (left < 1) { fig(() => { c.moveTo(0, -2); c.quadraticCurveTo(b * 0.5, -w * 0.9, b, -2); c.lineTo(b, 3); c.quadraticCurveTo(b * 0.5, -w * 0.3, 0, 2); c.closePath(); }, I.blk, { lw: 1.5 }); }
      if (left > 0) box(b, -w / 2, len - b, w, 1.5, '#f3cf8a', { lw: 2.4 });
      if (left >= 1) ell(2, 0, w * 1.05, w * 0.82, I.red, { lw: 2.4 });
    }, a);
  }
  // The rough strip on the side of the box: a honeycomb of brown phosphorus.
  function striker(x, y, w, h, bg = '#4a2417', fg = '#8a4a30', k = 7) {
    flat(x, y, w, h, bg); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = fg; c.lineWidth = 1.6; c.beginPath();
    const dx = k * Math.sqrt(3), dy = k * 1.5;
    for (let j = 0, v = y; v < y + h + k * 2; v += dy, j++) for (let u = x + (j % 2 ? dx / 2 : 0); u < x + w + dx; u += dx) { c.moveTo(u, v - k); c.lineTo(u + dx / 2, v - k / 2); c.lineTo(u + dx / 2, v + k / 2); c.moveTo(u, v - k); c.lineTo(u - dx / 2, v - k / 2); }
    c.stroke(); c.restore();
  }

  // A face, about 90 high, centred on the nose. Everyone in the game is made from this.
  //   hair: boy girl bun pagri bald cap topi helmet    eye: open shut wide angry dead up    mouth: smile grin open oh flat sad grit
  function head(o = {}) {
    const sk = o.skin || I.skin, hair = o.hair || 'boy', hc = o.hc || I.blk, look = o.look || [0, 0];
    if (hair === 'bun') { circ(0, -46, 15, hc); circ(-9, -52, 5, I.pap, { lw: 2 }); circ(1, -57, 5, I.pap, { lw: 2 }); circ(11, -52, 5, I.pap, { lw: 2 }); }
    if (hair === 'girl') { fig('M-30,-20 C-52,-10 -52,26 -44,44 C-36,40 -34,10 -28,0Z', hc); fig('M30,-20 C52,-10 52,26 44,44 C36,40 34,10 28,0Z', hc); circ(-44, 40, 7, I.red); circ(44, 40, 7, I.red); }
    ell(-34, 3, 7, 10, sk); ell(34, 3, 7, 10, sk);
    fig('M-33,-12 C-36,-46 36,-46 33,-12 C35,10 29,30 13,41 C5,46 -5,46 -13,41 C-29,30 -35,10 -33,-12Z', sk);
    c.fillStyle = o.blush || 'rgba(226,35,26,.3)'; c.beginPath(); c.ellipse(-22, 15, 7.6, 5.6, 0.2, 0, 7); c.ellipse(22, 15, 7.6, 5.6, -0.2, 0, 7); c.fill();
    if (hair === 'boy') fig('M-36,-4 C-46,-52 -14,-64 6,-54 C30,-60 46,-34 36,-4 C34,-18 30,-26 22,-31 C4,-22 -14,-24 -25,-31 C-32,-24 -34,-14 -36,-4Z', hc);
    if (hair === 'girl' || hair === 'bun') { fig('M-36,4 C-48,-58 48,-58 36,4 C33,-18 18,-30 0,-35 C-18,-30 -33,-18 -36,4Z', hc); ln('M0,-35 L0,-46', 1.6, sk); }
    if (hair === 'bald') { fig('M-34,-18 C-44,-8 -42,8 -34,10Z', hc); fig('M34,-18 C44,-8 42,8 34,10Z', hc); ln('M-12,-36 C-4,-40 6,-40 12,-37', 2, I.pap); }
    if (hair === 'topi') fig('M-34,-22 C-34,-26 -26,-56 4,-56 C30,-56 36,-34 35,-21 C14,-31 -14,-31 -34,-22Z', o.cap || I.pap);
    if (hair === 'cap') { fig('M-35,-16 C-38,-58 38,-58 35,-16 C16,-27 -16,-27 -35,-16Z', o.cap || I.blu); fig('M-6,-25 C16,-30 46,-26 58,-14 C40,-12 14,-12 -6,-25Z', o.cap || I.blu); }
    if (hair === 'pagri') {
      fig('M-40,-12 C-56,-52 -22,-74 2,-66 C34,-76 56,-46 40,-12 C20,-27 -20,-27 -40,-12Z', o.cap || I.red);
      ln('M-38,-18 C-26,-46 0,-54 22,-66 M-26,-24 C-12,-44 14,-46 38,-50 M-8,-26 C6,-36 26,-34 42,-30', 2.4); fig('M4,-66 C2,-88 20,-92 26,-84 C22,-76 18,-70 14,-64Z', o.cap || I.red);
    }
    if (hair === 'helmet') { fig('M-39,0 C-46,-62 46,-62 39,0 L30,-2 C28,-20 14,-26 0,-26 C-14,-26 -28,-20 -30,-2Z', o.cap || I.red); ln('M-20,-46 C-8,-54 8,-54 18,-47', 3, I.pap); ln('M-34,2 C-30,30 -16,44 0,46 C16,44 30,30 34,2', 3); }
    const e = o.eye || 'open', [bo, bi] = o.brow || { angry: [-4, 6], wide: [-3, -5], sad: [4, -5] }[e] || [0, 0];
    // Both eyes are drawn as the left one; the right is its mirror, so +x always points at the nose.
    for (const m of [-1, 1]) at(m * 14.5, -4, () => {
      if (e === 'shut') ln('M-9,0 C-5,6 5,6 9,0', 3); else if (e === 'happy') ln('M-9,3 C-5,-6 5,-6 9,3', 3.2); else if (e === 'dead') ln('M-6,-6 L6,6 M6,-6 L-6,6', 3.4);
      else {
        const h = e === 'wide' ? 12 : 8.5, px = look[0] * -m * 4, py = look[1] * 3;
        fig(() => { c.moveTo(-11, 1); c.quadraticCurveTo(0, -h - 3, 11, 1); c.quadraticCurveTo(0, h, -11, 1); }, '#fff', { lw: 2.6, over: true });
        c.fillStyle = I.blk; c.beginPath(); c.arc(px, py - 0.5, e === 'wide' ? 4 : 4.9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + 1.6, py - 2.3, 1.5, 0, 7); c.fill();
      }
      ln(() => { c.moveTo(-12, -14 + bo); c.quadraticCurveTo(0, -21 + (bo + bi) / 2, 11, -14 + bi); }, o.bw || 4.2);
    }, 0, -m, 1);
    ln('M1,2 C4,9 6,13 1,15 C-1,16 -4,15 -5,13', 2.4);
    const mo = o.mouth || 'smile';
    if (mo === 'smile') ln('M-12,25 C-6,32 6,32 12,25', 3); else if (mo === 'grin') { fig('M-15,22 C-8,26 8,26 15,22 C12,38 -12,38 -15,22Z', '#fff', { over: true, lw: 2.6 }); ln('M-13,28 C-6,31 6,31 13,28', 1.6); }
    else if (mo === 'open') { fig('M-13,22 C-6,19 6,19 13,22 C14,42 -14,42 -13,22Z', I.mar, { over: true }); ln('M-9,24 C-4,26 4,26 9,24', 4, '#fff'); } else if (mo === 'oh') ell(0, 28, 6, 7.5, I.mar, { over: true });
    else if (mo === 'flat') ln('M-9,27 L9,27', 3); else if (mo === 'sad') ln('M-11,31 C-6,24 6,24 11,31', 3); else if (mo === 'grit') { box(-13, 22, 26, 11, 4, '#fff', { over: true, lw: 2.6 }); ln('M-6,22 V33 M0,22 V33 M6,22 V33 M-13,27.5 H13', 1.5); }
    if (o.stache === 'thick') fig('M0,17 C-7,12 -20,14 -25,23 C-16,28 -6,26 0,22 C6,26 16,28 25,23 C20,14 7,12 0,17Z', o.sc || I.blk, { lw: 1.5 });
    if (o.stache === 'curl') { fig('M0,18 C-8,12 -20,20 -26,18 C-34,16 -33,6 -27,8 C-34,2 -42,14 -33,23 C-22,31 -7,27 0,23 C7,27 22,31 33,23 C42,14 34,2 27,8 C33,6 34,16 26,18 C20,20 8,12 0,18Z', o.sc || I.blk, { lw: 1.5 }); }
    if (o.beard) fig('M-33,2 C-36,34 -18,56 0,56 C18,56 36,34 33,2 C28,16 20,14 14,17 C6,12 -6,12 -14,17 C-20,14 -28,16 -33,2Z', hc);
    if (o.specs) { circ(-15, -3, 13, null, { lw: 3 }); circ(15, -3, 13, null, { lw: 3 }); ln('M-2,-3 H2 M-28,-4 L-35,-7 M28,-4 L35,-7', 3); }
    if (o.bindi) { c.fillStyle = I.red; c.beginPath(); c.arc(0, -19, 3.6, 0, 7); c.fill(); }
    if (o.drops) { circ(-35, 18, 4, I.yel, { lw: 2 }); circ(35, 18, 4, I.yel, { lw: 2 }); }
  }

  const api = { I, tint, on, at, fig, circ, ell, box, poly, ln, flat, dots, rays, star, puff, txt, wide, flame, match, striker, head, edition, get c() { return c; } };
  root.Ink = api;
})(self);
