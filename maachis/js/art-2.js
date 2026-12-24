// The other twelve pictures, and the rooster on the front of the box.
(function (root) {
  'use strict';
  const K = root.Ink, { I, tint, at, fig, circ, ell, box, poly, ln, flat, dots, rays, star, puff, txt, flame, match, head } = K;
  const { ART, shout, pop, within, rect, oval, lerp, cl, ease, ground, cloud, sweat } = root.Art;
  const sin = Math.sin, cos = Math.cos;
  const kurta = (col, w = 60) => fig(`M${-w},90 C${-w - 2},40 ${-w * 0.66},24 -18,20 L18,20 C${w * 0.66},24 ${w + 2},40 ${w},90Z`, col);
  const limb = (d, col, w = 13) => { ln(d, w); ln(d, w - 6, col); };

  Object.assign(ART, {
    // ---- Bazaar: the market -------------------------------------------------
    chai: {
      back() {
        ground(I.yel); rays(180, 390, 18, I.org); circ(180, 390, 128, I.yel, { lw: 0, over: true }); dots(oval(180, 390, 126, 126), I.org, 9, 1.8);
        flat(0, 486, 360, 30, I.brn); ln('M0,486 H360', 3.4);
        for (const [x, n] of [[44, 3], [316, 2]]) for (let i = 0; i < n; i++) { const y = 484 - i * 17; fig(`M${x - 19},${y - 34} L${x + 19},${y - 34} L${x + 14},${y} L${x - 14},${y}Z`, I.sky); ln(`M${x - 8},${y - 30} L${x - 6},${y - 4} M${x + 4},${y - 30} L${x + 3},${y - 4}`, 2, I.pap); }
      },
      draw(s, t) {
        const W = s.end === 'win', X = s.end === 'lose', c = K.c, fy = f => 478 - 168 * f, hw = y => lerp(62, 46, (y - 296) / 190);
        s._k = lerp(s._k || 0, s.on || (s.head > 0 && !s.tail) ? 1 : 0, 0.3);
        const surf = fy(cl(s.fill, 0, 1.03)), wob = s.pouring ? 2.5 : 0;
        if (s.head > 0) { const a = lerp(184, surf, cl(s.tail || 0)), b = lerp(184, surf, s.head), w = 6; fig(() => { c.moveTo(180 - w, a); for (let y = a; y < b; y += 12) c.lineTo(180 - w + sin(y * 0.09 - t * 26) * 1.6, y); c.lineTo(180 - w, b); c.lineTo(180 + w, b); for (let y = b; y > a; y -= 12) c.lineTo(180 + w + sin(y * 0.09 - t * 26 + 1) * 1.6, y); c.closePath(); }, I.chai); }
        // the glass
        const cup = () => { c.moveTo(118, 296); c.lineTo(242, 296); c.lineTo(226, 486); c.lineTo(134, 486); c.closePath(); };
        c.save(); c.globalAlpha = 0.62; fig(cup, I.pap, { lw: 0, over: true }); c.restore();
        within(cup, () => {
          flat(100, fy(s.hi), 160, fy(s.lo) - fy(s.hi), tint('red', 0.26));
          fig(() => { c.moveTo(100, 500); c.lineTo(100, surf); for (let x = 100; x <= 262; x += 9) c.lineTo(x, surf + sin(x * 0.11 + t * 14) * wob); c.lineTo(262, 500); c.closePath(); }, I.chai, { over: true, lw: 2.6 }); dots(rect(190, surf + 14, 80, 200), I.brn, 6, 1.6);
          if (s.fill > 0.03) for (let i = 0; i < 9; i++) circ(124 + i * 14, surf + 3 + (i % 2) * 2, 5 + (i % 3), tint('pap', 0.62), { over: true, lw: 1.6 });
          for (const k of [-0.62, -0.22, 0.22, 0.62]) ln(`M${180 + 62 * k},300 L${180 + 46 * k},482`, 5, 'rgba(255,255,255,.42)');
        });
        ln(cup, 4); ell(180, 296, 62, 6, null, { lw: 3.4 });
        for (const f of [s.lo, s.hi]) ln(`M${180 - hw(fy(f)) - 7},${fy(f)} H${180 + hw(fy(f)) + 7}`, 3.4, I.red);
        { const y = (fy(s.lo) + fy(s.hi)) / 2, k = s.end ? 0 : sin(t * 8) * 4; poly([[112 - 12 + k - 8, y], [84 + k - 8, y - 13], [84 + k - 8, y + 13]], I.red); poly([[248 + 12 - k + 8, y], [276 - k + 8, y - 13], [276 - k + 8, y + 13]], I.red); txt('YAHAN', 314 - k, y + 6, 18, I.blk, { f: 'K' }); }
        if (X && s.fill > s.hi) for (const m of [-1, 1]) fig(`M${180 + m * 50},296 C${180 + m * 86},300 ${180 + m * 70},400 ${180 + m * 66},${lerp(320, 484, cl(s.eb))} C${180 + m * 58},${lerp(330, 490, cl(s.eb))} ${180 + m * 58},380 ${180 + m * 48},300Z`, I.chai);
        if (W || !s.end) for (let i = 0; i < 3; i++) { const k = ((t * 0.5 + i / 3) % 1), y = 286 - k * 60; if (W) ln(`M${150 + i * 30},${y} q-9,-10 0,-20 q9,-10 0,-20`, 5, I.pap); }
        // kettle and hand
        at(265, 160, () => {
          fig('M-40,16 C-62,12 -64,-12 -88,-26 L-76,-40 C-54,-26 -50,-6 -34,-10Z', I.steel); fig('M-46,4 C-50,-38 50,-38 46,4 C50,36 30,44 0,44 C-30,44 -50,36 -46,4Z', I.steel);
          dots('M4,44 C40,44 52,30 46,4 C46,-14 34,-24 18,-27 C34,0 28,30 4,44Z', I.lead, 6, 2); ln('M-34,-4 C-34,-16 -24,-24 -12,-26', 4.5, I.pap); fig('M-30,-24 C-24,-40 24,-40 30,-24 C16,-18 -16,-18 -30,-24Z', I.steel); circ(0, -40, 6, I.blk, { over: true });
          ln('M-38,-18 C-46,-84 46,-84 38,-18', 11); ln('M-38,-18 C-46,-84 46,-84 38,-18', 4, I.red);
          at(6, -68, () => { fig('M-22,-10 C-24,12 24,14 26,-6 L26,-16 L-18,-18Z', I.skin); ln('M-10,-8 V6 M0,-8 V7 M10,-8 V7', 2.4); }, 0.1);
        }, lerp(-0.08, -0.6, s._k));
        { const hx = 265 + 6 * cos(0.6 * s._k) - 34 * s._k, hy = 90 + 4 * s._k; fig(`M${hx + 16},${hy - 18} L352,70 L352,132 L${hx + 22},${hy + 10}Z`, I.blu); ln(`M${hx + 27},${hy - 20} L${hx + 33},${hy + 14}`, 4, I.pap); }
        if (W) shout('Wah!', 98, 210, 58, s.eb); if (X) shout(s.fill > s.hi ? 'Zyada!' : 'Kam hai!', 140, 262, 46, s.eb, -0.1, I.pap);
      },
    },
    jalebi: {
      back() {
        ground(I.red); rays(180, 312, 20, tint('yel', 0.35));
        for (const m of [-1, 1]) at(180 + m * 156, 312, () => ln('M0,-34 C34,-30 34,30 0,34', 15), m < 0 ? Math.PI : 0);
        circ(180, 312, 156, I.blk, { over: true }); circ(180, 312, 134, I.gold, { over: true }); dots(oval(180, 312, 132, 132), I.org, 9, 2.4); ln('M74,270 C88,222 124,196 160,192', 6, 'rgba(255,255,255,.7)');
      },
      draw(s, t) {
        const c = K.c, W = s.end === 'win', turn = cl(Math.abs(s.turn), 0, s.need), dir = s.turn < 0 ? -1 : 1, a0 = s.a0 === undefined ? -1.57 : s.a0, r = a => 9 + 84 * a / s.need, end = [180 + r(turn) * cos(a0 + dir * turn), 312 + r(turn) * sin(a0 + dir * turn)];
        for (let i = 0; i < 12; i++) { const k = (t * 1.3 + i * 0.29) % 1, a = i * 2.4; circ(180 + (40 + i * 7) * cos(a), 312 + (40 + i * 7) * sin(a), 2 + k * 6, 'rgba(255,255,255,.5)', { over: true, lw: 1.6 }); }
        if (!s.end && turn < s.need * 0.3) { const a = t * 4.4; ln(() => c.arc(180, 312, 104, a, a + 4.4), 5, I.pap, [12, 10]); at(180 + 104 * cos(a + 4.4), 312 + 104 * sin(a + 4.4), () => poly([[13, 0], [-9, -13], [-9, 13]], I.pap), a + 4.4 + 1.57); }
        const coil = () => { c.moveTo(180 + 9 * cos(a0), 312 + 9 * sin(a0)); for (let a = 0; a < turn; a += 0.16) c.lineTo(180 + r(a) * cos(a0 + dir * a), 312 + r(a) * sin(a0 + dir * a)); c.lineTo(end[0], end[1]); };
        at(180, 312, () => at(-180, -312, () => { ln(coil, 23); ln(coil, 17, W ? I.org : I.gold === '#e9a21a' ? '#ffa62b' : I.gold); if (W) { ln(coil, 5, I.yel, [16, 18]); ln(coil, 2.4, '#fff', [6, 28]); } else ln(coil, 4, I.yel, [10, 12]); }), 0, W ? 1 + 0.07 * pop(s.eb * 1.4) : 1);
        if (!s.end) at(end[0], end[1], () => { fig('M-4,0 L4,0 L10,-16 L-10,-16Z', I.steel); fig('M-10,-14 L10,-14 C30,-34 34,-54 20,-66 C8,-60 -8,-60 -20,-66 C-34,-54 -30,-34 -10,-14Z', I.pap); ln('M-10,-22 C-16,-36 -16,-46 -10,-58 M10,-22 C16,-36 16,-46 10,-58', 2.4); at(6, -48, () => { fig('M-24,-8 C-26,10 -12,16 4,14 C22,14 32,4 40,-6 L30,-26 C14,-16 -8,-18 -24,-8Z', I.skin); ln('M-14,-6 C-14,2 -10,8 -6,12 M-3,-9 C-3,2 0,8 4,12', 2.4); fig('M30,-28 L44,-4 L74,-24 L58,-50Z', I.pap); }); }, sin(t * 9) * 0.06);
        if (W) { for (let i = 0; i < 5; i++) star(180 + 116 * cos(i * 1.26 + 0.4), 312 + 116 * sin(i * 1.26 + 0.4), 15 * pop(s.eb * 2 - i * 0.12) + 0.1, 5 * pop(s.eb * 2 - i * 0.12) + 0.1, 4, I.pap); shout('Meetha!', 180, 138, 54, s.eb); }
        if (s.end === 'lose') shout('Adhoori!', 180, 138, 54, s.eb);
      },
    },
    chhutta: {
      back() {
        ground(I.sky); rays(250, 180, 18, 'rgba(255,255,255,.16)'); box(4, 134, 352, 11, 2, I.brn);
        for (const [x, k, lid] of [[32, I.org, I.red], [76, I.pink, I.yel], [298, I.yel, I.red], [336, I.red, I.blu]]) { box(x - 18, 96, 36, 38, 6, I.pap); within(rect(x - 16, 104, 32, 29), () => { for (let i = 0; i < 12; i++) circ(x - 14 + (i % 4) * 9.5, 130 - Math.floor(i / 4) * 9, 5, k, { lw: 1.6, over: true }); }); ln(() => K.c.roundRect(x - 18, 96, 36, 38, 6), 3); box(x - 15, 87, 30, 10, 3, lid); }
        flat(0, 296, 360, 220, I.brn); ln('M0,296 H360', 3.6); flat(0, 366, 360, 150, I.mar); ln('M0,366 H360', 2.6); dots(rect(0, 460, 360, 54), I.blk, 7, 1.4);
      },
      draw(s, t) {
        const W = s.end === 'win', X = s.end === 'lose';
        at(98, 214, () => { kurta(I.pap, 66); ln('M0,26 V80 M-12,24 L0,40 L12,24', 3); at(0, -20, () => head({ hair: 'topi', cap: I.pap, specs: true, stache: 'thick', sc: '#6d6a66', eye: X ? 'angry' : W ? 'happy' : 'open', look: [0.4, 1], mouth: W ? 'grin' : X ? 'open' : 'flat' }), s.end ? 0 : sin(t * 3) * 0.05, 0.98); });
        flat(20, 296, 160, 8, I.brn); ln('M0,296 H360', 3.6);
        fig('M186,196 L160,204 L190,216Z', I.yel); star(258, 206, 82, 64, 15, I.yel, { lw: 3.4 }, t * 0.15); txt('₹' + s.price, 258, 226, 58, I.red, { line: I.blk, lw: 9, f: 'K' });
        ell(180, 334, 150, 25, I.steel); ell(180, 330, 124, 17, I.lead, { over: true, lw: 2.4 });
        for (const k of s.coins) ln(() => K.c.arc(k.x, k.y, 27, 0, 7), 2.4, 'rgba(255,255,255,.4)', [5, 6]);
        let n = 0; for (const k of s.coins) { const f = k.b === undefined ? 1 : ease((s.b - k.b) / 0.45), p = k.in ? f : 1 - f, i = k.in ? n++ : 0, px = 92 + i * 40, py = 322 - (i % 2) * 7; at(lerp(k.x, px, p), lerp(k.y, py, p) - sin(p * 3.14) * 34, () => coin(k.v), 0, lerp(1, 0.82, p)); }
        box(262, 306, 80, 32, 4, I.pap); txt(`₹${s.sum}`, 302, 330, 26, s.sum > s.price ? I.red : I.blk, { f: 'K' });
        if (W) shout('Sahi hai!', 200, 128, 46, s.eb); if (X) shout(s.sum > s.price ? 'Zyada diya!' : 'Chhutta nahi?', 190, 128, 42, s.eb, -0.06);
      },
    },
    rumaal: {
      back() {
        ground(I.yel); rays(292, 126, 14, 'rgba(255,255,255,.3)', 480); circ(292, 126, 30, I.red);
        fig('M10,300 V204 H64 V176 H120 V230 H176 V300Z', I.org, { lw: 2.6 }); flat(0, 446, 360, 70, I.lead); ln('M0,446 H360', 3.4); dots(rect(0, 484, 360, 30), I.blk, 7, 1.4);
      },
      draw(s, t) {
        const W = s.end === 'win', X = s.end === 'lose', o = s.bus * 400, hum = s.end ? 0 : sin(t * 30) * 0.7;
        at(o, hum, () => {
          for (const x of [84, 278]) { circ(x, 446, 27, I.blk, { over: true }); circ(x, 446, 12, I.steel, { over: true }); }
          fig('M20,440 V190 C20,172 30,164 46,164 H318 C334,164 342,172 342,190 V440Z', I.red); dots('M20,410 H342 V438 H20Z', I.mar, 6, 2); box(20, 280, 322, 22, 0, I.yel); txt('LAL PARI TRAVELS', 180, 298, 19, I.red, { f: 'K' }); ln('M34,170 H326', 4, 'rgba(255,255,255,.55)');
          s.seats.forEach((k, i) => {
            const w = s.w - 10, x = k.x - w / 2, y = k.y - 40; box(x, y, w, 80, 9, I.sky);
            within(() => K.c.roundRect(x, y, w, 80, 9), () => {
              box(k.x - 25, k.y - 6, 50, 60, 10, I.blu, { over: true }); ln(`M${k.x - 12},${k.y + 4} v40 M${k.x},${k.y + 4} v40 M${k.x + 12},${k.y + 4} v40`, 2, 'rgba(255,255,255,.5)');
              if (k.who !== null) { const u = k.late ? 1 - s.pop : 0; at(k.x, k.y + 6 + u * 62, () => { fig('M-34,70 C-36,44 -20,38 0,38 C20,38 36,44 34,70Z', [I.yel, I.pink, I.org, I.pap, I.pap, I.yel][k.who]); head(Object.assign({}, FOLK[k.who], X && s.pick === i ? { eye: 'angry', mouth: 'open' } : { look: [sin(t * 0.8 + i), 0] })); }, 0, 0.76); }
              if (s.pick === i) { const f = ease(s.eb * 2.2); at(lerp(180, k.x, f), lerp(540, k.y + (W ? 12 : -4), f), hankie, (1 - f) * 5, lerp(1.5, 1, f)); }
            });
            ln(() => K.c.roundRect(x, y, w, 80, 9), 3.4); ln(`M${x + 8},${y + 14} L${x + 20},${y + 6}`, 3, I.pap);
          });
          box(322, 392, 22, 14, 4, I.yel); box(18, 392, 18, 14, 4, I.org);
        });
        if (s.pick !== undefined && s.eb < 0.42) at(lerp(180, s.seats[s.pick].x, ease(s.eb * 2.2)), lerp(520, s.seats[s.pick].y, ease(s.eb * 2.2)), hankie, s.eb * 8, 1.3); else if (!s.end) at(180, 492, hankie, sin(t * 5) * 0.12, 0.95);
        if (W) shout('Meri seat!', 180, 140, 48, s.eb); if (X) shout(s.pick === undefined ? 'Bus gayi!' : 'Arre bhai!', 180, 140, 48, s.eb);
      },
    },

    // ---- Mela: the festival -------------------------------------------------
    patang: {
      back() {
        ground(I.sky); rays(180, 300, 22, 'rgba(255,255,255,.2)', 460); circ(180, 300, 74, I.yel); cloud(70, 128, 0.8); cloud(300, 300, 0.62);
        for (const [x, w, y, k] of [[10, 74, 442, I.pink], [84, 62, 462, I.org], [146, 78, 448, I.red], [224, 58, 466, I.yel], [282, 70, 440, I.pink]]) { box(x - 1, y, w, 80, 0, k); box(x - 4, y - 7, w + 6, 9, 1, I.pap); box(x + 12, y + 20, 13, 17, 1, I.navy, { over: true }); if (w > 60) box(x + w - 28, y + 20, 13, 17, 1, I.navy, { over: true }); }
        box(98, 432, 30, 24, 4, I.blk, { over: true }); ln('M250,459 V424 M238,430 H262 M242,438 H258', 3);
      },
      draw(s, t) {
        for (const [x, y, k] of [[58, 436, I.yel], [186, 442, I.pap], [322, 434, I.blu]]) { const up = s.end === 'win' ? -abs(sin(t * 9 + x)) * 8 : 0; limb(`M${x - 6},${y - 10 + up} L${x - 14},${y - 28 + up} M${x + 6},${y - 10 + up} L${x + 14},${y - 28 + up}`, I.skin, 8); box(x - 8, y - 14 + up, 16, 17, 4, k, { lw: 2.4 }); circ(x, y - 22 + up, 7, I.skin, { lw: 2.4 }); fig(`M${x - 7},${y - 23 + up} a7,7 0 0 1 14,0Z`, I.blk, { over: true, lw: 1 }); }
        for (const k of s.kites) {
          const c = K.c; if (k.cut) { const z = s.b - k.cut; ln(() => { c.moveTo(k.ax, 505); c.quadraticCurveTo(k.ax + 20 * sin(z * 5), 440 + z * 30, k.ax + 34, 420 + z * 46); }, 2.4, I.pap); } else { ln(() => { c.moveTo(k.x, k.y + 30); c.lineTo(k.ax, 505); }, 4.4); ln(() => { c.moveTo(k.x, k.y + 30); c.lineTo(k.ax, 505); }, 1.6, k.own ? I.yel : I.pap); }
          at(k.x, k.y, () => {
            const a = k.own ? I.red : I.blk, b = k.own ? I.yel : I.pink;
            fig('M0,34 L-13,54 L0,48 L13,54Z', b); fig('M0,-40 L36,0 L0,38 L-36,0Z', a); fig('M0,-40 L36,0 L0,0Z', b, { over: true, lw: 0 }); fig('M0,38 L-36,0 L0,0Z', b, { over: true, lw: 0 }); circ(0, -2, 9, I.pap, { over: true, lw: 2.4 }); ln('M0,-40 V38 M-36,0 C-20,-22 20,-22 36,0', 2.2); ln('M0,-40 L36,0 L0,38 L-36,0Z', 3.2);
            if (k.cut) ln('M0,40 q8,14 -2,26 q-8,12 4,24', 2.4, I.pap);
          }, k.cut ? sin((s.b - k.cut) * 5) * 0.9 : sin(t * 2.4 + k.p) * 0.13 + (k.ax - k.x) * -0.0012, 1.08);
          if (k.own && !k.cut && !s.end) { box(k.x0 - 24, k.y - 70, 48, 21, 4, I.pap); txt('APNI', k.x0, k.y - 53, 18, I.red, { f: 'K' }); }
        }
        if (s.trail) { const c = K.c, q = s.trail.filter(p => s.b - p[2] < 0.6); if (q.length > 1) for (const [w, k] of [[11, I.blk], [6, '#fff']]) { c.strokeStyle = k; for (let i = 1; i < q.length; i++) { c.lineWidth = w * (i / q.length); c.beginPath(); c.moveTo(q[i - 1][0], q[i - 1][1]); c.lineTo(q[i][0], q[i][1]); c.stroke(); } } }
        if (s.end === 'win') shout('Wo kaata!', 180, 270, 60, s.eb); if (s.end === 'lose') shout(s.kites.some(k => k.own && k.cut) ? 'Apni kaat di!' : 'Ud gayi!', 180, 270, 46, s.eb);
      },
    },
    kolam: {
      back() {
        ground(I.mar); dots(rect(0, 130, 360, 390), 'rgba(0,0,0,.22)', 7, 1.6); flat(0, 70, 360, 56, I.yel); for (let i = 0; i < 12; i++) flat(6 + i * 32, 100, 14, 26, I.red); ln('M0,100 H360 M0,126 H360', 3);
        for (let i = 0; i < 11; i++) at(20 + i * 33, 78, () => { fig('M0,0 C14,10 12,34 0,48 C-12,34 -14,10 0,0Z', I.grn); ln('M0,4 V40', 1.8); }, sin(i * 2) * 0.1); for (let i = 0; i < 10; i++) circ(36 + i * 33, 84, 6, I.org, { lw: 2 });
      },
      draw(s, t) {
        const c = K.c, W = s.end === 'win', p = s.path.map(i => s.dots[i]);
        if (W) {
          const z = ease(s.eb * 1.3);
          s.dots.forEach((d, i) => at(d.x, d.y, () => { for (let a = 0; a < 4; a++) at(0, 0, () => fig('M0,-8 C16,-20 14,-40 0,-50 C-14,-40 -16,-20 0,-8Z', [I.pink, I.yel, I.org][i % 3], { lw: 2.4 }), a * 1.5708 + 0.7854); circ(0, 0, 9, I.pap, { over: true }); }, (1 - z) * 1.5, z * 0.92 + 0.01));
          const d = k => () => s.dots.forEach(q => { const r = 38 * z + k; c.moveTo(q.x + r * 0.87, q.y); for (let a = 0; a <= 6.4; a += 0.2) { const R = r * (1 - 0.13 * cos(a * 4)); c.lineTo(q.x + R * cos(a), q.y + R * sin(a)); } }); ln(d(0), 7); ln(d(0), 3.6, '#fff');
        } else if (p.length) { const l = () => { p.forEach((d, i) => (i ? c.lineTo(d.x, d.y) : c.moveTo(d.x, d.y))); if (s.live) c.lineTo(s.x, s.y); }; ln(l, 14); ln(l, 8, '#fff'); }
        if (!W) s.dots.forEach((d, i) => { const on = s.path.includes(i), k = on ? 0 : sin(t * 5 + i) * 1.6; circ(d.x, d.y, on ? 13 : 11 + k, on ? I.yel : '#fff'); if (on) circ(d.x, d.y, 4.5, I.red, { lw: 0, over: true }); });
        if (s.live && !s.end) at(s.x, s.y, finger);
        if (W) shout('Sundar!', 180, 486, 50, s.eb, -0.05); if (s.end === 'lose') shout('Adhoora!', 180, 486, 50, s.eb, -0.05);
      },
    },
    diya: {
      back(s) {
        ground(I.navy); rays(180, 510, 22, tint('pink', 0.2), 520);
        for (const [x, y] of [[40, 220], [90, 190], [270, 186], [322, 226], [60, 334], [306, 372], [180, 150], [26, 290], [334, 300]]) star(x, y, 6, 2, 4, I.pap, { lw: 0, over: true });
        for (const [x, k, y] of [[62, I.pink, 100], [180, I.yel, 92], [298, I.sky, 100]]) { ln(`M${x},70 V${y}`, 2.4, I.pap); poly([[x - 9, y], [x + 9, y], [x + 24, y + 22], [x + 9, y + 44], [x - 9, y + 44], [x - 24, y + 22]], k); ln(`M${x - 24},${y + 22} H${x + 24} M${x - 9},${y} L${x},${y + 22} L${x - 9},${y + 44} M${x + 9},${y} L${x},${y + 22} L${x + 9},${y + 44}`, 2); for (let i = -1; i < 2; i++) ln(`M${x + i * 7},${y + 44} v14`, 3, k); }
        for (const y of new Set(s.lamps.map(k => k.y))) { box(6, y + 20, 348, 13, 2, I.pink); dots(rect(6, y + 33, 348, 14), tint('pink', 0.5), 6, 1.8); }
      },
      draw(s, t) {
        const c = K.c, W = s.end === 'win';
        for (const k of s.lamps) if (k.lit) { const z = ease((s.b - k.lit) * 2), f = 1 + sin(t * 9 + k.x) * 0.04; for (const [r, a] of [[66, 0.14], [48, 0.2], [30, 0.3]]) { c.fillStyle = tint('yel', a); c.beginPath(); c.arc(k.x, k.y - 34, r * z * f, 0, 7); c.fill(); } }
        for (const k of s.lamps) at(k.x, k.y, () => {
          if (k.lit) flame(0, -10, 0.62, t + k.x); else { ln('M0,-8 V-18', 4, I.pap); if (s.gust && s.gust.k === k && s.b - s.gust.b < 1.4) { const z = s.b - s.gust.b; ln(`M0,${-24 - z * 14} q-9,-8 0,-16 q9,-8 0,-16`, 4, I.lead); } }
          fig('M-34,-8 C-20,-2 20,-2 34,-8 C32,22 -32,22 -34,-8Z', I.brn); fig('M-34,-8 C-22,-16 22,-16 34,-8 C20,-2 -20,-2 -34,-8Z', I.org, { over: true }); ln('M-22,4 C-10,10 10,10 22,4', 2.6, I.yel); for (const m of [-14, 0, 14]) circ(m, 8 - Math.abs(m) * 0.12, 1.8, I.pap, { lw: 0, over: true });
        });
        if (s.gust && s.b - s.gust.b < 1.3) { const z = s.b - s.gust.b, x = s.gust.k.x > 180 ? 1 : -1; at(s.gust.k.x + x * 74, s.gust.k.y - 34, () => { puff(x * -14, 0, 0.9); circ(-8, -4, 3, I.blk, { lw: 0, over: true }); circ(4, -4, 3, I.blk, { lw: 0, over: true }); ell(-20 - z * 3, 6, 5, 6, I.mar, { over: true, lw: 2 }); ln(`M-34,2 h${-20 - z * 8} M-34,10 h${-14 - z * 8}`, 3.4, I.pap); }, 0, x, 1); }
        if (!s.end) { match(s.x, s.y, 130, 0.95, 0.9, 10); flame(s.x + 4, s.y + 6, 0.74, t); }
        if (W) shout('Jagmag!', 180, 200, 56, s.eb); if (s.end === 'lose') shout('Bujh gayi!', 180, 200, 50, s.eb);
      },
    },
    dhol: {
      back() {
        ground(I.pink); rays(180, 350, 18, I.yel, 460); circ(180, 350, 132, I.pink, { lw: 0, over: true }); dots(oval(180, 350, 130, 130), I.mar, 9, 1.7);
        for (const [x0, x1] of [[8, 124], [118, 242], [236, 352]]) for (let i = 0; i <= 9; i++) circ(lerp(x0, x1, i / 9), 86 + sin(i / 9 * 3.14) * 26, 8.5, i % 2 ? I.yel : I.org, { lw: 2.4 });
      },
      draw(s, t) {
        const W = s.end === 'win', X = s.end === 'lose', h = cl(1 - (s.b - s.hit) * 3), L = s.side === 0 ? h : 0, R = s.side === 1 ? h : 0, next = s.end ? -1 : s.seq[s.n], bad = s.bad !== undefined && s.b - s.bad < 0.5, bob = W ? Math.abs(sin(t * 9)) * 10 : h * 5;
        at(180, 196 - bob, () => { fig('M-76,170 C-82,70 -46,34 -18,30 L18,30 C46,34 82,70 76,170Z', I.blu); ln('M0,34 V90', 3); for (const y of [46, 60, 74]) circ(0, y, 3.4, I.yel, { lw: 1.6 }); at(0, -16, () => head({ hair: 'pagri', cap: I.red, stache: 'curl', eye: bad || X ? 'dead' : h > 0.4 || W ? 'happy' : 'open', mouth: X ? 'sad' : 'grin', look: [next === 1 ? 1 : -1, 1] }), (R - L) * 0.16, 1.12); });
        fig('M-92,-52 C-50,-74 50,-74 92,-52 L92,52 C50,74 -50,74 -92,52Z'.replace(/(-?\d+),(-?\d+)/g, (_, a, b) => `${+a + 180},${+b + 352}`), I.red);
        within('M88,300 C130,278 230,278 272,300 L272,404 C230,426 130,426 88,404Z', () => { dots(rect(80, 366, 200, 60), I.mar, 6, 2); for (let i = 0; i < 6; i++) ln(`M${92 + i * 32},290 l16,126 l16,-126`, 4, I.yel); }); ln('M88,300 C130,278 230,278 272,300 L272,404 C230,426 130,426 88,404Z', 3.4);
        for (const m of [0, 1]) { const x = m ? 274 : 86, k = m ? R : L, hot = next === m; if (hot) { const z = 1 + sin(t * 12) * 0.05; star(x, 352, 84 * z, 66 * z, 14, I.yel, { lw: 3 }, t * 0.6); } ell(x + (m ? -1 : 1) * k * 5, 352, 24, 57, I.pap, { lw: 4 }); ell(x + (m ? -1 : 1) * k * 5, 352, 11, 25, I.blk, { over: true }); }
        limb(`M112,268 C62,276 ${34 + L * 12},292 ${30 + L * 20},322`, I.blu, 25); limb(`M248,268 C298,276 ${326 - R * 12},292 ${330 - R * 20},322`, I.blu, 25);
        at(30 + L * 20, 326, () => { ln('M0,0 C10,26 14,30 34,34', 9); ln('M0,0 C10,26 14,30 34,34', 4, I.yel); circ(0, 0, 11, I.skin); }, 0.35 - L * 0.5); at(330 - R * 20, 326, () => { ln('M0,0 L-34,40', 6); ln('M0,0 L-34,40', 2.6, I.yel); circ(0, 0, 11, I.skin); }, -0.35 + R * 0.5);
        if (h > 0.1 && !bad) shout(s.side ? 'Tak!' : 'Dha!', s.side ? 292 : 70, 256 - (1 - h) * 24, 32, 2, s.side ? 0.12 : -0.12, I.pap);
        const n = s.seq.length, gap = Math.min(26, 300 / n); for (let i = 0; i < n; i++) circ(180 + (i - (n - 1) / 2) * gap, 478, 9, i < s.n ? I.yel : I.mar, { lw: 2.6 });
        ln('M160,236 C150,262 134,284 118,298 M200,236 C210,262 226,284 242,298', 10); ln('M160,236 C150,262 134,284 118,298 M200,236 C210,262 226,284 242,298', 5, I.org);
        if (W) shout('Balle balle!', 180, 452, 46, s.eb); if (X) shout('Beat gayi!', 180, 452, 46, s.eb);
      },
    },

    // ---- Chhutti: the holidays ----------------------------------------------
    aam: {
      back() {
        ground(I.sky); circ(56, 224, 34, I.yel); fig('M10,430 C80,392 150,410 200,420 C260,400 310,404 350,420 L350,510 L10,510Z', I.grn, { lw: 3 }); dots('M10,440 C80,402 150,420 200,430 C260,410 310,414 350,430 L350,510 L10,510Z', 'rgba(0,0,0,.25)', 7, 1.6);
        fig('M296,460 C300,360 290,250 270,150 L330,150 C326,250 330,360 344,460Z', I.brn); ln('M308,430 C308,360 304,300 298,240 M322,430 C320,370 318,310 314,260', 2.4);
        fig('M8,70 H352 V168 C340,190 318,186 306,174 C292,198 262,194 252,174 C238,192 212,190 202,170 C188,190 160,188 150,168 C136,188 108,184 100,166 C84,184 60,180 52,162 C38,174 18,170 8,156Z', I.grn); dots('M8,130 H352 V168 C340,190 318,186 306,174 C292,198 262,194 252,174 C238,192 212,190 202,170 C188,190 160,188 150,168 C136,188 108,184 100,166 C84,184 60,180 52,162 C38,174 18,170 8,156Z', 'rgba(0,0,0,.28)', 7, 2);
        for (const [x, y] of [[40, 104], [92, 128], [140, 100], [196, 126], [240, 98], [290, 130], [330, 106]]) ln(`M${x},${y} q10,-10 22,-4 q-8,12 -22,4`, 2.4);
      },
      draw(s, t) {
        const W = s.end === 'win', c = K.c, mx = s.mx, fall = W ? Math.min(236, s.eb * s.eb * 300 + 1) : 0;
        if (!W) ln(`M${mx},150 L${mx},${s.my - 24}`, 3.6); at(mx, s.my + fall, () => mango(), W ? s.eb * 3 : sin(t * 2.2) * 0.09, 1.12);
        const p = s.pull || { dx: 0, dy: 0 }, back = Math.hypot(p.dx, p.dy) > 15;
        if (back) { const vx = -p.dx * 7, vy = -p.dy * 7; for (let i = 1; i <= s.dots; i++) { const q = i * 0.062, x = 180 + vx * q, y = 408 + vy * q + 150 * q * q; if (y > 78 && y < 505) circ(x, y, 6.4 - i * 0.28, I.pap, { lw: 2.4 }); } }
        const ex = 180 + p.dx, ey = 408 + p.dy;
        ln(`M210,398 L${ex + 8},${ey}`, 8); ln(`M210,398 L${ex + 8},${ey}`, 3.6, I.red);
        fig('M170,508 L170,446 L142,408 L140,388 L156,388 L160,402 L180,430 L200,402 L204,388 L220,388 L218,408 L190,446 L190,508Z', I.brn); ln('M176,500 V450', 3, 'rgba(255,255,255,.4)');
        ln(`M150,398 L${ex - 8},${ey}`, 8); ln(`M150,398 L${ex - 8},${ey}`, 3.6, I.red); fig(`M${ex - 15},${ey - 6} C${ex - 12},${ey + 13} ${ex + 12},${ey + 13} ${ex + 15},${ey - 6}Z`, I.org); if (!s.shot) circ(ex, ey - 4, 9, I.lead);
        if (s.shot) circ(s.shot.x, s.shot.y, 10, I.lead);
        if (!s.end && !s.pull && !s.shot && !s.tries) { const k = (t * 1.1) % 1; at(180 + k * 10, 432 + k * 44, () => { fig('M-8,-10 L8,-10 L8,6 L18,6 L0,26 L-18,6 L-8,6Z', I.yel); }); }
        if (W) { if (s.eb < 0.9) star(mx, s.my, 44 * (1 - s.eb), 20 * (1 - s.eb), 9, I.yel); shout('Tapak!', 180, 330, 60, s.eb); } if (s.end === 'lose') shout('Khatta mood!', 170, 330, 44, s.eb);
      },
    },
    statue: {
      back() {
        ground(I.org); rays(180, 280, 20, I.yel, 460); ell(180, 270, 128, 170, I.pap, { lw: 4 }); dots(oval(180, 270, 126, 168), tint('org', 0.35), 9, 1.8);
        fig('M8,510 V452 C30,436 52,448 62,460 C80,440 104,452 110,472 V510Z', I.grn); fig('M352,510 V452 C330,436 308,448 298,460 C280,440 256,452 250,472 V510Z', I.grn);
        box(104, 418, 152, 22, 3, I.steel); box(116, 440, 128, 74, 2, I.steel); dots(rect(180, 442, 62, 70), I.lead, 6, 1.8); box(132, 456, 96, 34, 3, I.navy, { over: true }); txt('STATUE', 180, 482, 26, I.yel, { f: 'K' });
      },
      draw(s, t) {
        const X = s.end === 'lose', W = s.end === 'win', b = s.b, wob = X ? sin(s.eb * 9) * 0.22 + s.eb * 0.35 : cl((b - 3) / 3) * sin(t * 26) * 0.012;
        at(180, 418, () => {
          limb('M6,-86 C40,-84 40,-54 14,-44', I.skin, 17); limb('M-4,-86 L-4,-8', I.skin, 17); box(-24, -13, 30, 13, 5, I.blk, { over: true }); at(12, -44, () => box(-8, -8, 26, 14, 5, I.blk, { over: true }), 0.6);
          limb('M22,-168 L52,-214', I.skin, 15); limb('M-22,-166 L-54,-146 L-26,-128', I.skin, 15); circ(54, -218, 9, I.skin); ln('M58,-224 L70,-242', 8); ln('M58,-224 L70,-242', 3.4, I.skin);
          fig('M-27,-182 C-31,-150 -28,-120 -26,-110 L26,-110 C28,-120 31,-150 27,-182 L12,-182 C8,-172 -8,-172 -12,-182Z', I.sky); ln('M-27,-150 H27 M-27,-138 H27', 4, I.pap); fig('M-27,-114 L27,-114 L29,-78 L3,-78 L0,-88 L-3,-78 L-30,-78Z', I.navy);
          at(0, -214, () => head({ hair: 'boy', eye: X ? 'dead' : W ? 'happy' : b % 2.4 < 0.12 ? 'shut' : 'wide', look: [sin(t * 1.4), 0.3], mouth: X ? 'open' : W ? 'grin' : 'grit' }), 0, 0.96);
          if (!X && !W) { sweat(-40, -236, t); sweat(42, -226, t + 0.4); }
          // the pigeon that has decided he really is a statue
          if (b > 1.6 && !X) { const f = ease((b - 1.6) * 1.6); at(lerp(150, 0, f), lerp(-330, -264, f), () => { fig('M-24,-4 C-20,-20 0,-22 10,-14 C12,-30 28,-32 32,-20 L40,-16 L31,-12 C30,6 10,12 -4,8 L-34,10Z', I.lead); fig('M-20,-2 C-10,-12 4,-10 10,0 C0,8 -12,8 -20,-2Z', I.steel, { over: true, lw: 2.4 }); circ(24, -20, 2.4, I.blk, { lw: 0, over: true }); ln('M-2,8 V15 M7,8 V15', 3, I.red); }, 0, 0.98); }
        }, wob);
        if (!s.end) { const k = b / 6, x = s.from < 0 ? lerp(-30, 390, k) : lerp(390, -30, k), y = 366 + sin(t * 2) * 12; ln(`M${x},${y + 34} q8,20 -2,40`, 2.4); fig(`M${x},${y - 38} C${x + 36},${y - 38} ${x + 34},${y + 14} ${x},${y + 32} C${x - 34},${y + 14} ${x - 36},${y - 38} ${x},${y - 38}Z`, I.red); txt('PHODO', x, y + 2, 18, I.pap, { f: 'K' }); ln(`M${x - 18},${y - 14} q4,-12 12,-15`, 3, I.pap); }
        if (W) shout('Jeet gaya!', 180, 392, 50, s.eb); if (X) shout('Hil gaya!', 180, 392, 52, s.eb, -0.1, I.red);
      },
    },
    dabba: {
      back() {
        ground(I.blu); rays(180, 420, 20, tint('sky', 0.42), 480); flat(0, 478, 360, 40, I.pink); ln('M0,478 H360', 3.4); for (let i = 0; i < 19; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) flat(i * 20, 480 + j * 16, 20, 16, 'rgba(255,255,255,.45)');
      },
      draw(s, t) {
        const W = s.end === 'win', X = s.end === 'lose', H = 58, top = i => 478 - H * (i + 1);
        const food = [I.yel, I.grn, I.pap, I.org], tier = (x, y, i, open) => at(x, y, () => { if (open) { ell(0, 3, 56, 9, food[i], { over: true }); } box(-60, 2, 120, H - 4, 9, I.steel); dots(rect(16, 6, 42, H - 12), I.lead, 6, 2); ln(`M-50,12 V${H - 12}`, 5, I.pap); box(-64, 0, 128, 11, 4, I.steel); for (const m of [-1, 1]) box(m * 62 - 5, 20, 10, 18, 2, I.lead, { lw: 2.4 }); });
        const clip = W ? ease(s.eb * 2) : 0; let y = 0;
        for (let i = 0; i <= s.put.length; i++) tier(180 + (i ? s.put[i - 1] : 0) * (1 - clip), top(i), i, i === s.put.length && !W);
        y = top(s.put.length);
        const next = s.put.length + 1, hang = 132;
        if (!s.end) {
          const x = s.drop ? s.drop.x : s.x, dy = s.drop ? lerp(hang, y - H, s.drop.t * s.drop.t) : hang; if (!s.drop) { ln(`M180,70 L${x},${hang - 18}`, 3); fig(`M${x - 38},${hang + 2} C${x - 40},${hang - 26} ${x + 40},${hang - 26} ${x + 38},${hang + 2}`, null, { lw: 5 }); circ(x, hang - 20, 6, I.red); }
          tier(x, dy, next, false);
          const g = K.c; g.save(); g.globalAlpha = 0.5; ln(`M${180 - 64 - s.tol * 0},${y - 4} V${y - 26} M${180 + 64},${y - 4} V${y - 26}`, 4, I.yel); g.restore();
        }
        if (X && s.fell !== undefined) at(180 + s.fell + Math.sign(s.fell) * s.eb * 60, y - H + s.eb * s.eb * 420, () => tier(0, 0, next, false), Math.sign(s.fell) * s.eb * 2.2);
        if (W) { const yy = lerp(60, y - 26, ease(s.eb * 3)); at(180, yy, () => { fig('M-62,26 C-58,2 58,2 62,26Z', I.steel); ln('M-40,14 C-24,8 -10,7 4,7', 4, I.pap); ln('M-30,4 C-28,-18 28,-18 30,4', 6); }); if (clip > 0.6) for (const m of [-1, 1]) { ln(`M${180 + m * 64},${y + 8} V466`, 9); ln(`M${180 + m * 64},${y + 8} V466`, 4, I.yel); } shout('Katak!', 180, 158, 62, s.eb - 0.3); }
        if (X) shout('Dhadaam!', 180, 158, 52, s.eb);
      },
    },
    scooter: {
      back() {
        ground(I.red); rays(180, 330, 18, 'rgba(0,0,0,.13)'); circ(180, 318, 136, I.yel, { lw: 4 }); dots(oval(180, 318, 134, 134), I.org, 9, 1.9); flat(0, 462, 360, 54, I.lead); ln('M0,462 H360', 3.4); for (let i = 0; i < 4; i++) box(18 + i * 92, 488, 50, 8, 0, I.pap, { lw: 0, over: true });
      },
      draw(s, t) {
        const W = s.end === 'win', X = s.end === 'lose', h = cl(1 - (s.b - s.hit) * 2.2), go = W && s.eb > 0.7 ? Math.pow(s.eb - 0.7, 2) * 420 : 0, sh = W ? sin(t * 60) * 2.2 : h * sin(t * 70) * 3;
        for (let i = 0; i < (W ? 6 : h > 0 ? 3 : 0); i++) { const k = W ? (t * 2 + i / 6) % 1 : 1 - h + i * 0.1; puff(292 + k * 44, 432 - k * 30 - i * 5, 0.35 + k * 0.6, I.steel, { lw: 3 }); }
        at(180 - go, sh, () => {
          for (const x of [-76, 78]) { circ(x, 440, 30, I.blk, { over: true }); circ(x, 440, 14, I.steel, { over: true }); circ(x, 440, 4, I.blk, { lw: 0, over: true }); }
          fig('M-36,410 L30,410 C34,380 50,356 82,352 C116,350 126,376 124,406 C122,430 108,434 100,432 C98,412 56,410 52,434 L-30,434Z', I.sky); dots('M30,410 C34,380 50,356 82,352 C116,350 126,376 124,406 C122,430 108,434 100,432 C98,412 56,410 52,434 L30,434Z', I.blu, 7, 1.9); ln('M54,372 C64,362 80,360 94,364', 4.5, I.pap);
          fig('M-36,434 C-48,400 -56,350 -58,306 L-44,302 C-38,350 -30,390 -18,412 L-18,434Z', I.sky); fig('M-108,432 C-106,404 -92,392 -74,392 C-56,392 -46,406 -46,430 C-60,420 -92,420 -108,432Z', I.sky); fig('M8,362 C10,344 60,340 104,346 C108,356 96,362 84,362Z', I.blk, { over: true });
          fig('M-76,316 C-80,290 -48,280 -36,294 L-38,314Z', I.sky); circ(-74, 304, 13, I.yel); ln('M-44,298 L-18,286', 8); ln('M-34,293 L-18,286', 5, I.red);
          // the rider
          limb('M28,350 C0,344 -14,356 -16,404', I.navy, 27); box(-36, 402, 32, 13, 5, I.blk, { over: true }); fig('M2,350 C-6,300 6,262 34,258 C62,262 70,304 62,350Z', I.pap); ln('M20,272 V344 M34,268 V346 M48,272 V344', 2, I.blu); limb('M30,280 C14,300 0,300 -20,290', I.pap, 20); circ(-22, 289, 8, I.skin);
          at(30, 222, () => head({ hair: 'helmet', cap: I.org, stache: 'thick', look: [-1, X ? 1 : 0], eye: W ? 'happy' : h > 0.3 ? 'wide' : X ? 'sad' : 'open', mouth: W ? 'grin' : X ? 'sad' : h > 0.3 ? 'oh' : 'flat' }), -0.06 + h * 0.1, 0.92); if (!s.end && s.n) sweat(70, 196, t);
          at(66, 414, () => { ln('M0,0 L46,-8 L48,-30', 11); ln('M0,0 L46,-8 L48,-30', 5, I.steel); box(34, -40, 30, 11, 4, I.red); circ(0, 0, 8, I.steel); }, s.k * 0.95);
        });
        if (!s.end) { const k = (t * 1.5) % 1; at(316, 300 + k * 60, () => fig('M-14,-34 H14 V6 H32 L0,40 L-32,6 H-14Z', I.yel), 0, 0.9); for (let i = 0; i < s.need; i++) circ(34, 470 - i * 24, 9, i < s.n ? I.yel : I.mar, { lw: 2.6 }); }
        if (h > 0.05 && !s.end) shout('Phut!', 84, 150, 46, (1 - h) * 3 + 0.3, -0.14, I.pap); if (W) shout('Brrrrm!', 180, 150, 62, s.eb); if (X) shout('Dhakka maaro!', 180, 150, 42, s.eb);
      },
    },
  });

  const abs = Math.abs;
  const FOLK = [{ hair: 'bun', bindi: true, drops: true, mouth: 'flat' }, { hair: 'bald', stache: 'curl', mouth: 'flat' }, { hair: 'pagri', get cap() { return I.pink; }, stache: 'thick', mouth: 'smile' }, { hair: 'girl', mouth: 'grin' }, { hair: 'topi', specs: true, mouth: 'flat' }, { hair: 'boy', specs: true, mouth: 'smile' }];
  function coin(v) {
    const r = { 1: 22, 2: 25, 5: 24, 10: 28, 20: 28 }[v], two = v >= 10;
    if (v === 20) poly(Array.from({ length: 12 }, (_, i) => [r * cos(i * 0.5236), r * sin(i * 0.5236)]), I.gold); else circ(0, 0, r, v === 5 || v === 10 ? I.gold : I.steel);
    if (two) circ(0, 0, r - 7, I.steel, { over: true, lw: 2 }); else ln(() => K.c.arc(0, 0, r - 5, 0, 7), 1.4);
    ln(() => K.c.arc(0, 0, r - 4, 3.5, 4.5), 2.6, 'rgba(255,255,255,.8)'); txt('₹' + v, 0, 9, v >= 10 ? 21 : 24, I.blk, { f: 'K' });
  }
  // A hand pointing up and to the left, with the fingertip at 0,0.
  function finger() { fig('M4,4 C-4,-4 2,-12 10,-6 L30,12 C44,8 60,22 62,40 L40,62 C22,56 14,42 16,28Z', I.skin); ln('M14,18 L24,28 M22,40 L34,34', 2.4); }
  function hankie() { fig('M-27,-22 C-14,-30 12,-20 26,-26 C32,-10 24,8 29,22 C12,30 -10,18 -26,26 C-32,8 -22,-8 -27,-22Z', '#fff'); ln('M-19,-14 C-8,-20 8,-12 18,-17 C22,-6 16,6 20,15 C8,20 -8,11 -18,17 C-22,6 -15,-6 -19,-14Z', 3.4, I.red); }
  function mango() { fig('M-2,-26 C20,-28 30,-4 18,16 C6,32 -18,30 -24,12 C-29,-6 -18,-25 -2,-26Z', I.lime); dots('M4,-26 C26,-22 28,0 18,16 C10,27 0,30 -8,29 C8,14 12,-8 4,-26Z', I.yel, 5, 1.9); ln('M-16,-4 C-15,-13 -10,-18 -5,-20', 3.4, I.pap); fig('M-2,-26 C6,-38 20,-36 26,-30 C18,-22 6,-22 -2,-26Z', I.grn, { lw: 2.6 }); }

  // The trademark: a rooster whose comb is on fire.
  // t moves the tail and the flames, mood fans them, and a run phase other than 0 sets the legs going.
  function rooster(t = 0, mood = 0, run = 0) {
    for (const [d, k] of [['M34,30 C70,10 98,-34 84,-92 C116,-60 116,14 60,56Z', I.blu], ['M30,22 C58,-8 72,-52 48,-104 C88,-80 96,-20 54,44Z', I.sky], ['M26,14 C42,-20 44,-58 16,-96 C58,-86 76,-30 46,34Z', I.red], ['M36,38 C78,28 112,4 118,-40 C134,2 108,52 56,66Z', I.blk]]) at(0, 0, () => fig(d, k, { over: k === I.blk }), sin(t * 2.2) * 0.025);
    [[-6, -4, 0], [22, 0, Math.PI]].forEach(([hip, foot, half]) => at(hip, 90, () => {
      const up = run ? 1 - 0.34 * Math.max(0, cos(run + half)) : 1, y = 41 * up, toes = `M${foot - 18},${y + 11} L${foot},${y} L${foot + 14},${y + 11} M${foot},${y} L${foot - 2},${y + 13}`;
      ln(`M0,0 L${foot},${y}`, 11); ln(`M0,0 L${foot},${y}`, 5.4, I.yel); ln(toes, 9); ln(toes, 4, I.yel);
    }, run ? sin(run + half) * 0.85 : 0));
    fig('M-52,-34 C-70,20 -62,74 -20,94 C24,108 66,84 66,42 C62,14 32,16 12,0 C0,-12 -4,-34 -6,-52Z', I.pap); dots('M-60,30 C-60,70 -40,90 -20,94 C24,108 66,84 66,42 C50,70 -10,80 -60,30Z', I.org, 7, 2.1);
    fig('M-14,24 C14,8 50,18 60,42 C44,74 4,76 -10,56 C-20,44 -22,32 -14,24Z', I.red, { over: true }); fig('M-2,44 C16,36 40,38 54,48 C40,70 10,70 -2,44Z', I.yel, { over: true }); ln('M4,32 C16,26 32,28 44,36', 3.4, I.pap);
    fig('M-52,-34 C-62,-6 -60,14 -52,30 L-42,14 L-34,34 L-24,14 L-14,30 L-8,8 L4,18 C2,-10 -2,-30 -6,-52Z', I.yel, { over: true }); fig('M-52,-34 C-56,-18 -56,-6 -54,2 L-44,-8 L-36,8 L-26,-8 L-16,6 L-8,-12 C-6,-30 -4,-42 -6,-52Z', I.org, { over: true });
    flame(-10, -78, 0.78 + mood * 0.2, t + 2); flame(-49, -76, 0.6 + mood * 0.16, t + 4); flame(-30, -82, 1.28 + mood * 0.35, t);
    circ(-30, -58, 32, I.pap); fig('M-56,-68 L-92,-54 L-58,-44Z', I.yel, { over: true }); ln('M-88,-54 L-58,-56', 2.6); fig('M-60,-42 C-74,-34 -74,-12 -60,-10 C-48,-12 -46,-30 -48,-40Z', I.red, { over: true });
    circ(-36, -62, 11, '#fff', { over: true }); circ(-39, -61, 5, I.blk, { lw: 0, over: true }); ln('M-50,-78 L-26,-74', 5); fig('M-22,-50 C-12,-54 -8,-42 -14,-36 C-22,-34 -28,-44 -22,-50Z', I.red, { over: true, lw: 2 });
  }

  Object.assign(root.Art, { finger, mute: false, coin, hankie, mango, rooster, FOLK });
})(self);
