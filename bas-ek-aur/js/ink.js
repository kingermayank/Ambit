// The sticker sheet. Everything in the game is a flat shape with no outline, and
// anything that matters is die-cut: stick(fn) draws fn three times, first as a flat
// shadow, then fat and white, then as itself.
(function (root) {
  'use strict';
  const I = {
    ink: '#24123a', pap: '#ffffff', milk: '#fff3d9', rani: '#ff2f72', haldi: '#ffc31f', firozi: '#11b3ac', neel: '#2f5bff', mirchi: '#ec3527',
    aam: '#ff8a1e', pudina: '#22b768', jamun: '#5b2ca3', sky: '#69c9f4', pista: '#97dab3', sand: '#e8cd9d', steel: '#cdd5df', wood: '#a7633a', road: '#5e586f', hair: '#2a1836', grey: '#8d8799', gold: '#ffd75e',
  };
  const SKIN = ['#f3c08f', '#dd9a65', '#bd7443', '#8f4f2d'];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  let c = null, halo = 0, haloCol = '#fff', filter = null, SH = '#00000033';

  // ---- Colour ---------------------------------------------------------------
  const rgb = h => { h = h.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const memo = new Map();
  // mix('#aabbcc', 0.2) is darker by a fifth, -0.2 lighter. Dark tones lean towards plum, so shadows stay warm.
  function mix(col, f) { const k = col + f; let v = memo.get(k); if (!v) { const a = rgb(col), to = f > 0 ? [48, 12, 66] : [255, 255, 255], q = Math.abs(f); v = hex(a.map((x, i) => x + (to[i] - x) * q)); memo.set(k, v); } return v; }
  const alpha = (col, a) => { const [r, g, b] = rgb(filter ? filter(col) : col); return `rgba(${r},${g},${b},${a})`; };
  const lum = col => { const [r, g, b] = rgb(col); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
  // Looks for the whole sheet: a dead phone's black glass, and stickers not won yet.
  const LOOKS = { glass: col => { const v = lum(col); return hex([14 + v * 62, 10 + v * 52, 22 + v * 74]); }, lock: col => { const v = lum(col); return hex([150 + v * 70, 142 + v * 72, 160 + v * 66]); } };
  function wear(name) { filter = name ? LOOKS[name] : null; }
  const C = col => { if (!filter || col[0] !== '#') return col; const k = (filter === LOOKS.glass ? 'g' : 'l') + col; let v = memo.get(k); if (!v) memo.set(k, v = filter(col)); return v; };

  // ---- Shapes ---------------------------------------------------------------------
  const paths = new Map();
  function trace(d) { if (typeof d !== 'string') { c.beginPath(); d(c); return null; } let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); return p; }
  function fill(d, col) {
    const p = trace(d);
    if (halo) { c.fillStyle = c.strokeStyle = haloCol; c.lineWidth = halo * 2; if (p) { c.stroke(p); c.fill(p); } else { c.stroke(); c.fill(); } return; }
    c.fillStyle = typeof col === 'string' ? C(col) : col; p ? c.fill(p) : c.fill();
  }
  function line(d, w, col = I.ink, dash) {
    const p = trace(d); c.lineWidth = halo ? w + halo * 2 : w; c.strokeStyle = halo ? haloCol : C(col); if (dash && !halo) c.setLineDash(dash);
    p ? c.stroke(p) : c.stroke(); if (dash && !halo) c.setLineDash([]);
  }
  const oval = (x, y, rx, ry, col, r = 0) => fill(() => c.ellipse(x, y, Math.abs(rx), Math.abs(ry), r, 0, 7), col);
  const circ = (x, y, r, col) => fill(() => c.arc(x, y, Math.max(0, r), 0, 7), col);
  const rect = (x, y, w, h, r, col) => fill(() => (r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h)), col);
  const poly = (a, col) => fill(() => { a.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); }, col);
  const ring = (x, y, r, w, col, a = 0, b = 7) => line(() => c.arc(x, y, r, a, b), w, col);
  function at(x, y, fn, r = 0, z = 1, zy = z) { c.save(); c.translate(x, y); if (r) c.rotate(r); if (z !== 1 || zy !== 1) c.scale(z, zy); fn(); c.restore(); }
  // Draw only inside a shape. Skipped while cutting, because the shape itself is the edge.
  function within(d, fn) { if (halo) return; c.save(); const p = trace(d); p ? c.clip(p) : c.clip(); fn(); c.restore(); }
  function stick(fn, w = 5.5, sh = 3.5) {
    if (halo) return fn();
    if (sh && !inside) { halo = w; haloCol = C(SH); c.save(); c.translate(0, sh); fn(); c.restore(); }
    halo = w; haloCol = C('#ffffff'); fn(); halo = 0; fn();
  }
  const shade = col => { SH = col; };

  // ---- Sprites ----------------------------------------------------------------------
  // A figure is many shapes drawn three times over, so it is drawn once on a sheet of its
  // own and copied from then on. b is the room it needs: [left, top, right, bottom] around
  // 0,0. Give it a new key when it looks different. The shadow is added to the finished cut-out.
  let px = 2, inside = false, direct = false; const sprites = new Map();
  const flush = () => sprites.clear();
  // For a picture drawn once, at a size of its own: straight to the page, and nothing kept.
  function still(fn) { direct = true; try { fn(); } finally { direct = false; } }
  function scale(v) { if (Math.abs(v - px) > 1e-6) { px = v; flush(); } }
  function spr(key, b, fn, sh = 3.5) {
    if (halo || filter || inside || direct) return fn();
    let e = sprites.get(key);
    if (!e) {
      const w = Math.max(1, Math.ceil((b[2] - b[0]) * px)), h = Math.max(1, Math.ceil((b[3] - b[1]) * px)), page = () => { const q = document.createElement('canvas'); q.width = w; q.height = h; return [q, q.getContext('2d')]; };
      const [a, g] = page(), was = c; g.lineCap = g.lineJoin = 'round'; g.scale(px, px); g.translate(-b[0], -b[1]); c = g; inside = true; fn(); inside = false; c = was; e = a;
      if (sh) { const [z, q] = page(); q.shadowColor = 'rgba(36,10,52,.28)'; q.shadowOffsetY = sh * px; q.drawImage(a, 0, 0); e = z; }
      sprites.set(key, e);
    }
    c.drawImage(e, b[0], b[1], e.width / px, e.height / px);
  }

  // ---- Lettering ----------------------------------------------------------------------
  // f: M is Modak, the fat one; A is Anek Latin. line: colour of an edge, lw its full width.
  const FACE = { M: s => `400 ${s}px Modak`, A: s => `800 ${s}px "Anek Latin", "Anek Devanagari"`, B: s => `600 ${s}px "Anek Latin", "Anek Devanagari"` };
  function txt(str, x, y, size, col = I.ink, o = {}) {
    c.font = FACE[o.f || 'A'](size); c.textAlign = o.a || 'center'; c.textBaseline = 'alphabetic';
    if (o.max) { const w = c.measureText(str).width; if (w > o.max) { size *= o.max / w; c.font = FACE[o.f || 'A'](size); } }
    if (halo) { c.strokeStyle = c.fillStyle = haloCol; c.lineWidth = halo * 2 + (o.lw || 0); c.strokeText(str, x, y); c.fillText(str, x, y); return size; }
    if (o.sh) { c.fillStyle = c.strokeStyle = C(o.sh[2]); if (o.lw) { c.lineWidth = o.lw; c.strokeText(str, x + o.sh[0], y + o.sh[1]); } c.fillText(str, x + o.sh[0], y + o.sh[1]); }
    if (o.line) { c.strokeStyle = C(o.line); c.lineWidth = o.lw || 6; c.strokeText(str, x, y); }
    c.fillStyle = C(col); c.fillText(str, x, y); return size;
  }
  const wide = (str, size, f = 'A') => { c.font = FACE[f](size); return c.measureText(str).width; };
  // Breaks a line in two near the middle, or at a comma if one is close.
  function halves(str) {
    const w = str.split(' '); if (w.length < 2) return [str]; const cost = i => Math.abs(w.slice(0, i).join(' ').length - str.length / 2) - (/[,.]$/.test(w[i - 1]) ? 6 : 0);
    let cut = 1; for (let i = 2; i < w.length; i++) if (cost(i) < cost(cut)) cut = i; return [w.slice(0, cut).join(' '), w.slice(cut).join(' ')];
  }
  // A word as a sticker of its own: fat letters, white edge.
  const shout = (str, x, y, size, col, o = {}) => at(x, y, () => stick(() => txt(str, 0, 0, size, col, { f: 'M', max: o.max }), o.w || Math.max(4, size * 0.1), o.sh === undefined ? size * 0.07 : o.sh), o.r || 0, o.z || 1);

  // ---- Small things used everywhere --------------------------------------------------------
  const HEART = 'M0,30 C-10,20 -34,4 -34,-14 C-34,-30 -12,-36 0,-18 C12,-36 34,-30 34,-14 C34,4 10,20 0,30Z';
  const BOLT = 'M6,-34 L-20,6 H-3 L-8,34 L20,-8 H3Z';
  const STAR = 'M0,-30 L8.6,-10 30,-8.4 13.6,5.6 18.8,27 0,15.4 -18.8,27 -13.6,5.6 -30,-8.4 -8.6,-10Z';
  const heart = (x, y, z, col = I.rani, r = 0) => at(x, y, () => fill(HEART, col), r, z);
  const bolt = (x, y, z, col = I.haldi, r = 0) => at(x, y, () => fill(BOLT, col), r, z);
  function burst(x, y, n, col, R, turn = 0) { fill(() => { for (let i = 0; i < n; i++) { const a = turn + i * 2 * PI / n; c.moveTo(x, y); c.lineTo(x + cos(a) * R, y + sin(a) * R); c.lineTo(x + cos(a + PI / n) * R, y + sin(a + PI / n) * R); } }, col); }
  function spiky(x, y, R, r, n, col, turn = 0) { fill(() => { for (let i = 0; i < n * 2; i++) { const a = turn + i * PI / n, q = i % 2 ? r : R; i ? c.lineTo(x + cos(a) * q, y + sin(a) * q) : c.moveTo(x + cos(a) * q, y + sin(a) * q); } c.closePath(); }, col); }
  // A battery lying on its side, n of max cells full. Drawn from its left end, 0,0 is the middle of that end.
  function battery(n, max, o = {}) {
    const w = o.w || 52, h = o.h || 26, low = n <= 1, col = o.col || (low ? I.mirchi : I.pudina), e = h * 0.12;
    rect(0, -h / 2, w, h, h * 0.3, I.ink); rect(w - 1, -h * 0.2, h * 0.22, h * 0.4, h * 0.1, I.ink); rect(e, -h / 2 + e, w - 2 * e, h - 2 * e, h * 0.2, I.pap);
    const g = (w - 2 * e - h * 0.08) / max; for (let i = 0; i < Math.ceil(n); i++) rect(e + h * 0.08 + i * g, -h / 2 + e + h * 0.08, (g - h * 0.08) * Math.min(1, n - i), h - 2 * e - h * 0.16, h * 0.1, col);
  }
  function speech(x, y, w, h, tx, ty, col = I.pap) { fill(() => { c.moveTo(x + (tx > x ? 1 : -1) * 0 - 13, y + (ty > y ? h / 2 - 6 : -h / 2 + 6)); c.lineTo(tx, ty); c.lineTo(x + 13, y + (ty > y ? h / 2 - 6 : -h / 2 + 6)); c.closePath(); }, col); rect(x - w / 2, y - h / 2, w, h, Math.min(20, h / 2.4), col); }

  const K = { I, SKIN, mix, alpha, wear, shade, fill, line, oval, circ, rect, poly, ring, at, within, stick, spr, still, scale, flush, txt, wide, halves, shout, heart, bolt, burst, spiky, battery, speech, HEART, BOLT, STAR, get c() { return c; }, get cutting() { return halo > 0; }, on(x) { c = x; c.lineCap = c.lineJoin = 'round'; halo = 0; } };
  root.Ink = K;
})(self);
