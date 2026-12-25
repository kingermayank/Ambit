// Ghar: Papa and the phone, the six alarms, the wedding, the family group's roses.
(function (root) {
  'use strict';
  const K = root.Ink, F = root.Folk, A = root.Art, { I, SKIN, mix, fill, line, oval, circ, rect, poly, ring, at, within, stick, spr, txt } = K, { SC, cl, lerp, ease, pop, bump, shake, wall, sun, dots, cut, says } = A, { head, bust, who, hand } = F, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  // ---- Papa --------------------------------------------------------------------------
  const paper = () => { poly([[-104, -58], [0, -50], [104, -58], [98, 66], [0, 74], [-98, 66]], '#f4ecdd'); poly([[0, -50], [104, -58], [98, 66], [0, 74]], '#e6dcc8'); if (K.cutting) return; txt('DAINIK KHABAR', -52, -33, 12, I.ink); rect(-94, -28, 84, 2.5, 0, I.ink); txt('Screen time', -51, -9, 16, I.mirchi); txt('up 400%', -47, 8, 17, I.mirchi); for (let i = 0; i < 4; i++) rect(-84, 22 + i * 10, 82 - (i % 2) * 16, 4, 2, '#b9ae9c'); rect(12, -38, 78, 44, 3, I.sky); circ(34, -20, 9, I.haldi); fill('M12,6 L40,-16 L58,-2 L72,-14 L90,6Z', I.pudina); for (let i = 0; i < 5; i++) rect(12, 16 + i * 10, 78 - (i % 3) * 14, 4, 2, '#b9ae9c'); };
  const book = () => { fill('M-62,-34 Q-30,-46 0,-32 Q30,-46 62,-34 V34 Q30,22 0,36 Q-30,22 -62,34Z', I.mirchi); fill('M-55,-32 Q-28,-42 -2,-29 V27 Q-28,16 -55,27Z M55,-32 Q28,-42 2,-29 V27 Q28,16 55,27Z', I.pap); };
  SC.papa = {
    col: I.neel,
    back(s, v) {
      wall(v, I.neel); for (let x = v.l; x < v.r; x += 44) rect(x, v.t, 22, v.b - v.t, 0, mix(I.neel, 0.07)); rect(v.l - 2, 330, v.r - v.l + 4, v.b - 328, 0, '#8d5a3a'); rect(v.l - 2, 326, v.r - v.l + 4, 9, 0, mix(I.neel, -0.4));
      at(56, 76, () => { rect(-34, -40, 68, 80, 5, I.haldi); rect(-26, -32, 52, 64, 2, I.milk); within(() => K.c.rect(-26, -32, 52, 64), () => { rect(-26, -32, 52, 64, 0, I.sky); at(-11, -2, () => F.person(who('papa'), { col: I.pap, wear: 'shirt' }), 0, 0.27); at(12, 2, () => F.person(who('mummy'), { col: I.rani, wear: 'saree' }), 0, 0.25); at(1, 18, () => F.person(who('chhotu'), { col: I.haldi }), 0, 0.17); }); }, -0.05);
      at(302, 74, () => { rect(-32, -38, 64, 76, 4, I.pap); rect(-32, -38, 64, 20, 4, I.mirchi); txt('EXAM', 0, -23, 14, I.pap); txt('2', 0, 10, 38, I.ink); txt('days left', 0, 29, 13, I.ink); }, 0.04);
      stick(() => { rect(28, 196, 304, 130, 34, I.haldi); rect(14, 214, 58, 122, 26, mix(I.haldi, 0.14)); rect(288, 214, 58, 122, 26, mix(I.haldi, 0.14)); rect(60, 268, 240, 62, 18, mix(I.haldi, 0.06)); });
    },
    draw(s, t, v) {
      const mad = s.end === 'lose', e = mad ? Math.max(s.eye, ease(s.eb * 3)) : s.eye, k = mad ? 2 : e > 0.6 ? 1 : 0;
      at(180, 0, () => {
        at(0, 176 - e * 3, () => cut('papa' + k, [-92, -96, 92, 176], () => { at(0, 0, () => bust({ skin: 2, col: I.pap, wear: 'vest' })); head(who('papa', { tash: '#4a4256', eyes: k ? 'wide' : 'open', look: [0, 1], brow: k ? 1 : 0, mouth: k === 2 ? 'yell' : 'none' })); }), 0, 1);
        at(0, 214 + e * 84, () => { at(0, 0, () => cut('news', [-116, -70, 116, 86], paper), e * 0.02 * sin(t * 30)); for (const x of [-108, 108]) at(x, 26, () => cut('fist', [-24, -20, 24, 24], () => { oval(0, 0, 14, 12, SKIN[2]); for (let i = 0; i < 3; i++) rect(-12 + i * 8, -6, 7.4, 16, 3.6, SKIN[2]); })); });
        if (e > 0 && e < 0.4) at(0, 88, () => stick(() => txt('?', 0, 16, 62, I.haldi, { f: 'M' }), 5, 3), sin(t * 9) * 0.12); if (k) at(0, 78, () => stick(() => txt('!', 0, 16, 74, I.mirchi, { f: 'M' }), 5, 3), 0, 1 + 0.12 * sin(t * 26));
      });
      // You, with the phone inside the book
      const on = s.on && !s.end, won = s.end === 'win', q = on || won ? 1 : 0; if (q) { circ(180, 486, 128, '#a3704a'); circ(180, 486, 104, '#c08d5e'); }
      at(180, 446 - bump(s) * 3, () => {
        cut('you' + (mad ? 2 : q + (won ? 3 : 0)), [-96, -96, 96, 170], () => { bust({ col: I.rani, wear: 'hoodie' }); head(who('aru', { eyes: mad ? 'wide' : won ? 'happy' : q ? 'open' : 'open', look: mad ? [0, -1] : q ? [0, 1] : [0.9, -1], mouth: mad ? 'wobble' : won ? 'grin' : q ? 'smile' : 'flat', brow: mad ? -1 : 0, lift: q ? 1 : 0, bags: true, sweat: mad ? 0.01 : 0 })); });
        at(0, 98 + (q ? 16 : 0), () => cut('book' + q, [-80, -72, 80, 56], () => { if (q) { F.phone(0, -22, 50, 78, I.jamun); K.heart(0, -26, 0.5, I.rani); } book(); }));
        for (const x of [-60, 60]) at(x, 108 + (q ? 12 : 0), () => cut('thumb', [-20, -18, 20, 22], () => { oval(0, 0, 12, 14, SKIN[1]); })); if (q && !won) at(26, 74 - ((t * 2.6) % 1) * 26, () => cut('scr', [-12, -16, 12, 16], () => rect(-5, -9, 10, 18, 5, SKIN[1])));
      });
      A.tally(180, 340, s.got * 5, 5, on => K.heart(0, -1, 0.3, on ? I.rani : '#5a4a70'));
    },
    pic(k) { if (k === 0) { at(0, -34, () => head(who('papa', { eyes: 'wide', brow: 1, look: [0, 0.4] })), 0, 1.2); at(0, 48, paper, 0, 0.92); } else if (k === 1) { at(0, -22, () => head(who('aru', { eyes: 'sly', look: [1, -0.6], mouth: 'smirk' })), 0, 1.15); at(0, 62, () => { F.phone(0, -24, 54, 80, I.sky); book(); }); } else { at(0, 0, () => { head(who('zoya', { eyes: 'wide', mouth: 'grit', brow: -1, sweat: 0.4 })); K.rect(38, 28, 46, 74, 8, I.ink); }, 0, 1.15); } },
  };

  // ---- Snooze ------------------------------------------------------------------------------
  SC.snooze = {
    col: I.haldi,
    back(s, v) {
      wall(v, '#ffb019'); dots(v, 52, 7, '#ffc64a'); stick(() => { rect(34, 96, 292, v.b - 60, 40, '#8d5a3a'); }, 6, 5); rect(52, 116, 256, v.b, 26, I.pap); stick(() => rect(78, 136, 204, 130, 36, I.sky), 4, 4); for (let i = 0; i < 4; i++) line(`M${104 + i * 50},148 V254`, 5, mix(I.sky, -0.4));
    },
    draw(s, t, v) {
      const lost = s.end === 'lose', won = s.end === 'win', left = s.list.filter(a => a.left && s.b >= a.t).length, [jx] = shake(t, lost ? 3 : left > 2 && !s.end ? 1.4 : 0, 60);
      at(180 + jx, 214, () => cut('zzz' + (lost ? 1 : won ? 2 : 0), [-100, -110, 100, 100], () => head(who('zoya', { specs: false, bags: true, eyes: lost ? 'wide' : 'shut', brow: lost ? -1 : 0, mouth: lost ? 'yell' : won ? 'smile' : 'drool', blush: won }))), 0.05 + 0.02 * sin(t * 2), 1.5);
      at(180, 318, () => cut('quilt', [-150, -20, 150, Math.max(200, v.b - 300)], () => { fill(`M-138,10 C-90,-14 -40,8 0,-2 C50,-14 90,8 138,4 V${v.b} H-138Z`, I.rani); for (let j = 0; j < 5 && !K.cutting; j++) for (let i = 0; i < 5; i++) if (i < 4 || j % 2 === 0) circ(-112 + i * 56 + (j % 2) * 28, 40 + j * 50, 11, mix(I.rani, -0.3)); }));
      if (!lost) for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1; A.zed(256 + q * 40 + 6 * sin(q * 9), 156 - q * 80, 0.6 + q * 0.6, q > 0.8 ? (1 - q) * 5 : 1); }
      for (const [i, a] of s.list.entries()) {
        if (s.b < a.t) continue; const age = s.b - Math.max(a.t, 0), off = a.off >= 0 ? s.b - a.off : -1;
        if (off >= 0) { if (off < 1.16) { at(a.x, a.y - off * 26, () => stick(() => txt(a.left ? '5 min' : 'Snooze', 0, 0, 30, I.neel, { f: 'M' }), 4.5, 2), -0.1, pop(off * 3) * (off > 0.8 ? (1.2 - off) * 2.5 : 1) + 0.01); } if (!a.left || off < 0.9) continue; }
        const r = s.end ? 0 : sin(t * 48 + i * 2) * 0.2; at(a.x, a.y - (s.end ? 0 : Math.abs(sin(t * 24 + i)) * 5), () => { if (!s.end) for (const d of [-1, 1]) for (let k = 0; k < 2; k++) line(`M${d * (48 + k * 10)},${-16 - k * 3} q${d * 7},16 0,${32 + k * 6}`, 4.5, (t * 6 + k) % 2 < 1.2 ? I.mirchi : I.pap); cut('al' + a.kind, [-52, -58, 52, 58], () => A.alarm(a.kind)); }, r, pop(age * 2.5) * 1.02 + 0.01);
      }
    },
    pic(k) { if (k === 0) { at(0, 0, () => head(who('aru', { eyes: 'shut', mouth: 'drool' })), -0.1, 1.15); at(70, -52, () => A.alarm(0), 0.2, 0.85); } else if (k === 1) { at(0, 6, () => head(who('sim', { eyes: 'sly', mouth: 'smirk' })), 0, 1.1); at(-66, 62, () => A.alarm(1), -0.2); } else { rect(-86, 6, 172, 74, 26, I.rani); at(0, -6, () => head(who('zoya', { eyes: 'half', mouth: 'flat' })), 0, 1.1); rect(-94, 40, 188, 52, 22, mix(I.rani, 0.14)); } },
  };

  // ---- Pair ------------------------------------------------------------------------------------
  // Whole people, feet at 0,0.
  const ROBE = { tau: ['#f2efe6', I.aam], nana: [I.jamun, I.haldi], dadi: ['#f3ecff', I.jamun], mausi: [I.pudina, I.haldi] };
  function standing(w, o = {}) {
    if (w === 'kutta') return at(0, 0, () => A.dog({ tongue: true, wag: o.wag || 0 }), 0, 1.35);
    if (w === 'chhotu') { for (const x of [-15, 15]) { rect(x - 8, -46, 16, 40, 6, SKIN[2]); rect(x - 13, -12, 27, 13, 6, I.neel); } rect(-28, -118, 56, 78, 16, I.haldi); rect(-27, -62, 54, 30, 8, I.neel); at(0, -152, () => head(who('chhotu', { eyes: o.e || 'open', wink: !o.e })), 0.08, 0.92); return; }
    if (w === 'dost') { for (const x of [-18, 18]) { rect(x - 11, -92, 22, 84, 8, '#3c5a9a'); rect(x - 16, -14, 34, 15, 7, I.pap); } rect(-40, -176, 80, 98, 26, I.firozi); line('M-34,-150 L-58,-104 L-40,-88', 17, I.firozi); line('M34,-150 L60,-128 L52,-164', 17, I.firozi); circ(52, -170, 11, SKIN[3]); rect(48, -190, 8, 18, 4, SKIN[3]); at(0, -212, () => { head(who('dev', { mouth: o.m || 'grin' })); rect(-38, -6, 34, 21, 8, I.ink); rect(4, -6, 34, 21, 8, I.ink); line('M-6,0 H6', 5); }, 0, 0.92); return; }
    const [c1, c2] = ROBE[w], her = w === 'dadi' || w === 'mausi'; for (const x of [-20, 20]) { oval(x, -6, 17, 8, her ? SKIN[1] : SKIN[2]); line(`M${x - 11},-7 q11,-10 22,0`, 5, I.mirchi); }
    if (her) { fill('M-34,-176 C-60,-120 -62,-60 -58,-12 H58 C62,-60 60,-120 34,-176Z', c1); if (!K.cutting) within('M-34,-176 C-60,-120 -62,-60 -58,-12 H58 C62,-60 60,-120 34,-176Z', () => { rect(-70, -30, 140, 20, 0, c2); fill('M-50,-190 L-10,-190 L60,-20 L20,-10Z', c2); }); }
    else { for (const x of [-20, 20]) rect(x - 15, -70, 30, 62, 8, I.pap); fill('M-38,-174 C-50,-120 -50,-80 -46,-44 H46 C50,-80 50,-120 38,-174Z', c1); fill('M-38,-174 L-10,-178 L-16,-44 L-40,-44 C-50,-90 -48,-130 -38,-174Z M38,-174 L10,-178 L16,-44 L40,-44 C50,-90 48,-130 38,-174Z', c2); }
    const up = o.bless; line('M-36,-156 L-56,-108 L-40,-82', 19, her ? c1 : c2); if (up) { line('M36,-156 L64,-120 L46,-70', 19, her ? c1 : c2); circ(44, -62, 12, SKIN[1]); } else line('M36,-156 L56,-108 L40,-82', 19, her ? c1 : c2); circ(-38, -76, 11, SKIN[w === 'tau' || w === 'nana' ? 2 : 1]); if (!up) circ(38, -76, 11, SKIN[w === 'tau' || w === 'nana' ? 2 : 1]);
    const f = { tau: who('tau'), nana: who('tau', { hair: 'pagdi', hc: I.rani, bc: '#c9c3cf', specs: '#24123a' }), dadi: who('dadi'), mausi: who('mummy', { hair: 'bun', skin: 0, specs: I.mirchi }) }[w]; at(0, -212, () => head(Object.assign({}, f, { eyes: o.e || 'open', look: o.look || [0, 0.8], brow: o.brow || 0, mouth: f.tash ? 'none' : o.m || 'smile' })), 0, 0.98);
  }
  function kneeler(k) { rect(-12, -52, 60, 44, 20, I.aam); rect(18, -28, 58, 24, 12, I.pap); rect(62, -18, 24, 18, 8, I.mirchi); line('M-4,-38 L-46,-14', 18, I.aam); circ(-52, -10, 11, SKIN[1]); at(-14, -72, () => head(who('aru', { eyes: k ? 'wide' : 'happy', mouth: k ? 'wobble' : 'smile', bags: false })), -0.5, 0.72); }
  SC.pair = {
    col: I.rani,
    back(s, v) {
      wall(v, I.rani); for (let i = -6; i < 9; i++) poly([[180, v.t - 160], [180 + i * 70, 420], [180 + i * 70 + 35, 420]], mix(I.rani, 0.1)); const w = v.r - v.l; rect(v.l - 2, 404, w + 4, v.b - 400, 0, '#a11149'); rect(v.l - 2, 404, w + 4, 8, 0, I.haldi); rect(70, 412, 220, v.b, 0, I.mirchi); rect(78, 412, 5, v.b, 0, I.haldi); rect(277, 412, 5, v.b, 0, I.haldi);
      for (let k = 0; k < Math.ceil(w / 120) + 1; k++) { const x = v.l + k * 120; for (let i = 0; i <= 10; i++) { const q = i / 10, y = Math.max(v.t, -40) + 44 + 46 * 4 * q * (1 - q); circ(x + q * 120, y, 11, i % 2 ? I.aam : I.haldi); } for (let i = 0; i < 4; i++) circ(x, Math.max(v.t, -40) + 52 + i * 19, 10, i % 2 ? I.haldi : I.aam); }
    },
    draw(s, t, v) {
      const p0 = Math.max(0, (s.b - s.t0) / s.dur), i = Math.min(s.line.length - 1, Math.max(0, s.i)), fr = s.end ? 0.5 : cl(p0 - i), slide = (j, f) => { const d = j - i; if (d === 0) return f < 0.16 && i > 0 || i === 0 && s.b < s.t0 ? lerp(j === 0 ? 0 : 200, 0, ease(f / 0.16)) : f > 0.9 ? -((f - 0.9) / 0.1) * 40 : 0; return d === 1 ? 172 : d === -1 && f < 0.2 ? lerp(-40, -330, f / 0.2) : null; };
      for (const j of [i + 1, i - 1, i]) {
        const p = s.line[j]; if (!p) continue; const x = slide(j, fr); if (x === null) continue; const near = j === i, lost = s.end === 'lose' && near, key = p.who + (lost ? 'L' : p.done && p.old ? 'B' : ''), m = lost ? { e: 'wide', m: 'o', brow: p.old ? 1 : 0, look: [0, 1] } : p.done && p.old ? { e: 'happy', m: 'grin', bless: true } : {};
        at(180 + x, 486 - (near ? bump(s) * 5 : 0), () => cut('st' + key, p.who === 'kutta' ? [-122, -176, 128, 16] : [-96, -312, 96, 16], () => standing(p.who, m)), 0, near ? 1.1 : 0.88);
        if (near && p.done && p.old && s.b - p.done < 1.1) A.says(180 + x - 70, 196 - 10 * ease((s.b - p.done) * 2), ['Jeete raho!', 'Khush raho!', '₹501!', 'So thin!'][j % 4], 160 + x, 250, { z: pop((s.b - p.done) * 4), r: -0.06, size: 25 });
      }
      const q = s.end ? cl(s.b - s.bow < 1.2 || s.end === 'lose' && s.line[i] && s.line[i].done ? 1 : 0) : 1 - cl((s.b - s.bow - 0.7) * 3), cur = s.line[i], bad = s.end === 'lose';
      if (q > 0 && s.b - s.bow < 9) at(lerp(420, 262, ease((s.b - s.bow) * 6)) + (1 - q) * 160, 480, () => cut('kneel' + (bad ? 1 : 0), [-90, -140, 110, 14], () => kneeler(bad)));
      else at(306, 520 - bump(s) * 4, () => cut('wait' + (bad ? 1 : 0), [-90, -90, 90, 160], () => F.person(who('aru', { bags: false, eyes: bad ? 'wide' : 'open', mouth: bad ? 'wobble' : 'flat', look: [-1, -0.6] }), { col: I.aam, wear: 'kurta' })), 0, 0.72);
      if (bad && cur && !cur.done && cur.old) A.says(112, 150, 'Namaste bhi nahi?', 170, 230, { size: 23, r: -0.05, z: pop(s.eb * 3) });
      if (bad && cur && cur.who === 'kutta') A.says(110, 280, 'Bhow?', 150, 360, { size: 27, r: -0.06, z: pop(s.eb * 3) }); else if (bad && cur && !cur.old) A.says(100, 190, 'Bhai, kya kar raha?', 160, 262, { size: 22, r: -0.05, z: pop(s.eb * 3) });
    },
    pic(k) { if (k === 0) at(-6, 74, () => kneeler(0), 0, 1.35); else if (k === 1) { at(-20, 0, () => head(who('dadi', { eyes: 'happy', mouth: 'grin' })), -0.06, 1.12); at(62, 68, () => F.palm(1, { sleeve: I.jamun }), 0.14, 0.98); } else { at(0, -16, () => head(who('aru', { bags: false, eyes: 'happy', mouth: 'none', blush: true })), 0, 1.1); at(0, 66, () => F.namaste(1, I.haldi), 0, 0.82); } },
  };

  // ---- Morning -------------------------------------------------------------------------------------
  function gm(kind) { // the pictures every family group sends at six in the morning
    const bg = { rose: '#ffd3e0', sun: '#ff9d3c', chai: '#ffe39a', baby: '#bfe9ff', dove: '#8fd4ff', lotus: '#ffc3dd' }[kind]; rect(-50, -50, 100, 100, 0, bg);
    if (kind === 'rose') { line('M0,8 V50', 5, I.pudina); oval(12, 26, 12, 6, I.pudina, -0.5); circ(0, -10, 22, I.mirchi); ring(0, -10, 13, 4, mix(I.mirchi, 0.25), 0.4, 4.6); ring(1, -10, 6, 4, mix(I.mirchi, 0.25), 2, 6.4); }
    if (kind === 'sun') { K.burst(0, -4, 12, '#ffc14d', 70); circ(0, -4, 22, I.haldi); circ(-7, -8, 3, I.ink); circ(7, -8, 3, I.ink); line('M-9,2 Q0,11 9,2', 3.4); }
    if (kind === 'chai') { at(0, -2, () => A.cup(), 0, 0.8); K.heart(0, 0, 0.26, I.mirchi); line('M-8,-28 q-5,-6 0,-12 M6,-28 q-5,-6 0,-12', 3.4, I.pap); }
    if (kind === 'baby') { circ(0, -6, 24, SKIN[0]); circ(-8, -8, 3.4, I.ink); circ(8, -8, 3.4, I.ink); oval(0, 4, 6, 5, I.mirchi); circ(-15, 0, 5, '#ff9da6'); circ(15, 0, 5, '#ff9da6'); line('M-2,-30 q4,-10 9,-4', 4, I.hair); }
    if (kind === 'dove') { fill('M-34,2 C-10,8 2,-6 10,-14 C16,-22 28,-20 30,-12 L38,-8 L29,-6 C24,14 -2,20 -20,12Z', I.pap); fill('M-8,-2 C-22,-20 -20,-34 -10,-40 C-2,-26 10,-18 12,-8Z', I.pap); circ(25, -13, 2.4, I.ink); line('M38,-7 q6,8 12,6', 2.6, I.pudina); }
    if (kind === 'lotus') { for (const a of [-1.1, -0.6, 1.1, 0.6]) at(0, 14, () => oval(0, -22, 9, 24, '#ff7fae'), a); oval(0, -8, 10, 25, I.rani); oval(0, 18, 34, 7, I.pudina); }
    for (const [x, y] of [[-38, -36], [37, -30], [36, 20], [-38, 14]]) K.spiky(x, y, 6, 2, 4, I.pap);
    txt('Good', 0, 32, 22, I.mirchi, { f: 'M', line: '#fff', lw: 5 }); txt('Morning', 0, 47, 20, I.mirchi, { f: 'M', line: '#fff', lw: 5 });
  }
  function photo(kind) {
    rect(-50, -50, 100, 100, 0, { selfie: I.jamun, notes: '#f4efe2', food: I.aam, dog: I.pista, gang: I.neel, marks: '#f4efe2', sunset: '#ff7a59', cat: '#ffd58a', shoes: I.steel }[kind]);
    if (kind === 'selfie') at(2, 8, () => head(who('zoya', { bags: false, eyes: 'open', mouth: 'smile', wink: true })), -0.12, 0.66);
    if (kind === 'notes') { for (let i = 0; i < 6; i++) rect(-40, -32 + i * 13, 80 - (i * 17) % 30, 4, 2, i % 3 ? '#9aa6c4' : I.neel); line('M-30,40 H30', 3, I.mirchi); }
    if (kind === 'food') { circ(0, 0, 40, I.steel); A.noodles(30); }
    if (kind === 'dog') at(6, 42, () => A.dog({ tongue: true }), 0, 0.82);
    if (kind === 'gang') { at(-20, 14, () => head(who('sim', { mouth: 'grin' })), -0.1, 0.46); at(20, 14, () => head(who('noor', { mouth: 'grin' })), 0.1, 0.46); }
    if (kind === 'marks') { txt('Maths', 0, -26, 19, I.ink); txt('92', 0, 23, 38, I.mirchi, { f: 'M' }); ring(0, 11, 29, 3.5, I.mirchi, 0.4, 6.4); }
    if (kind === 'sunset') { circ(0, 8, 24, I.haldi); rect(-50, 12, 100, 40, 0, '#3f3aa8'); for (let i = 0; i < 3; i++) rect(-20 + i * 4, 18 + i * 9, 40 - i * 8, 4, 2, I.haldi); }
    if (kind === 'cat') { fill('M-26,-6 L-28,-36 L-10,-24 H10 L28,-36 L26,-6Z', '#5e586f'); circ(0, 2, 28, '#5e586f'); for (const x of [-11, 11]) { oval(x, -2, 7, 8, I.haldi); oval(x, -2, 2.4, 7, I.ink); } line('M-4,12 L0,15 L4,12 M-34,8 h-10 M34,8 h10 M-34,15 l-9,3 M34,15 l9,3', 3, I.pap); }
    if (kind === 'shoes') for (const x of [-22, 22]) at(x, 4, () => { rect(-14, -30, 28, 62, 14, I.mirchi); rect(-14, 14, 28, 18, 9, I.pap); line('M-7,-12 H7 M-7,-3 H7 M-7,6 H7', 3, I.pap); }, x > 0 ? 0.12 : -0.12);
  }
  SC.morning = {
    col: I.firozi,
    back(s, v) { wall(v, I.firozi); dots(v, 46, 5, mix(I.firozi, 0.1)); txt('Storage', 14, 42, 24, I.pap, { a: 'left' }); rect(112, 24, 236, 22, 11, mix(I.firozi, 0.3)); rect(115, 27, 226, 16, 8, I.mirchi); txt('99% full', 228, 41, 15.5, I.pap); },
    draw(s, t) {
      s.list.forEach((p, i) => {
        const q = p.off ? (s.b - p.off) * 1.6 : 0; if (q > 1 && p.gm) return; const bad = p.off && !p.gm;
        at(p.x, p.y + (p.gm && q ? q * q * 90 : 0), () => cut((p.gm ? 'g' : 'p') + p.kind, [-62, -62, 62, 62], () => { rect(-51, -51, 102, 102, 10, I.pap); within(() => K.c.roundRect(-51, -51, 102, 102, 10), () => (p.gm ? gm : photo)(p.kind)); }), p.gm && q ? q * 1.2 : bad ? sin(t * 40) * 0.05 : 0, p.gm && q ? 1 - q * 0.85 : 1);
        if (bad) at(p.x, p.y, () => stick(() => line('M-26,-26 L26,26 M26,-26 L-26,26', 15, I.mirchi), 5, 3), 0, pop(s.eb * 3) + 0.01);
      });
      if (s.end === 'win') at(180, 290, () => { cut('free', [-130, -70, 130, 70], () => { rect(-112, -48, 224, 96, 24, I.pudina); txt('4 GB free', 0, 17, 44, I.pap, { f: 'M', max: 200 }); }); }, -0.06, pop(s.eb * 1.6) + 0.01);
    },
    pic(k) { if (k === 0) { at(0, 0, () => { rect(-51, -51, 102, 102, 10, I.pap); within(() => K.c.roundRect(-51, -51, 102, 102, 10), () => gm('rose')); }, -0.05, 1.6); } else if (k === 1) { rect(-72, -78, 144, 156, 24, I.mirchi); rect(-52, -58, 104, 82, 10, I.pap); for (let i = 0; i < 6; i++) rect(-44 + (i % 3) * 31, -50 + Math.floor(i / 3) * 35, 26, 30, 4, [I.haldi, I.rani, I.sky, I.pudina, I.aam, I.jamun][i]); circ(-24, 50, 6, I.pap); circ(24, 50, 6, I.pap); line('M-14,60 Q0,46 14,60', 6, I.pap); } else { at(0, 0, () => head(who('tau', { eyes: 'happy' })), 0, 1.15); at(-62, 58, () => { line('M0,0 V40', 6, I.pudina); circ(0, -4, 22, I.mirchi); ring(0, -4, 12, 4, mix(I.mirchi, 0.25), 0.4, 4.6); }, -0.2); } },
  };
})(self);
