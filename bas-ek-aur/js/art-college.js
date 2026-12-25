// College: two roll numbers, one minute to midnight, the lecture after lunch, the group photo.
(function (root) {
  'use strict';
  const K = root.Ink, F = root.Folk, A = root.Art, { I, SKIN, mix, fill, line, oval, circ, rect, poly, ring, at, within, stick, spr, txt, wide } = K, { SC, cl, lerp, ease, pop, bump, shake, wall, sun, dots, cut, says } = A, { head, bust, who, hand } = F, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const BOARD = '#1f7a5c';

  // ---- Proxy ----------------------------------------------------------------------------------
  function pillow() { // your friend, as far as sir can tell
    fill('M-46,40 C-60,-10 -54,-64 -40,-78 C-20,-70 20,-70 40,-78 C54,-64 60,-10 46,40Z', '#efe8ff'); if (!K.cutting) { line('M-34,30 C-44,-6 -40,-40 -32,-60 M34,30 C44,-6 40,-40 32,-60', 4, '#cfc3ee'); for (const x of [-17, 17]) circ(x, -20, 6.5, I.ink); line('M-17,4 Q0,20 19,2', 5); } bust({ col: I.rani, wear: 'hoodie' }); fill('M-46,-54 C-46,-104 46,-104 46,-54Z', I.neel); rect(-48, -62, 96, 13, 6, mix(I.neel, 0.2));
  }
  SC.proxy = {
    col: '#ffd36b',
    back(s, v) {
      wall(v, '#ffd36b'); rect(v.l - 2, 300, v.r - v.l + 4, v.b, 0, '#e8a33d'); stick(() => { rect(26, -8, 308, 214, 8, '#8d5a3a'); rect(36, 2, 288, 194, 4, BOARD); }, 5, 4); txt('Attendance', 54, 36, 22, '#d8f0e2', { a: 'left' }); line('M54,44 H160', 3, '#d8f0e2'); txt('75% or else', 54, 66, 17, '#9fd6bd', { a: 'left' });
    },
    draw(s, t, v) {
      const lost = s.end === 'lose', won = s.end === 'win', i = cl(s.i, 0, s.calls.length - 1), n = s.calls[i], fr = s.end ? 1 : (s.b - s.t0) / s.dur - s.i, up = s.hand !== undefined && s.b - s.hand < 0.9;
      at(104, 176 - bump(s) * 2, () => cut('prof' + (lost ? 1 : 0), [-90, -100, 90, 120], () => { bust({ skin: 1, col: I.jamun, wear: 'sweater' }); head(who('prof', { look: lost ? [0.6, 1] : [0, 1], eyes: lost ? 'wide' : 'half', brow: lost ? 1 : 0, mouth: lost ? 'yell' : 'flat' })); }), 0, 0.92);
      cut('desk', [0, 236, 360, 340], () => { rect(18, 252, 324, 22, 6, '#b0764d'); rect(34, 270, 292, 56, 4, '#8d5a3a'); poly([[62, 252], [150, 252], [142, 236], [70, 236]], I.mirchi); });
      if (s.i >= 0) at(238, 118, () => { cut('bub', [-104, -76, 92, 80], () => K.speech(0, 0, 150, 116, -86, 44, I.pap)); txt(String(n), 0, 32, 92, lost ? I.mirchi : I.ink, { max: 126 }); }, lost ? sin(t * 40) * 0.03 : 0, 0.82 + 0.18 * pop(fr * 4));
      for (const [x, k] of [[112, 0], [256, 1]]) { const ph = s.ok.length % 2 === (k ? 0 : 1) && up; at(x, 420 - (ph ? 12 : 0) - bump(s) * 2, () => { if (up && k === 0 || ph && k) at(k ? 44 : -48, 28, () => cut('arm' + k, [-30, -150, 30, 40], () => { rect(-12, -92, 24, 124, 12, k ? I.rani : I.pudina); circ(0, -98, 16, SKIN[1]); for (let j = 0; j < 4; j++) rect(-15 + j * 7.6, -126, 7, 28, 3.5, SKIN[1]); }), k ? 0.2 : -0.12); k ? cut('pil', [-86, -112, 86, 176], () => pillow()) : cut('me' + (lost ? 2 : up ? 1 : 0), [-90, -100, 90, 176], () => { bust({ col: I.pudina }); head(who('aru', { bags: false, eyes: lost ? 'wide' : 'open', look: lost ? [0, -1] : [0.2, -1], mouth: lost ? 'wobble' : up ? 'yell' : 'flat', brow: lost ? -1 : 0, sweat: lost ? 0.3 : 0 })); }); }, k && lost ? 0.5 * ease(s.eb * 2) : 0, 0.92); }
      if (up && !lost) says(s.ok.length % 2 ? 140 : 236, 306, s.ok.length % 2 ? 'Present, sir!' : 'PRESENT, SIR', s.ok.length % 2 ? 112 : 256, 352, { size: s.ok.length % 2 ? 24 : 21, z: pop((s.b - s.hand) * 5), r: -0.04 });
      cut('bench', [v.l - 6, 500, v.r + 6, v.b + 6], () => { rect(v.l - 30, 516, v.r - v.l + 60, 24, 6, '#b0764d'); rect(v.l - 30, 536, v.r - v.l + 60, v.b - 500, 4, '#8d5a3a'); });
      const w = s.mine.length * 66 + 62; at(180, 560, () => { cut('note' + s.mine.length, [-w / 2 - 10, -34, w / 2 + 10, 36], () => rect(-w / 2, -24, w, 48, 8, I.haldi)); txt('You:', -w / 2 + 30, 8, 21, I.ink); s.mine.forEach((m, j) => { const x = -w / 2 + 88 + j * 66, ok = s.ok.includes(s.at[j]); txt(String(m), x, 11, 33, ok ? '#b98a12' : I.ink); if (ok) line(`M${x - 24},2 h48`, 5, I.pudina); }); }, -0.02);
      if (won) A.zed(300, 330, 0.8, pop(s.eb * 2));
    },
    pic(k) { if (k === 0) { at(56, 26, () => { rect(-13, -98, 26, 124, 13, I.pudina); circ(0, -100, 17, SKIN[1]); for (let j = 0; j < 4; j++) rect(-16 + j * 8, -130, 7.4, 30, 3.7, SKIN[1]); }, 0.18); at(-12, 8, () => head(who('aru', { bags: false, mouth: 'yell', look: [0, -1] })), 0, 1.08); } else if (k === 1) at(0, -26, pillow, 0, 0.8); else { circ(0, 0, 84, I.mirchi); circ(0, 0, 66, I.pap); txt('74.9', 0, 20, 56, I.ink, { f: 'M' }); at(56, 52, () => head(who('aru', { eyes: 'wide', mouth: 'wobble', brow: -1 })), 0.1, 0.62); } },
  };

  // ---- Submit ---------------------------------------------------------------------------------------
  const POPS = { update: ['Update now?', 'It takes 40 minutes', 'Restart'], cookie: ['We love cookies', 'Do you love cookies?', 'Accept 412 cookies'], battery: ['Battery low', 'Plug in. Or don\'t.', 'Remind me'], robot: ['Are you a robot?', 'Be honest', 'Beep'], survey: ['Rate your day', 'Only 34 questions', 'Start'] };
  function popup(k, left) {
    const [a, b, c2] = POPS[k], x = left ? -98 : 98; rect(-118, -66, 236, 132, 16, I.pap); if (K.cutting) { circ(x, -46, 20, I.mirchi); return; } within(() => K.c.roundRect(-118, -66, 236, 132, 16), () => rect(-118, -66, 236, 40, 0, { update: I.sky, cookie: I.sand, battery: '#ffb3b3', robot: I.pista, survey: I.haldi }[k])); txt(a, left ? 14 : -14, -39, 20, I.ink); txt(b, 0, 0, 17, I.grey); rect(-90, 14, 180, 38, 19, I.steel); txt(c2, 0, 40, 18.5, I.ink); circ(x, -46, 20, I.mirchi); circ(x, -46, 16, I.pap); circ(x, -46, 14.5, I.mirchi); line(`M${x - 5.5},-51.5 l11,11 M${x + 5.5},-51.5 l-11,11`, 5, I.pap);
  }
  SC.submit = {
    col: I.neel,
    back(s, v) {
      wall(v, '#2348d8'); dots(v, 60, 9, '#2c54ea'); stick(() => { rect(12, 96, 336, 416, 20, I.pap); }, 5, 5); within(() => K.c.roundRect(12, 96, 336, 416, 20), () => { rect(12, 96, 336, 44, 0, I.ink); for (const [i, c2] of [I.mirchi, I.haldi, I.pudina].entries()) circ(36 + i * 20, 118, 6.5, c2); txt('Assignment portal', 210, 125, 18, I.pap); }); txt('DBMS assignment 4', 32, 176, 23, I.ink, { a: 'left' }); rect(32, 190, 296, 54, 12, '#eef1fb'); at(60, 217, () => { rect(-13, -17, 26, 34, 4, I.mirchi); txt('PDF', 0, 5, 12, I.pap); }); txt('final_FINAL_v7.pdf', 84, 224, 19, I.ink, { a: 'left' });
    },
    draw(s, t) {
      const lost = s.end === 'lose', won = s.end === 'win', left = 1 - cl(s.b / s.beats), secs = Math.ceil(left * 59), hot = left < 0.35 && !s.end; at(180, 52, () => { cut('time' + (lost ? 2 : hot ? 1 : 0), [-140, -42, 140, 44], () => rect(-124, -31, 248, 62, 20, lost ? I.mirchi : hot ? '#ffd9d4' : I.pap)); txt(lost ? '12:00:00' : `11:59:${String(won ? 58 : 60 - Math.max(1, secs)).padStart(2, '0')}`, 0, 16, 44, lost ? I.pap : hot ? I.mirchi : I.ink); }, hot ? sin(t * 40) * 0.015 : 0);
      if (s.jump) at(180, 420, () => cut('ad', [-160, -76, 160, 76], () => { rect(-146, -62, 292, 124, 14, I.haldi); txt('50% OFF SHOES', 0, -10, 29, I.ink); txt('Advertisement', 0, 20, 17, mix(I.haldi, 0.55)); }), 0, pop((s.b - s.jump) * 4) + 0.01);
      at(s.bx, s.by, () => { const k = won ? 1 : 0; cut('sub' + k, [-126, -52, 126, 54], () => { rect(-108, -36, 216, 72, 22, won ? I.haldi : I.pudina); }, won ? 1 : 5); txt(won ? 'Submitted' : 'Submit', 0, 14, 40, won ? I.ink : I.pap, { f: 'M' }); }, 0, s.clear && !s.end ? 1 + 0.05 * bump(s) : 1);
      for (const [i, p] of s.list.entries()) { const q = p.off ? (s.b - p.off) * 4 : 0; if (q > 1) continue; const j = s.b - p.shake < 0.4 ? sin(t * 60) * 5 : 0; at(p.x + j, p.y, () => cut('pop' + p.kind + p.left, [-138, -88, 138, 84], () => popup(p.kind, p.left)), 0, p.off ? 1 - q : pop((s.b - i * 0.06) * 3 + 0.4)); }
      if (won) at(296, 92, () => cut('tick', [-44, -44, 44, 44], () => { circ(0, 0, 32, I.pudina); line('M-13,1 L-4,11 L15,-10', 9, I.pap); }), 0.1, pop(s.eb * 3) + 0.01); if (lost) at(180, 330, () => stick(() => txt('Closed', 0, 0, 84, I.mirchi, { f: 'M' }), 7, 5), -0.1, pop(s.eb * 2) + 0.01);
    },
    pic(k) { if (k === 0) { A.clockFace(76, 11.98, 59, { rim: I.mirchi }); at(46, 50, () => head(who('aru', { eyes: 'dead', mouth: 'wobble' })), 0, 0.68); } else if (k === 1) { at(0, 2, () => head(who('zoya', { eyes: 'happy', mouth: 'grin', bags: false })), 0, 1.1); at(62, 40, () => { circ(0, 0, 32, I.pudina); line('M-13,1 L-4,11 L15,-10', 9, I.pap); }); } else { at(0, 0, () => head(who('dev', { big: 1.05, eyes: 'wide', look: [0, -0.7], mouth: 'none', brow: -1, blush: true })), 0, 1.06); at(0, 66, () => F.namaste(3, I.neel), 0, 0.8); } },
  };

  // ---- Lecture, seen from inside -----------------------------------------------------------------------
  SC.lecture = {
    col: '#ffc64a',
    back(s, v) {
      wall(v, '#ffc64a'); rect(v.l - 2, 420, v.r - v.l + 4, v.b, 0, '#e8a33d'); stick(() => { rect(-6, 66, 372, 250, 8, '#8d5a3a'); rect(6, 78, 348, 226, 4, BOARD); }, 5, 4); const c2 = '#d8f0e2'; txt('Chapter 1 (of 38)', 24, 112, 21, c2, { a: 'left' }); line('M30,280 V140 M30,280 H176', 4, c2); line('M36,270 C70,268 90,250 104,200 S136,150 170,150', 5, I.haldi); txt('y = mx + zzz', 268, 118, 20, c2); for (let i = 0; i < 5; i++) line(`M${212},${246 + i * 12} h${128 - (i * 37) % 50}`, 3.5, '#7fbf9f');
    },
    draw(s, t, v) {
      const lost = s.end === 'lose', won = s.end === 'win', q = won ? s.q * (1 - ease(s.eb * 2)) : s.q, blah = Math.floor(s.b * 2) % 2; at(242, 296 - bump(s) * 2, () => cut('pr' + (lost ? 2 : won ? 3 : blah), [-100, -100, 100, 176], () => F.person(who('prof', { eyes: lost ? 'wide' : 'open', look: lost ? [0, 0.6] : [-0.6, 0.2], brow: lost ? 1 : 0, mouth: lost ? 'yell' : blah && !won ? 'o' : 'flat' }), { col: I.jamun, wear: 'sweater' })), 0, 1.05);
      at(150, 330, () => cut('ptr', [-20, -20, 70, 90], () => { line('M50,70 L0,0', 7, '#8d5a3a'); circ(50, 70, 14, SKIN[1]); }), 0.06 * sin(s.b * 6)); if (!s.end) for (let i = 0; i < 3; i++) { const u = (s.b * 0.5 + i / 3) % 1; at(150 - u * 70, 214 - u * 60 + 10 * sin(u * 9), () => txt(q > 0.55 ? 'baa' : 'blah', 0, 0, 24, I.pap), -0.1, 0.6 + u * 0.7); }
      cut('row', [v.l - 6, 470, v.r + 6, v.b + 6], () => { rect(v.l - 30, 492, v.r - v.l + 60, 26, 6, '#b0764d'); rect(v.l - 30, 514, v.r - v.l + 60, v.b - 480, 4, '#8d5a3a'); }); at(96, 498, () => cut('bk', [-80, -30, 80, 40], () => { poly([[-60, 14], [-44, -14], [58, -14], [66, 14]], I.pap); line('M8,-12 L10,12', 3, I.steel); }));
      // The lids: everything except an eye-shaped hole.
      const cx = (v.l + v.r) / 2, cy = 290, w = (v.r - v.l) * 0.72, open = Math.max(0, 1 - q) * (1 + 0.04 * sin(t * 3)), up = cy - (cy - v.t + 90) * open * 1.05 + (1 - open) * 74, lo = cy + (v.b - cy + 60) * Math.pow(open, 0.7) * 0.92 + (1 - open) * 74; const eye = g => { g.moveTo(cx - w, cy + 40 * (1 - open)); g.quadraticCurveTo(cx, up - (cy - up) * 0.55, cx + w, cy + 40 * (1 - open)); g.quadraticCurveTo(cx, lo + (lo - cy) * 0.35, cx - w, cy + 40 * (1 - open)); g.closePath(); }, g = K.c;
      g.beginPath(); g.rect(v.l - 4, v.t - 4, v.r - v.l + 8, v.b - v.t + 8); eye(g); g.fillStyle = '#5a2a3c'; g.fill('evenodd'); if (q > 0.02) { g.save(); g.beginPath(); g.rect(v.l - 4, v.t - 4, v.r - v.l + 8, v.b - v.t + 8); g.clip(); line(eye, 22, '#7a3a4c'); const top = u => { const m = 1 - u, y0 = cy + 40 * (1 - open), y1 = up - (cy - up) * 0.55; return [m * m * (cx - w) + 2 * m * u * cx + u * u * (cx + w), m * m * y0 + 2 * m * u * y1 + u * u * y0]; }; for (let i = 1; i < 16; i++) { const [x, y] = top(i / 16), a = (i - 8) * 0.075, L = 34; line(`M${x},${y + 4} q${sin(a) * L * 0.3},${L * 0.8} ${sin(a) * L + (i - 8) * 1.4},${L}`, 6, I.ink); } g.restore(); }
      if (q > 0.62 && !s.end) at(180, 470, () => stick(() => txt('Jaago!', 0, 0, 62, I.haldi, { f: 'M' }), 6, 0), 0.03 * sin(t * 30), 1 + 0.05 * sin(t * 24)); if (lost) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; A.zed(150 + u * 90, 330 - u * 150, 1 + u * 1.2, u > 0.8 ? (1 - u) * 5 : 1); }
      if (won) says(150, 150, 'Class over!', 226, 230, { size: 29, z: pop(s.eb * 3) });
    },
    pic(k) { if (k === 0) { at(0, 6, () => head(who('sim', { eyes: 'half', bags: true, mouth: 'o' })), 0.12, 1.08); at(66, -58, () => txt('Z', 0, 0, 58, I.neel, { f: 'M' }), 0.1); at(92, -88, () => txt('z', 0, 0, 38, I.neel, { f: 'M' })); } else if (k === 1) { rect(-86, -84, 172, 112, 8, '#8d5a3a'); rect(-77, -75, 154, 94, 4, BOARD); if (!K.cutting) { txt('E = ???', 0, -30, 32, '#d8f0e2'); line('M-54,-10 q14,-22 28,0 t28,0 t28,0 t28,0', 4, I.haldi); } at(0, 36, () => head(who('noor', { eyes: 'wide', mouth: 'flat', look: [0, -1], hc: I.rani })), 0, 0.74); } else { at(-4, 10, () => A.cup(I.rani), 0, 2.1); if (!K.cutting) { circ(-22, 14, 6, I.ink); circ(10, 14, 6, I.ink); line('M-16,28 Q-6,38 6,28', 5); } line('M-30,-54 q-10,-14 0,-28 M0,-54 q-10,-14 0,-28 M28,-54 q-10,-14 0,-28', 7, I.steel); } },
  };

  // ---- The group photo ------------------------------------------------------------------------------------
  const GANG = [['zoya', { bags: false }], ['sim', {}], ['noor', {}], ['dev', {}], ['chhotu', {}]], WEAR = [[I.rani, 'hoodie'], [I.haldi, 'shirt'], [I.jamun, 'tee'], [I.pudina, 'tee'], [I.haldi, 'tee']], SPOT = { 3: [[78, 312], [180, 262], [282, 312]], 4: [[66, 330], [140, 250], [222, 250], [294, 330]], 5: [[62, 318], [140, 236], [222, 236], [298, 318], [180, 352]] };
  SC.selfie = {
    col: I.sky,
    back(s, v) {
      wall(v, I.sky); for (const [x, y, z] of [[70, 80, 1], [280, 40, 1.2], [190, 130, 0.7]]) at(x, y, () => { circ(-26, 6, 20, '#a5e0fb'); circ(0, -4, 26, '#a5e0fb'); circ(28, 6, 20, '#a5e0fb'); rect(-44, 6, 92, 22, 11, '#a5e0fb'); }, 0, z); circ(306, 120, 30, I.haldi); const w = v.r - v.l; fill(`M${v.l},300 Q${v.l + w * 0.25},220 ${v.l + w * 0.5},290 T${v.r},270 V${v.b} H${v.l}Z`, '#7fd29a'); rect(v.l - 2, 360, w + 4, v.b, 0, I.pudina); at(40, 256, () => { rect(-6, -10, 12, 80, 4, '#8d5a3a'); circ(0, -34, 40, '#179a55'); }); at(330, 250, () => { rect(-6, -10, 12, 90, 4, '#8d5a3a'); circ(0, -34, 46, '#179a55'); });
    },
    draw(s, t, v) {
      const lost = s.end === 'lose', won = s.end === 'win', order = [...Array(s.n).keys()].sort((a, b) => SPOT[s.n][a][1] - SPOT[s.n][b][1]);
      for (const i of order) { const [x, y] = SPOT[s.n][i], shut = s.mask >> i & 1, [n, o] = GANG[i], [col, wear] = WEAR[i], k = shut ? 1 : won ? 2 : 0; at(x, y - bump({ b: s.b + i * 0.5 }) * 4, () => cut('g' + i + k, [-92, -112, 92, 176], () => F.person(who(n, Object.assign({}, o, { eyes: shut ? 'shut' : k === 2 ? 'happy' : 'open', mouth: shut ? (i % 2 ? 'o' : 'wobble') : 'grin' })), { col, wear })), (i - (s.n - 1) / 2) * 0.03, 0.98); if (lost && shut) at(x, y, () => ring(0, 4, 62, 9, I.mirchi, -1, -1 + 6.6 * ease(s.eb * 2))); }
      // the camera on top of it
      const g = !s.mask && !s.end, c2 = g ? I.haldi : I.pap; for (const [x, y, a, b] of [[16, 150, 1, 1], [344, 150, -1, 1], [16, 436, 1, -1], [344, 436, -1, -1]]) line(`M${x},${y + b * 34} V${y} H${x + a * 34}`, 7, c2); rect(v.l - 4, 456, v.r - v.l + 8, v.b, 0, I.ink); at(180, 508, () => { ring(0, 0, 37, 7, I.pap); circ(0, 0, s.end ? 24 : 28 + bump(s) * 2, g ? I.haldi : I.pap); }); at(292, 508, () => { rect(-21, -21, 42, 42, 10, I.rani); line('M-9,-4 A10,10 0 0 1 9,-6 M9,4 A10,10 0 0 1 -9,6', 4, I.pap); }); at(68, 508, () => { rect(-21, -21, 42, 42, 8, I.pap); within(() => K.c.roundRect(-18, -18, 36, 36, 6), () => { rect(-18, -18, 36, 36, 0, I.sky); at(0, 6, () => head(who('chhotu')), 0, 0.3); }); });
      if (s.end && s.eb < 0.6 && s.shot !== undefined) { K.c.save(); K.c.globalAlpha = (A.calm() ? 0.3 : 0.86) * cl(1 - s.eb / 0.6); rect(v.l - 4, v.t - 4, v.r - v.l + 8, v.b - v.t + 8, 0, '#ffffff'); K.c.restore(); } if (won) at(180, 104, () => stick(() => txt('Perfect!', 0, 0, 74, I.rani, { f: 'M' }), 6, 4), -0.05, pop(s.eb * 1.6 - 0.2) + 0.01); if (lost) at(180, 104, () => stick(() => txt('Ek aur!', 0, 0, 70, I.mirchi, { f: 'M' }), 6, 4), 0.05, pop(s.eb * 1.6 - 0.2) + 0.01);
    },
    pic(k) { if (k === 0) { at(0, 0, () => { fill('M-80,-10 L84,-66 L30,70 L2,24Z', I.sky); fill('M84,-66 L2,24 L-4,66 L-22,12Z', mix(I.sky, 0.25)); }); at(-34, 46, () => head(who('noor', { mouth: 'yell' })), -0.1, 0.72); } else if (k === 1) { at(-40, 12, () => head(who('sim', { mouth: 'grin' })), -0.1, 0.86); at(42, 12, () => head(who('zoya', { bags: false, mouth: 'grin', wink: true })), 0.1, 0.86); } else { rect(-74, -84, 148, 168, 8, I.pap); within(() => K.c.rect(-62, -72, 124, 118), () => { rect(-62, -72, 124, 118, 0, I.haldi); at(0, 0, () => head(who('dev', { eyes: 'shut', mouth: 'o' })), 0, 0.98); }); } },
  };
})(self);
