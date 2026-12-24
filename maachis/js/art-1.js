// The pictures. One entry per game, each with back(s), printed once at the start of
// a round, and draw(s,t), printed every frame. s is the state from games.js and t is
// the clock in seconds. The picture window on the label is x 10–350, y 78–508.
(function (root) {
  'use strict';
  const K = root.Ink, { I, tint, at, fig, circ, ell, box, poly, ln, flat, dots, rays, star, puff, txt, flame, head } = K;
  const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), ease = t => 1 - Math.pow(1 - cl(t), 3), sin = Math.sin, cos = Math.cos;
  const pop = e => (e <= 0 ? 0 : 1 - Math.exp(-e * 5) * cos(e * 11));
  const within = (d, fn) => { const c = K.c; c.save(); if (typeof d === 'function') { c.beginPath(); d(); c.clip(); } else c.clip(new Path2D(d)); fn(); c.restore(); };
  const rect = (x, y, w, h) => () => K.c.rect(x, y, w, h);
  const oval = (x, y, a, b) => () => K.c.ellipse(x, y, a, b, 0, 0, 7);
  // A word painted across the picture. It keeps itself inside the frame.
  function shout(str, x, y, size, e, r = -0.1, fill = I.yel) {
    if (root.Art && root.Art.mute) return;
    const w = K.wide(str, size) * 1.04 + size * 0.24, z = Math.min(1, 322 / w), h = w * z / 2;
    at(cl(x, 18 + h, 342 - h), y, () => txt(str, 0, 0, size * z, fill, { line: I.blk, lw: size * z * 0.22 }), r, pop(e));
  }
  const ground = col => flat(0, 70, 360, 445, col);
  const sweat = (x, y, t) => { const k = (t * 1.4) % 1; at(x, y + k * 14, () => fig('M0,-9 C5,-2 6,6 0,6 C-6,6 -5,-2 0,-9Z', I.sky, { lw: 2 })); };
  const cloud = (x, y, s) => puff(x, y, s, I.pap, { lw: 3 / s });

  const ART = {
    // ---- Ghar: home --------------------------------------------------------
    seeti: {
      back() {
        ground(I.red); rays(180, 300, 14, 'rgba(0,0,0,.13)');
        ell(180, 292, 152, 192, I.yel, { lw: 4 }); within(oval(180, 292, 150, 190), () => dots(rect(0, 390, 360, 120), I.org, 7, 2.1));
        box(52, 446, 256, 80, 12, I.steel); dots(rect(56, 486, 248, 24), I.lead, 6, 1.6); box(86, 433, 188, 13, 5, I.blk, { over: true });
      },
      draw(s, t) {
        const prev = s.blown ? s.t[s.blown - 1] : 0, p = s.end ? 0 : cl((s.b - prev) / (s.t[s.blown] - prev)), hiss = s.blown && s.end !== 'win' ? cl(1 - (s.b - prev) / 0.8) : 0, X = s.end === 'lose', W = s.end === 'win';
        if (!s.off) for (let i = 0; i < 5; i++) flame(100 + i * 40, 437, 0.46, t + i, I.blu);
        at(180, 484, () => { circ(0, 0, 18, I.red); ln('M0,0 V-13', 5, I.pap); }, s.off ? 0 : 1.5);
        const j = hiss * (12 + 3 * sin(t * 60));
        if (hiss > 0) { const k = 1 - hiss; for (const m of [-1, 1]) { cloud(180 + m * (46 + k * 40), 172 - k * 26, 0.75 + k * 0.5); cloud(180 + m * (84 + k * 46), 146 - k * 34, 0.45 + k * 0.5); } }
        at(180 + (p > 0.6 && !s.end ? sin(t * 50) * (p - 0.6) * 5 : 0), 356, () => {
          box(-116, -40, 34, 20, 7, I.blk, { over: true }); fig('M82,-62 L146,-70 C158,-70 158,-46 146,-46 L82,-42Z', I.blk, { over: true }); ln('M96,-56 L140,-61', 3, I.pap);
          fig('M-88,-56 L88,-56 C94,-6 90,46 76,64 C44,78 -44,78 -76,64 C-90,46 -94,-6 -88,-56Z', I.steel);
          dots('M30,-56 L88,-56 C94,-6 90,46 76,64 C60,71 44,74 26,76 C50,40 50,-20 30,-56Z', I.lead, 6, 2); ln('M-74,-40 C-78,0 -76,30 -66,50', 5, I.pap);
          fig('M-80,-72 C-76,-106 -38,-120 0,-120 C38,-120 76,-106 80,-72Z', I.steel); dots('M20,-120 C44,-118 76,-106 80,-72 L30,-72Z', I.lead, 6, 2); ln('M-60,-84 C-54,-98 -40,-106 -24,-109', 4, I.pap);
          box(-96, -73, 192, 18, 8, I.steel);
          box(-7, -134, 14, 18, 2, I.lead); at(0, -j, () => { box(-18, -160, 36, 28, 7, I.blk, { over: true }); ln('M-9,-152 H5', 3, I.pap); });
          const puffed = Math.max(p * p, hiss);
          for (const m of [-1, 1]) { ell(m * (42 + puffed * 6), 20, 13 + puffed * 13, 11 + puffed * 11, puffed > 0.7 ? I.red : I.pink, { over: true, lw: puffed > 0.25 ? 2.4 : 0 }); }
          at(0, 0, () => {
            for (const m of [-1, 1]) at(m * 27, -14, () => {
              if (W) ln('M-13,3 C-7,-9 7,-9 13,3', 4); else if (X) ln('M-8,-8 L8,8 M8,-8 L-8,8', 4.5);
              else { circ(0, 0, 13 + p * 2, '#fff', { over: true }); circ(m * -2, 1, 5.5, I.blk, { lw: 0, over: true }); }
              if (!X) ln(m < 0 ? `M-14,-21 L10,${-22 + 0}` : 'M14,-21 L-10,-22', 5);
            });
            if (hiss > 0 || X) ell(0, 26, 9, 11, I.mar, { over: true }); else if (W) { fig('M-20,16 C-10,22 10,22 20,16 C16,42 -16,42 -20,16Z', I.mar, { over: true }); } else ln(`M-${11 - p * 6},24 H${11 - p * 6}`, 4);
          });
        }, 0, 1 + p * 0.03, 1 - p * 0.03 + hiss * 0.05);
        if (hiss > 0.05 && !X) shout('Seee!', 262, 132, 34, (1 - hiss) * 2, 0.16);
        if (X) { for (let i = 0; i < 4; i++) puff(130 + i * 34, 176 - ((t * 40 + i * 23) % 60), 0.8, I.lead); shout(s.blown > s.n ? 'Jal gaya!' : 'Kaccha hai!', 180, 300, 46, s.eb); }
        if (W) shout('Pak gaya!', 180, 176, 46, s.eb);
      },
    },
    macchar: {
      back() {
        ground(I.navy); circ(282, 138, 36, I.yel, { lw: 3 }); dots(oval(282, 138, 34, 34), I.org, 6, 1.8); circ(296, 128, 30, I.navy, { lw: 0, over: true });
        for (const [x, y, r] of [[40, 110, 5], [98, 140, 4], [152, 104, 5], [212, 128, 4], [60, 190, 4], [326, 212, 5], [188, 176, 3]]) star(x, y, r * 1.6, r * 0.6, 4, I.pap, { lw: 0, over: true });
        // the charpai
        for (const x of [34, 300]) box(x, 452, 22, 70, 5, I.org); box(16, 462, 328, 24, 9, I.org); for (let i = 0; i < 17; i++) ln(`M${28 + i * 19},465 l9,18 M${37 + i * 19},465 l-9,18`, 1.8);
      },
      draw(s, t) {
        const br = sin(t * 2.2);
        fig('M40,462 C38,436 60,424 92,426 C112,428 118,444 116,462Z', I.pap);
        at(82, 420, () => head({ hair: 'bald', eye: s.end === 'lose' ? 'wide' : 'shut', mouth: s.end === 'lose' ? 'grit' : br > 0 ? 'open' : 'flat', stache: 'curl' }), -0.5, 0.86);
        at(0, 0, () => { const d = () => { const c = K.c, y = 402 - br * 5; c.moveTo(112, 463); c.bezierCurveTo(108, 430, 130, y, 190, y); c.bezierCurveTo(250, y, 262, 432, 312, 428); c.bezierCurveTo(330, 428, 336, 444, 334, 463); c.closePath(); }; fig(d, I.red); within(d, () => { for (let i = 0; i < 6; i++) flat(120 + i * 38, 380, 12, 90, I.yel); }); ln(d, 3); });
        if (!s.end) for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; at(120 + k * 46, 384 - k * 60, () => txt('Z', 0, 0, 18 + k * 20, I.pap, { f: 'K' }), 0.1); }
        for (const g of s.bugs) {
          const z = g.hit ? s.b - g.hit : 0; if (z > 1.6) continue;
          at(g.x, g.y + z * z * 130, () => {
            const face = g.cx > 180 ? -1 : 1;
            at(0, 0, () => {
              for (const [a, b] of [[-4, 20], [6, 24], [16, 20]]) { ln(`M${a},4 L${a - 9},15 L${a - 5},${b + 8}`, 2.6); ln(`M${a - 7},19 L${a - 6},22`, 2.6, I.pap); }
              if (!g.hit) for (const m of [0, 1]) at(4, -6, () => fig('M0,0 C-4,-20 6,-36 16,-34 C24,-30 14,-8 0,0Z', I.pap, { lw: 2.2 }), 0.25 + m * 0.75 + sin(t * 70 + m) * 0.3);
              fig('M2,-7 C18,-10 34,2 44,18 C28,20 8,12 0,5Z', I.blk, { lw: 2 }); ln('M12,-6 L9,8 M21,-3 L17,12 M30,3 L26,15', 3, I.pap);
              circ(-2, -1, 9, I.blk, { over: true }); circ(-14, -4, 10, I.lead); circ(-17, -7, 5.4, '#fff', { over: true, lw: 2 }); circ(-9, -8, 5.4, '#fff', { over: true, lw: 2 });
              if (g.hit) ln('M-20,-10 l5,5 m0,-5 l-5,5 M-12,-11 l5,5 m0,-5 l-5,5', 2.2, I.red); else { circ(-18, -6, 2.3, I.red, { lw: 0, over: true }); circ(-10, -7, 2.3, I.red, { lw: 0, over: true }); }
              ln('M-22,1 L-40,12', 3); ln('M-34,8 L-40,12', 3, I.red);
            }, 0, face * 1.12, 1.12);
          }, z * 5);
          if (z > 0 && z < 0.7) { star(g.x, g.y, 46 * pop(z * 3), 22 * pop(z * 3), 9, I.yel, {}, 0.2); shout('Chat!', g.x, g.y + 9, 30, z * 3, -0.12, I.red); }
        }
        const w = s.swat, k = w ? s.b - w.b : 9;
        if (k < 0.55) at(w.x, w.y, () => { ell(0, 0, 38, 46, null, { lw: 13 }); ell(0, 0, 38, 46, null, { lw: 7, line: I.yel }); ln('M-24,-34 V34 M-12,-42 V42 M0,-45 V45 M12,-42 V42 M24,-34 V34 M-34,-20 H34 M-37,-7 H37 M-37,7 H37 M-34,20 H34', 1.3, I.pap); box(-7, 46, 14, 26, 3, I.yel); box(-9, 68, 18, 62, 7, I.red); }, 0.5 - ease(k * 5) * 0.5);
        if (s.end === 'lose') shout('Khujli!', 232, 370, 44, s.eb);
        if (s.end === 'win') shout('Shaanti!', 190, 250, 46, s.eb);
      },
    },
    batti: {
      back(s) {
        ground(I.org); for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) star(24 + i * 40, 96 + j * 40, 5, 2, 4, 'rgba(255,255,255,.28)', { lw: 0, over: true });
        for (let j = 0; j < 4; j++) box(12, 191 + j * 96, 336, 11, 3, I.brn, { lw: 2.6 });
        for (const k of s.things) at(k.x, k.y + 33, THINGS[k.k]);
      },
      draw(s, t) {
        const W = s.end === 'win', open = W ? s.R + s.eb * 520 : s.end ? Math.max(0, s.R * (1 - s.eb * 2)) : s.R, c = K.c;
        at(s.cx, s.cy + 33, () => { box(-21, -8, 42, 8, 3, I.yel); fig('M-26,-14 L26,-14 L18,-7 L-18,-7Z', I.yel); fig('M-9,-14 V-46 C-9,-51 9,-51 9,-46 V-14Z', I.pap); ln('M-9,-38 C-4,-34 -4,-26 -5,-24', 2.4); ln('M0,-50 V-57', 3); if (W) flame(0, -56, 0.5, t); });
        if (open < 700) {
          c.fillStyle = I.night; c.beginPath(); c.rect(0, 70, 360, 445); c.moveTo(s.x + open, s.y); c.arc(s.x, s.y, Math.max(0.1, open), 0, Math.PI * 2, true); c.fill('evenodd');
          for (const [d, r] of [[5, 3], [13, 2.2], [21, 1.4]]) { const R = open - d; if (R > 8) { const n = Math.round(R * 2 * Math.PI / 9); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + d; c.beginPath(); c.arc(s.x + R * cos(a), s.y + R * sin(a), r, 0, 7); c.fill(); } } }
          // Only the cat's eyes show in the dark.
          const b = s.things.find(k => k.k === 'billi'); if (b && Math.hypot(b.x - s.x, b.y - s.y) > open - 8 && sin(t * 1.7) > -0.9) for (const m of [-1, 1]) { ell(b.x + m * 8, b.y - 11, 5.5, 6.5, I.yel, { lw: 0, over: true }); ell(b.x + m * 8, b.y - 11, 1.7, 5.6, I.blk, { lw: 0, over: true }); }
        }
        if (W) shout('Mil gayi!', 180, s.cy > 290 ? 200 : 430, 50, s.eb); if (s.end === 'lose') shout('Andhera!', 180, 300, 50, s.eb);
      },
    },
    antenna: {
      back() {
        ground(I.sky); circ(300, 130, 30, I.yel); cloud(66, 128, 0.95); cloud(236, 172, 0.6);
        fig('M10,236 L10,206 L52,206 L52,190 L98,190 L98,214 L262,214 L262,184 L318,184 L318,208 L350,208 L350,260 L10,260Z', I.blu, { lw: 2.4 }); for (const [x, y] of [[22, 218], [66, 204], [276, 200], [296, 200], [326, 222]]) box(x, y, 9, 11, 1, I.yel, { lw: 1.6 });
        box(4, 262, 352, 26, 3, I.red); for (let i = 0; i < 9; i++) for (const m of [0]) fig(`M${22 + i * 40},268 l11,7 l-11,7 l-11,-7Z`, I.yel, { lw: 2, over: true });
        flat(0, 288, 360, 226, I.pink); ln('M0,288 H360', 3.4); for (let i = 0; i < 12; i++) flat(6 + i * 32, 290, 11, 216, 'rgba(255,255,255,.2)');
        box(40, 484, 280, 14, 4, I.brn); box(62, 326, 236, 158, 14, I.brn); dots('M62,440 H298 V470 C298,480 292,484 284,484 H76 C68,484 62,480 62,470Z', I.blk, 6, 1.4);
        box(74, 338, 168, 134, 20, I.blk, { over: true }); for (const y of [360, 392]) { circ(270, y, 13, I.yel); ln(`M270,${y} l5,-8`, 3); } for (let i = 0; i < 5; i++) ln(`M256,${424 + i * 9} H284`, 3, I.yel);
      },
      draw(s, t) {
        const q = s.end === 'win' ? 1 : s.q, W = s.end === 'win', c = K.c;
        at(180, 262, () => {
          box(-10, -12, 20, 14, 2, I.blk, { over: true }); box(-3.5, -112, 7, 102, 2, I.steel, { lw: 2.4 });
          at(0, -110, () => { box(-58, -3.5, 116, 7, 2, I.steel, { lw: 2.4 }); for (const [x, h] of [[-52, 26], [-32, 23], [-12, 20], [10, 17], [32, 14], [52, 11]]) box(x - 3, -h, 6, h * 2, 2, I.red, { lw: 2.2 }); });
          if (q > 0.55) for (let i = 0; i < 3; i++) ln(() => c.arc(0, -98, 34 + i * 13, -2.1, -1.04), 4, I.yel);
        }, s.a / 57.3);
        at(112, 212, () => { fig('M-17,30 C-20,56 -20,52 -18,56 L18,56 C20,52 20,56 17,30Z', I.yel); ln(`M12,34 L${58 + s.a * 0.12},36`, 11); ln(`M12,34 L${58 + s.a * 0.12},36`, 5.6, I.skin); at(0, 0, () => head({ hair: 'boy', look: [s.a / 60, -1], mouth: W ? 'grin' : 'flat', eye: W ? 'happy' : 'open' }), s.a / 260, 0.62); });
        within(() => c.roundRect(80, 344, 156, 122, 16), () => {
          flat(74, 338, 168, 134, I.yel); const roll = (1 - q) * 60 * ((t * 1.7) % 1);
          at(158 + (1 - q) * 14 * sin(t * 23), 405 + roll, () => { rays(0, 10, 12, I.org, 160, t * 0.3); at(0, 12, () => head({ hair: 'boy', eye: W ? 'happy' : 'open', mouth: 'grin', stache: 'thick' }), sin(t * 4) * 0.08, 1.05); });
          if (q < 0.97) { const n = Math.round((1 - q) * 190), cols = [I.blk, '#fff', I.lead]; for (let i = 0; i < n; i++) flat(76 + Math.random() * 160, 340 + Math.random() * 130, 5 + Math.random() * 22, 3.4, cols[i % 3]); }
          ln('M96,362 C112,352 130,350 146,350', 5, 'rgba(255,255,255,.75)');
        });
        ln(() => c.roundRect(80, 344, 156, 122, 16), 3);
        if (W) shout('Aa gaya!', 180, 320, 48, s.eb); if (s.end === 'lose') shout('Nahi aaya!', 180, 320, 46, s.eb);
        if (!s.end) { const y = 496; ln(`M30,${y} H330`, 8); ln(`M30,${y} H330`, 3.6, I.pap); circ(180 + s.a / 68 * 150, y, 11, I.yel); }
      },
    },

    // ---- Gali: the street --------------------------------------------------
    cricket: {
      back() {
        ground(I.yel); rays(180, 240, 16, 'rgba(255,255,255,.28)');
        poly([[214, 78], [350, 78], [350, 420], [214, 420]], I.pink); for (let i = 0; i < 7; i++) ln(`M214,${110 + i * 44} H350`, 1.4, 'rgba(0,0,0,.28)');
        box(242, 128, 84, 92, 3, I.blu); box(250, 136, 68, 76, 2, I.sky, { over: true }); ln('M284,136 V212 M250,174 H318', 4); box(234, 218, 100, 12, 3, I.org);
        poly([[10, 78], [96, 78], [96, 420], [10, 420]], I.org); ln('M44,352 V424 M57,350 V424 M70,352 V424', 5, I.pap); ln('M40,349 H74', 5, I.pap);
        ln('M96,104 C140,130 176,130 214,104', 2); for (const [x, y, k] of [[112, 112, I.red], [142, 121, I.pap], [172, 121, I.blu]]) fig(`M${x},${y} h22 l-3,32 h-16Z`, k, { lw: 2.4 });
        flat(0, 420, 360, 96, I.brn); ln('M0,420 H360', 3.4); dots(rect(0, 462, 360, 50), I.blk, 7, 1.4); ln('M120,470 H232 M60,494 H150', 2.4, 'rgba(255,255,255,.5)');
      },
      draw(s, t) {
        const W = s.end === 'win', X = s.end === 'lose', sw = s.swung === undefined ? 0 : cl((s.b - s.swung) * 6), c = K.c;
        const arm = cl((s.b - s.go + 0.8) / 0.8);
        // the bowler
        at(304, 372, () => { ln('M-4,40 L-12,70 M4,40 L14,70', 9); fig('M-14,6 C-16,30 -15,42 -13,46 L13,46 C15,42 16,30 14,6Z', I.pap); ln('M12,14 L24,34', 8); ln('M12,14 L24,34', 4, I.skin); at(-8, 12, () => { ln('M0,0 V-34', 9); ln('M0,0 V-34', 5, I.skin); if (s.b < s.go) circ(0, -38, 6, I.red, { lw: 2 }); }, 2.2 - arm * 2.7); at(0, -14, () => head({ hair: 'girl', eye: 'angry', mouth: 'flat', look: [-1, 0] }), 0, 0.46); });
        // where to hit it
        if (!s.end) { ln(() => c.arc(134, 398, 17, 0, 7), 3, I.pap, [6, 6]); }
        // the batter
        at(92, 372, () => {
          ln('M-8,44 L-15,76 M8,44 L16,76', 13); ln('M-8,44 L-15,72 M8,44 L16,72', 7, I.skin); box(-23, 72, 18, 9, 4, I.blu); box(9, 72, 18, 9, 4, I.blu);
          fig('M-18,24 L18,24 L21,50 L2,50 L0,42 L-2,50 L-21,50Z', I.navy); fig('M-17,-10 C-22,10 -21,28 -19,32 L19,32 C21,28 22,10 17,-10Z', I.sky);
          at(8, 2, () => { box(18, -7, 20, 10, 3, I.blk, { over: true }); box(36, -11, 54, 18, 6, '#f3cf8a'); ln('M42,-5 H80', 2, I.brn); ln('M0,0 L24,-2', 12); ln('M0,0 L24,-2', 6.5, I.skin); }, s.swung === undefined ? -1.7 + sin(t * 5) * 0.06 : lerp(-1.7, 0.95, ease(sw)) - (W ? ease((s.b - s.swung - 0.25) * 2) * 1.7 : 0));
          at(0, -34, () => head({ hair: 'cap', cap: I.red, look: W ? [1, -1] : [1, 0], eye: X ? 'sad' : 'open', mouth: W ? 'grin' : X ? 'sad' : 'flat' }), 0, 0.7);
        });
        let x, y, show = s.b >= s.go;
        if (W) {
          const k = cl(s.eb * 1.5); x = lerp(134, 284, k); y = 398 + (174 - 398) * k - sin(k * 3.14) * 60; show = k < 1;
          if (k >= 1) { const z = s.eb - 0.67; fig('M250,136 H318 V212 H250Z', I.blk, { over: true }); poly([[250, 136], [278, 136], [262, 164], [250, 160]], I.sky); poly([[318, 212], [318, 180], [300, 196], [292, 212]], I.sky); at(284, 212 - 44 * ease(z * 3), () => within(rect(-34, -60, 68, 104), () => head({ hair: 'bun', eye: 'angry', mouth: 'open', bindi: true, drops: true }))); star(284, 176, 30 * (1 - cl(z * 2)) + 0.1, 12 * (1 - cl(z * 2)) + 0.1, 8, I.pap); shout('Khanak!', 254, 266, 33, z * 1.5, -0.1, I.pap); }
        } else { const u = Math.max(0, s.t), w = s.end ? s.t : u; x = lerp(294, 134, w); y = w < 0.55 ? lerp(338, 446, Math.pow(w / 0.55, 1.6)) : 446 - sin((w - 0.55) / 0.45 * 1.35) * 49; if (w > 1) { x = 134 - (w - 1) * 160; y = 398 + (w - 1) * 30; if (x < 62) show = false; } }
        if (show) { for (let i = 3; i > 0; i--) circ(x + i * 9 * (W ? -0.8 : 1), y + (W ? i * 9 : -i * 3), 7 - i * 1.4, 'rgba(255,255,255,.7)', { lw: 0, over: true }); circ(x, y, 9.5, I.red); ln(() => c.arc(x - 3, y, 7, -0.8, 0.8), 1.6, I.pap); }
        if (W) shout('Six!', 104, 262, 54, s.eb * 1.5, -0.14, I.red); if (X) shout('Out!', 190, 270, 58, s.eb, -0.1, I.red);
      },
    },
    chappal: {
      back() {
        ground(I.pink); for (let i = 0; i < 9; i++) flat(i * 44, 78, 20, 192, 'rgba(255,255,255,.17)');
        box(104, 70, 152, 190, 4, I.navy); fig('M96,70 H264 V92 C250,112 238,94 222,96 C208,114 194,98 180,98 C166,98 152,114 138,96 C122,94 110,112 96,92Z', I.org); for (const x of [116, 148, 180, 212, 244]) circ(x, 104, 6, I.yel, { lw: 2 });
        flat(0, 260, 360, 256, I.yel); ln('M0,260 H360', 3.4);
        for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((i + j) % 2) flat(30 + i * 100, 260 + j * 52, 100, 52, I.org);
        ln('M30,260 V510 M130,260 V510 M230,260 V510 M330,260 V510', 2.4);
      },
      draw(s, t) {
        const X = s.end === 'lose', W = s.end === 'win', th = s.threw === undefined ? 1 : cl((s.b - s.threw) * 2.6), wind = s.next < s.times.length ? cl((s.b - s.times[s.next] + 0.6) / 0.6) : 0;
        for (const k of s.air) if (!k.past) ell(80 + k.lane * 100, 462, 14 + 26 * k.t, 6 + 8 * k.t, 'rgba(0,0,0,.32)', { lw: 0, over: true });
        at(180, 176, () => {
          fig('M-50,84 C-56,40 -38,26 -18,22 L18,22 C38,26 56,40 50,84Z', I.red); fig('M-42,84 C-46,52 -34,30 -14,22 L30,84Z', I.yel); ln('M-30,34 L18,84', 5, I.blu);
          at(-34, 40, () => { ln('M0,0 L-18,28', 15); ln('M0,0 L-18,28', 9, I.skin); });
          at(34, 40, () => { ln('M0,0 L4,-34', 15); ln('M0,0 L4,-34', 9, I.skin); ln('M-3,-15 L9,-17', 5, I.yel); if (th >= 1 && !W) at(6, -50, () => slipper(0), 0.3, 0.5); }, (th < 1 ? 1.9 * (1 - ease(th)) : -0.5 * wind) + 0.25);
          at(0, -14, () => head({ hair: 'bun', eye: W ? 'shut' : 'angry', mouth: X ? 'grin' : W ? 'sad' : 'grit', bindi: true, drops: true, look: [(s.x - 180) / 110, 1] }), 0, 0.86);
        });
        const run = sin(t * 16) * (Math.abs(80 + s.lane * 100 - s.x) > 3 ? 1 : 0.25);
        at(s.x, 424, () => {
          ln(`M-8,40 L${-10 - run * 9},64 M8,40 L${10 - run * 9},64`, 13); ln(`M-8,40 L${-10 - run * 9},61 M8,40 L${10 - run * 9},61`, 7, I.skin);
          ln(`M-16,8 L-34,${X ? 26 : -10} M16,8 L34,${X ? 26 : -10}`, 12); ln(`M-16,8 L-34,${X ? 26 : -10} M16,8 L34,${X ? 26 : -10}`, 6.4, I.skin);
          fig('M-17,2 C-20,20 -20,34 -18,40 L18,40 C20,34 20,20 17,2 L8,2 C6,10 -6,10 -8,2Z', I.pap); fig('M-19,34 L19,34 L21,50 L2,50 L0,45 L-2,50 L-21,50Z', I.blu);
          at(0, -24, () => head({ hair: 'boy', eye: X ? 'dead' : W ? 'happy' : 'wide', mouth: X ? 'grit' : W ? 'grin' : 'oh', look: [0, -1] }), X ? 0.2 : run * 0.05, 0.74); if (!s.end) sweat(32, -46, t);
        }, X ? s.eb * 0.25 : 0);
        for (const k of s.air) { const u = k.bonk ? 0.86 : k.t, x = lerp(196, 80 + k.lane * 100, cl(u * 1.5)); if (u > 1.25 || s.end === 'win' && u > 1) continue; at(x, lerp(150, 424, u) + (k.bonk ? -40 - s.eb * 30 : 0), () => slipper(t), k.bonk ? s.eb * 6 : u * 9 + k.lane, 0.92); }
        if (X) { const a = s.air.find(k => k.bonk), x = a ? 80 + a.lane * 100 : 180; star(x, 366, 40 * pop(s.eb * 2) + 0.1, 18 * pop(s.eb * 2) + 0.1, 9, I.red); shout('Phatak!', 180, 330, 54, s.eb, -0.1, I.pap); }
        if (W) shout('Bach gaya!', 180, 340, 46, s.eb, -0.08, I.pap);
      },
    },
    horn: {
      back() {
        ground(I.org); circ(180, 250, 92, I.yel, { lw: 0, over: true }); rays(180, 250, 18, tint('yel', 0.5), 420); circ(180, 250, 74, I.red);
        fig('M10,330 C50,286 90,300 120,322 C170,280 230,290 262,318 C300,290 330,300 350,314 L350,360 L10,360Z', I.mar, { lw: 2.6 });
        flat(0, 352, 360, 162, I.lead); ln('M0,352 H360', 3.4); dots(rect(0, 440, 360, 74), I.blk, 7, 1.5); for (let i = 0; i < 4; i++) poly([[22 + i * 96, 486], [78 + i * 96, 486], [72 + i * 96, 496], [14 + i * 96, 496]], I.pap, { lw: 0, over: true });
        at(306, 330, () => { fig('M-20,34 V-8 C-20,-34 20,-34 20,-8 V34Z', I.pap); fig('M-20,-6 V-8 C-20,-34 20,-34 20,-8 V-6Z', I.yel); txt('GAON', 0, 12, 13, I.blk, { f: 'K' }); txt('2', 0, 29, 19, I.blk, { f: 'K' }); });
      },
      draw(s, t) {
        const p = s.end === 'win' ? 1 : s.n / s.need, go = (s._p = lerp(s._p || 0, p, 0.18)), W = s.end === 'win', X = s.end === 'lose', h = cl(1 - (s.b - s.hit) * 3.4), cx = 236 + go * 96 + (W ? s.eb * 170 : 0), step = sin(t * 12) * (Math.abs(p - go) > 0.01 || W ? 1 : 0);
        // the cow
        at(cx, 372, () => {
          ln('M66,-24 C90,-14 84,20 88,40', 5); fig('M84,34 l12,2 l-4,18 l-10,-2Z', I.blk, { lw: 1.5, over: true });
          for (const [x, m] of [[-36, 1], [-18, -1], [36, 1], [54, -1]]) { fig(`M${x - 8},22 L${x - 8 + step * m * 7},72 L${x + 8 + step * m * 7},72 L${x + 9},22Z`, I.pap); fig(`M${x - 8 + step * m * 7},63 h16 v10 h-16Z`, I.blk, { lw: 1.5, over: true }); }
          fig('M-58,-26 C-40,-46 50,-46 68,-28 C80,-8 76,28 58,38 C20,48 -30,46 -50,34 C-64,20 -66,-10 -58,-26Z', I.pap); fig('M4,-41 C26,-44 44,-42 50,-36 C48,-14 26,-6 12,-14 C0,-20 -4,-34 4,-41Z', I.blk, { lw: 0, over: true }); fig('M34,42 C36,26 50,18 66,24 C64,34 56,42 34,42Z', I.blk, { lw: 0, over: true });
          at(-64, -34 + sin(t * 2) * 2, () => {
            fig('M-24,-24 C-46,-34 -44,-56 -30,-58 C-34,-44 -26,-36 -14,-30Z', '#f3cf8a'); fig('M24,-24 C46,-34 44,-56 30,-58 C34,-44 26,-36 14,-30Z', '#f3cf8a');
            for (const m of [-1, 1]) at(m * 27, -14, () => fig('M0,-6 C18,-14 28,-2 26,6 C14,12 4,8 0,4Z', I.pap), h * 0.7 * -m, m, 1);
            fig('M-28,-22 C-20,-36 20,-36 28,-22 C30,0 22,18 20,30 C16,46 -16,46 -20,30 C-22,18 -30,0 -28,-22Z', I.pap); fig('M4,-32 C22,-33 28,-24 28,-18 C28,0 20,8 10,4 C2,-4 0,-22 4,-32Z', I.blk, { lw: 0, over: true });
            fig('M-20,24 C-22,46 22,46 20,24 C12,16 -12,16 -20,24Z', I.pink, { over: true }); circ(-8, 29, 2.6, I.blk, { lw: 0, over: true }); circ(8, 29, 2.6, I.blk, { lw: 0, over: true }); ln('M-8,38 C-3,41 3,41 8,38', 2.4);
            for (const m of [-1, 1]) { circ(m * 13, -5, 8, '#fff', { over: true, lw: 2.4 }); circ(m * 13 - 3, -4, 3.6, I.blk, { lw: 0, over: true }); if (h < 0.3 && !W) fig(`M${m * 13 - 9},-6 a9,9 0 0 1 18,0Z`, I.steel, { over: true, lw: 2.4 }); }
            for (let i = 0; i < 6; i++) circ(-24 + i * 9.6, 44 + sin(i / 5 * 3.14) * 12, 6.4, i % 2 ? I.yel : I.org, { lw: 2 });
          });
        }, 0, X ? 1 : 1);
        // the auto-rickshaw
        at(66 + (W ? ease(s.eb) * 60 : 0) + h * 2, 404, () => {
          fig('M-54,56 L-54,-34 C-54,-66 -36,-74 0,-74 C32,-74 46,-60 54,-14 L60,20 L60,56Z', I.blk, { over: true }); fig('M-60,-34 C-60,-76 -36,-86 0,-86 C34,-86 48,-72 56,-36 L-60,-36Z', I.yel);
          const cab = 'M-42,-32 L34,-32 L48,10 L-42,10Z'; fig(cab, I.navy, { over: true }); within(cab, () => { fig('M-26,30 C-28,4 -14,0 0,0 C14,0 28,4 26,30Z', I.dusk, { over: true }); at(0, -10, () => head({ hair: 'topi', stache: 'thick', look: [1, 0], eye: h > 0.3 ? 'angry' : 'open', mouth: 'flat' }), 0, 0.5); poly([[26, -34], [40, -34], [52, 12], [36, 12]], I.sky, { over: true }); }); ln(cab, 3); box(-54, 20, 112, 9, 2, I.yel, { over: true }); circ(-28, 58, 16, I.blk, { over: true }); circ(-28, 58, 7, I.steel, { over: true, lw: 2 }); circ(42, 58, 16, I.blk, { over: true }); circ(42, 58, 7, I.steel, { over: true, lw: 2 });
        });
        // the bulb horn
        at(92, 470, () => {
          at(-34, 0, () => { fig('M-34,0 C-34,-24 -6,-26 8,-10 L18,-7 L18,7 L8,10 C-6,26 -34,24 -34,0Z', I.red); ln('M-22,-8 C-18,-14 -10,-16 -4,-14', 3.4, I.pap); }, 0, 1 + h * 0.12, 1 - h * 0.42);
          fig('M-17,-7 L34,-10 C48,-12 58,-22 66,-32 L66,32 C58,22 48,12 34,10 L-17,7Z', I.gold); ell(66, 0, 9, 33, I.mar, { over: true }); ln('M2,-3 L34,-5', 3, I.pap);
        }, 0, 1 + h * 0.06);
        if (h > 0.02 && !s.end) { for (let i = 0; i < 3; i++) ln(() => K.c.arc(150, 470, 22 + i * 15 + (1 - h) * 14, -0.6, 0.6), 4.5, I.pap); shout('Paa!', 210, 452, 30 + h * 14, 2, -0.14); }
        if (W) shout('Raasta saaf!', 180, 210, 44, s.eb); if (X) shout('Mooo.', 180, 210, 58, s.eb);
      },
    },
    golgappa: {
      back() {
        ground(I.blu); rays(180, 300, 16, tint('sky', 0.6));
        flat(0, 470, 360, 44, I.brn); ln('M0,470 H360', 3.4);
        for (let i = 0; i < 9; i++) fig(`M${i * 40},76 h40 v26 a20,16 0 0 1 -40,0Z`, i % 2 ? I.pap : I.red); box(-4, 70, 368, 12, 0, I.yel);
      },
      draw(s, t) {
        const c = K.c, X = s.end === 'lose', W = s.end === 'win', nxt = s.list.find(g => g.b > s.b), low = s.list.filter(g => !g.gone && g.y !== undefined).sort((a, b) => b.y - a.y)[0];
        const hx = (s._h = lerp(s._h === undefined ? s.list[0].x : s._h, nxt ? nxt.x : 180, 0.2));
        at(hx, 116, () => { fig('M-13,-36 L13,-36 L15,2 C16,14 8,20 0,20 C-8,20 -16,14 -15,2Z', I.skin); fig('M-17,-40 H17 V-14 H-17Z', I.pap); ln('M-6,8 V20 M2,9 V21', 2.4); if (nxt) golgappa(0, 24, 0.8); });
        for (const g of s.list) if (!g.gone && g.y !== undefined) { for (let i = 1; i < 4; i++) fig(`M${g.x - 3},${g.y - 22 - i * 13} l3,-9 l3,9 a3,3 0 0 1 -6,0Z`, I.lime, { lw: 1.6 }); golgappa(g.x, g.y, 1); } else if (g.spilt) { const k = pop(s.eb * 2); star(g.x, 474, 40 * k + 0.1, 16 * k + 0.1, 8, I.lime); golgappa(g.x, 474, 0.6); }
        const near = low ? cl(1 - (400 - low.y) / 150) : 0, chew = s.chew !== undefined ? cl(1 - (s.b - s.chew) * 1.6) : 0, open = X ? 0.25 : W ? 0 : chew > 0.1 ? 0.12 + 0.12 * sin(t * 34) : 0.45 + near * 0.55;
        at(s.x, 432, () => {
          fig('M-70,84 C-72,54 -40,44 0,44 C40,44 72,54 70,84Z', I.red);
          ell(-60, -6, 10, 15, I.skin); ell(60, -6, 10, 15, I.skin);
          fig('M-58,-26 C-60,-76 60,-76 58,-26 C62,16 46,54 0,56 C-46,54 -62,16 -58,-26Z', I.skin); if (chew > 0.05 || W) for (const m of [-1, 1]) ell(m * 45, 12, 17, 16, I.org, { over: true, lw: 2.4 });
          fig('M-60,-26 C-70,-90 -10,-92 6,-80 C40,-92 72,-62 60,-26 C56,-44 48,-52 36,-56 C8,-46 -24,-48 -42,-56 C-52,-48 -58,-40 -60,-26Z', I.blk, { over: true });
          const lx = low ? cl((low.x - s.x) / 60, -1, 1) : 0;
          for (const m of [-1, 1]) { if (W) ln(`M${m * 25 - 12},-26 q12,-14 24,0`, 4); else { circ(m * 25, -28, 13, '#fff', { over: true }); circ(m * 25 + lx * 6, -33, 6, I.blk, { lw: 0, over: true }); } ln(`M${m * 25 - 13},${-47 - open * 4} q13,-8 26,0`, 5.5); }
          ell(0, 24, 27 + open * 6, 5 + open * 23, I.mar, { over: true }); if (open > 0.3) { within(oval(0, 24, 27 + open * 6, 5 + open * 23), () => { ell(0, 24 + 5 + open * 23, 20, 12, I.pink, { over: true, lw: 2 }); flat(-30, 24 - 5 - open * 23, 60, 8, '#fff'); }); }
          at(0, -12 - open * 8, () => fig('M0,8 C-10,0 -30,2 -40,14 C-44,20 -52,18 -54,12 C-54,26 -40,32 -26,26 C-16,24 -6,20 0,17 C6,20 16,24 26,26 C40,32 54,26 54,12 C52,18 44,20 40,14 C30,2 10,0 0,8Z', I.blk, { lw: 1.5, over: true }));
          if (chew > 0.2) for (let i = 0; i < 6; i++) circ(-40 + i * 16, -6 - (1 - chew) * 50 + (i % 2) * 14, 3, I.gold, { lw: 1.5 });
        }, 0, 1 + chew * 0.05, 1 - chew * 0.05);
        if (!s.end && !root.Art.mute) txt(`${s.ate}/${s.list.length}`, 322, 132, 28, I.yel, { line: I.blk, lw: 6 });
        if (W) shout('Teekha!', 180, 290, 58, s.eb); if (X) shout('Gir gaya!', 180, 290, 50, s.eb);
      },
    },
  };

  const slipper = t => {
    for (const m of [-1, 1]) at(m * 13, 2, () => { fig('M0,8 C10,2 14,-22 40,-26 C36,-18 38,-14 32,-10 C34,-4 28,0 22,2 C22,8 12,14 0,12Z', I.pap, { lw: 2.6 }); ln('M12,2 L30,-12 M10,8 L22,2', 1.8); }, sin(t * 26) * 0.35 * m, m, 1);
    fig('M-14,-32 C-22,-8 -15,36 0,37 C15,36 22,-8 14,-32 C9,-44 -9,-44 -14,-32Z', I.blu); fig('M-10,-30 C-16,-8 -10,30 0,31 C10,30 16,-8 10,-30 C6,-38 -6,-38 -10,-30Z', I.pap, { over: true, lw: 2 });
    ln('M0,-26 C-4,-12 -13,-4 -15,8 M0,-26 C4,-12 13,-4 15,8', 7.5); ln('M0,-26 C-4,-12 -13,-4 -15,8 M0,-26 C4,-12 13,-4 15,8', 3.6, I.red);
  };
  const golgappa = (x, y, k) => at(x, y, () => { circ(0, 0, 20, I.gold); dots(oval(5, 6, 16, 14), I.brn, 6, 1.5); ell(0, -12, 11, 6, I.lime, { over: true, lw: 2.6 }); ln('M-13,-2 C-13,6 -8,12 -3,14', 3, I.pap); }, 0, k);

  const THINGS = {
    ghadi() { circ(-13, -50, 8, I.yel); circ(13, -50, 8, I.yel); circ(0, -27, 24, I.red); circ(0, -27, 16, I.pap, { over: true }); ln('M0,-27 V-38 M0,-27 L8,-22', 3); ln('M-14,-5 L-19,0 M14,-5 L19,0', 5); },
    matka() { fig('M-14,-48 L14,-48 L11,-41 C32,-34 34,-4 16,0 L-16,0 C-34,-4 -32,-34 -11,-41Z', I.brn); ln('M-26,-24 C-12,-18 12,-18 26,-24', 4, I.pap); ln('M-25,-15 C-12,-9 12,-9 25,-15', 2.4, I.yel); },
    radio() { ln('M18,-36 L30,-60', 3); box(-32, -38, 64, 38, 5, I.red); circ(-13, -18, 13, I.pap, { over: true }); dots(oval(-13, -18, 12, 12), I.blk, 5, 1.4); box(6, -31, 20, 10, 2, I.yel, { over: true, lw: 2 }); circ(11, -9, 4, I.blk, { lw: 0, over: true }); circ(22, -9, 4, I.blk, { lw: 0, over: true }); },
    chhata() { fig('M-32,-24 C-30,-62 30,-62 32,-24 C26,-30 18,-30 11,-24 C6,-30 -6,-30 -11,-24 C-18,-30 -26,-30 -32,-24Z', I.blk, { over: true }); ln('M0,-56 V-62 M0,-26 V-6 C0,2 -12,2 -12,-6', 4); ln('M-22,-36 C-18,-46 -12,-50 -6,-52', 3, I.pap); },
    billi() { fig('M16,0 C38,0 36,-28 24,-26 C30,-18 24,-10 14,-12Z', I.blk, { over: true }); fig('M-18,0 C-24,-20 -14,-30 0,-30 C14,-30 24,-20 18,0Z', I.blk, { over: true }); fig('M-19,-38 L-18,-62 L-7,-53 L7,-53 L18,-62 L19,-38 C16,-24 -16,-24 -19,-38Z', I.blk, { over: true }); for (const m of [-1, 1]) { ell(m * 8, -44, 5.5, 6.5, I.yel, { lw: 0, over: true }); ell(m * 8, -44, 1.7, 5.6, I.blk, { lw: 0, over: true }); } },
    kitab() { box(-30, -13, 60, 13, 2, I.blu); box(-25, -26, 54, 13, 2, I.yel); box(-29, -39, 50, 13, 2, I.red); ln('M-20,-6.5 H10 M-14,-19.5 H14 M-20,-32.5 H4', 3, I.pap); },
    gend() { circ(0, -22, 22, I.pap); fig('M0,-31 L9,-24 L5,-14 L-5,-14 L-9,-24Z', I.blk, { over: true, lw: 1 }); ln('M0,-31 V-43 M9,-24 L20,-28 M5,-14 L12,-4 M-5,-14 L-12,-4 M-9,-24 L-20,-28', 2.4); },
  };

  root.Art = { ART, THINGS, shout, pop, within, rect, oval, lerp, cl, ease, slipper, golgappa, ground, cloud, sweat };
})(self);
