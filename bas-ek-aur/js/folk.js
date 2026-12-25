// The cast. One head with changeable parts, so twenty games can share a family.
//   head(o)  skin 0-3, hair, eyes, look [x,y], brow (-1 worried, 1 angry), mouth, specs, tash, bags...
//   bust(o)  shoulders to go under it
(function (root) {
  'use strict';
  const K = root.Ink, { I, SKIN, mix, fill, line, oval, circ, rect, ring, at, within } = K, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const FACE = 'M-44,-14 C-44,-58 44,-58 44,-14 C44,8 46,20 40,34 C32,53 14,59 0,59 C-14,59 -32,53 -40,34 C-46,20 -44,8 -44,-14Z';
  const PART = 'M0,-44 C-24,-44 -40,-22 -45,8 C-60,-64 60,-64 45,8 C40,-22 24,-44 0,-44Z';
  const bumps = (a, col) => { for (const [x, y, r] of a) circ(x, y, r, col); };

  const HAIR = {
    curls: { back: h => bumps([[-44, -18, 18], [-50, 4, 13], [44, -18, 18], [50, 4, 13], [0, -44, 26]], h), front: h => { bumps([[-34, -40, 18], [-13, -54, 20], [13, -55, 20], [35, -40, 18], [-46, -24, 13], [46, -24, 13], [-20, -34, 13], [2, -38, 14], [23, -34, 12]], h); for (const [x, y] of [[-30, -46], [-8, -60], [18, -60], [36, -44]]) ring(x, y, 8, 3.4, mix(h, -0.22), 3.6, 5.6); } },
    bun: { back: h => { circ(0, -72, 21, h); fill('M-47,2 C-58,-70 58,-70 47,2Z', h); }, front: h => { fill('M-46,2 C-54,-66 54,-66 46,2 C42,-22 30,-36 6,-37 C-20,-37 -40,-24 -46,2Z', h); line('M-45,0 C-50,14 -49,24 -46,32 M45,0 C50,14 49,24 46,32', 5, h); oval(0, -55, 15, 6, I.rani); ring(-3, -72, 12, 3.4, mix(h, -0.22), 3.4, 5.2); } },
    long: { back: h => fill('M-49,-8 C-58,-70 58,-70 49,-8 C53,30 62,60 54,92 L-54,92 C-62,60 -53,30 -49,-8Z', h), front: h => { fill(PART, h); ring(0, -10, 42, 3.6, mix(h, -0.22), 3.9, 4.5); } },
    papa: { front: h => { fill('M-46,-2 C-54,-62 50,-68 46,-2 C42,-20 36,-32 22,-35 C2,-28 -20,-34 -34,-30 C-42,-20 -44,-12 -46,-2Z', h); fill('M-46,2 C-48,-12 -46,-22 -40,-30 C-40,-18 -40,-8 -41,6Z M46,2 C48,-12 46,-22 40,-30 C40,-18 40,-8 41,6Z', '#c9c3cf'); } },
    bald: { front: () => { oval(-46, -6, 10, 16, '#c9c3cf'); oval(46, -6, 10, 16, '#c9c3cf'); line('M-14,-48 C-6,-60 10,-58 16,-46', 3.5, '#c9c3cf'); } },
    dadi: { back: h => circ(0, -62, 19, h), front: h => { fill(PART, h); line('M0,-60 V-46', 3, mix(h, 0.18)); } },
    short: { front: h => fill('M-46,-4 C-54,-68 54,-68 46,-4 C42,-16 38,-28 28,-34 C10,-26 -16,-28 -30,-34 C-38,-28 -42,-16 -46,-4Z', h) },
    fringe: { back: h => fill('M-49,-8 C-58,-70 58,-70 49,-8 L52,38 C46,44 -46,44 -52,38Z', h), front: h => fill('M-47,6 C-56,-68 56,-68 47,6 L42,-16 C30,-10 22,-14 18,-24 C8,-10 -12,-8 -22,-16 C-30,-10 -38,-10 -42,-14Z', h) },
    pagdi: { front: h => { fill('M-52,-8 C-66,-66 -22,-92 6,-86 C50,-84 64,-46 52,-8 C34,-36 -34,-36 -52,-8Z', h); line('M-50,-22 C-30,-52 10,-66 40,-66 M-40,-48 C-20,-66 6,-76 26,-78 M52,-22 C36,-44 10,-52 -8,-50', 3.6, mix(h, 0.2)); } },
    hijab: { back: h => fill('M0,-68 C-66,-68 -66,2 -56,40 C-60,70 -66,86 -72,104 L72,104 C66,86 60,70 56,40 C66,2 66,-68 0,-68Z', h), front: h => { fill('M0,-68 C-66,-68 -64,6 -54,40 C-46,60 -24,72 0,72 C24,72 46,60 54,40 C64,6 66,-68 0,-68Z M0,-40 C32,-40 38,-14 37,8 C36,34 20,52 0,52 C-20,52 -36,34 -37,8 C-38,-14 -32,-40 0,-40Z', h); line('M-50,44 C-26,72 20,76 48,50', 3.4, mix(h, 0.18)); } },
    beanie: { front: h => { fill('M-47,-14 C-52,-72 52,-72 47,-14Z', h); rect(-50, -26, 100, 19, 9, mix(h, 0.18)); } },
    cap: { front: h => { fill('M-46,-10 C-52,-68 52,-68 46,-10Z', h); rect(-50, -20, 100, 14, 7, mix(h, 0.2)); circ(0, -56, 5, mix(h, 0.2)); } },
  };

  const E = 18.5, Y = 5;
  function eye(x, k, look, col, lidc) {
    const px = x + look[0] * 5, py = Y + look[1] * 6;
    if (k === 'shut') return line(`M${x - 11},${Y + 1} Q${x},${Y + 10} ${x + 11},${Y + 1}`, 4.6, I.ink);
    if (k === 'happy') return line(`M${x - 11},${Y + 4} Q${x},${Y - 11} ${x + 11},${Y + 4}`, 4.8, I.ink);
    if (k === 'dead') return line(`M${x - 8},${Y - 8} l16,16 M${x + 8},${Y - 8} l-16,16`, 5, I.ink);
    if (k === 'heart') return at(x, Y, () => fill(K.HEART, I.rani), 0, 0.42);
    const big = k === 'wide', rx = big ? 15 : 12.8, ry = big ? 17 : 14.4; oval(x, Y, rx, ry, '#fff'); circ(px, py, big ? 5 : 7, I.ink); circ(px - 2, py - 2.6, big ? 1.6 : 2.4, '#fff');
    const lid = k === 'half' ? 0.52 : k === 'sly' ? 0.4 : 0;
    if (lid) { const y = Y - ry + ry * 2 * lid; within(() => K.c.ellipse(x, Y, rx + 0.6, ry + 0.6, 0, 0, 7), () => rect(x - 20, Y - 24, 40, y - Y + 24, 0, lidc)); line(`M${x - rx + 1},${y} H${x + rx - 1}`, 3.6, I.ink); }
  }
  const MOUTH = {
    smile: () => line('M-13,35 Q0,48 13,35', 4.6), grin: () => { fill('M-18,32 H18 C18,54 -18,54 -18,32Z', I.ink); within('M-18,32 H18 C18,54 -18,54 -18,32Z', () => { rect(-20, 31, 40, 7, 0, '#fff'); oval(0, 53, 11, 7, '#ff6b7d'); }); },
    flat: () => line('M-9,40 H9', 4.6), o: () => oval(0, 41, 7, 9, I.ink), yell: () => { oval(0, 41, 15, 14, I.ink); within(() => K.c.ellipse(0, 41, 15, 14, 0, 0, 7), () => { rect(-16, 24, 32, 9, 0, '#fff'); oval(0, 54, 10, 7, '#ff6b7d'); }); },
    sad: () => line('M-12,45 Q0,33 12,45', 4.6), smirk: () => line('M-10,39 Q5,47 14,33', 4.6), wobble: () => line('M-14,40 q3.5,-7 7,0 t7,0 t7,0 t7,0', 4.2),
    grit: () => { rect(-15, 33, 30, 13, 5, I.ink); rect(-12.5, 35.2, 25, 8.6, 3, '#fff'); line('M-4,35.5 V43.5 M4,35.5 V43.5', 2, I.ink); }, tongue: () => { line('M-13,35 Q0,46 13,35', 4.6); fill('M1,41 H12 V50 C12,58 1,58 1,50Z', '#ff5d74'); }, drool: () => { oval(3, 41, 8, 7, I.ink); fill('M8,42 C14,52 14,60 9,62 C4,60 4,52 8,42Z', I.sky); },
    chew: () => { line('M-8,39 Q0,44 8,39', 4.6); }, none() {},
  };
  function head(o = {}) {
    const sk = SKIN[o.skin === undefined ? 1 : o.skin], dk = mix(sk, 0.2), h = o.hc || I.hair, H = HAIR[o.hair || 'curls'], look = o.look || [0, 0], b = o.brow || 0, e = o.eyes || 'open';
    if (H.back) H.back(h);
    if (o.hair !== 'hijab') { oval(-46, 9, 9, 12, sk); oval(46, 9, 9, 12, sk); if (o.rings) { circ(-48, 22, 3.6, I.haldi); circ(48, 22, 3.6, I.haldi); } }
    fill(FACE, sk);
    if (o.beard) { within(FACE, () => fill('M-46,10 C-38,26 -26,24 -16,26 C-6,20 6,20 16,26 C26,24 38,26 46,10 V62 H-46Z', o.beard === true ? h : o.beard)); }
    if (o.stubble) within(FACE, () => fill('M-46,18 C-34,28 34,28 46,18 V62 H-46Z', K.alpha(I.ink, 0.13)));
    if (o.bags) line(`M${-E - 10},21 q10,7 20,0 M${E - 10},21 q10,7 20,0`, 4, mix(sk, 0.28));
    if (o.blush) { oval(-30, 26, 8, 5.5, '#ff7f86'); oval(30, 26, 8, 5.5, '#ff7f86'); }
    if (o.big) at(0, 0, () => { eye(-E, e, look, o, dk); eye(E, e, look, o, dk); }, 0, o.big); else { eye(-E, o.wink ? 'shut' : e, look, o, dk); eye(E, e, look, o, dk); }
    if (o.brows !== false) { const up = (o.lift || 0) * -6; line(`M-31,${-17 - b * 5 + up} L-10,${-17 + b * 6 + up} M31,${-17 - b * 5 + up} L10,${-17 + b * 6 + up}`, 5.6, o.bc || h); }
    line('M-4,20 Q1,27 7,20', 4, dk);
    if (o.bindi) circ(0, -14, 3.8, I.mirchi);
    (MOUTH[o.mouth || 'smile'])();
    if (o.tash) fill('M0,30 C-8,22 -26,24 -31,37 C-20,40 -8,39 0,35 C8,39 20,40 31,37 C26,24 8,22 0,30Z', o.tash === true ? h : o.tash);
    if (o.specs) { const q = o.specs === true ? I.ink : o.specs; K.c.save(); for (const x of [-E - 0.5, E + 0.5]) line(() => K.c.roundRect(x - 16, Y - 16, 32, 31, 12), 4, q); line(`M-3,${Y - 3} H3 M-35,${Y - 4} L-45,${Y - 7} M35,${Y - 4} L45,${Y - 7}`, 4, q); K.c.restore(); }
    if (H.front) H.front(h);
    if (o.sweat) { const y = o.sweat % 1 * 16; fill(`M38,${-34 + y} c-9,13 -7,20 0,20 c7,0 9,-7 0,-20Z`, I.sky); }
    if (o.buds) { rect(-52, 4, 11, 16, 5, '#fff'); rect(41, 4, 11, 16, 5, '#fff'); }
  }

  // Shoulders. kind: tee, hoodie, shirt, vest, saree, sweater, kurta, tie
  const BODY = 'M-66,150 C-68,98 -44,78 -18,72 H18 C44,78 68,98 66,150Z';
  function bust(o = {}) {
    const sk = SKIN[o.skin === undefined ? 1 : o.skin], col = o.col || I.rani, dk = mix(col, 0.16), k = o.wear || 'tee';
    if (k === 'hoodie') fill('M-40,86 C-52,50 -30,40 0,42 C30,40 52,50 40,86Z', dk);
    if (k === 'vest') { fill(BODY, sk); rect(-15, 48, 30, 34, 10, mix(sk, 0.2)); fill('M-44,150 C-46,110 -36,96 -30,78 H-20 C-18,100 18,100 20,78 H30 C36,96 46,110 44,150Z', col); return; }
    fill(BODY, col); rect(-15, 46, 30, 36, 11, mix(sk, 0.2)); if (k !== 'shirt' && k !== 'tie') fill('M-18,72 C-16,92 16,92 18,72 L24,73 C20,102 -20,102 -24,73Z', dk);
    if (k === 'hoodie') line('M-11,92 V116 M11,92 V116', 4.4, '#fff');
    if (k === 'shirt' || k === 'tie') { if (o.check) within(BODY, () => { for (let i = -70; i < 80; i += 17) { line(`M${i},60 V160`, 3, dk); line(`M-70,${i + 90} H70`, 3, dk); } }); fill('M-19,70 L0,92 L-22,100 L-32,76Z M19,70 L0,92 L22,100 L32,76Z', mix(col, -0.4)); if (k === 'shirt') line('M0,94 V150', 3.4, dk); }
    if (k === 'tie') fill('M-7,90 H7 L5,100 L11,142 L0,152 L-11,142 L-5,100Z', o.tie || I.mirchi);
    if (k === 'saree') within(BODY, () => { fill('M-70,160 L-70,96 C-30,84 20,120 40,160Z', o.pallu || I.haldi); line('M-70,98 C-28,88 22,124 38,160', 5, mix(o.pallu || I.haldi, 0.18)); });
    if (k === 'sweater') { fill('M-17,71 L0,106 L17,71Z', '#fff'); line('M-20,72 L0,108 L20,72', 6, dk); }
    if (k === 'kurta') line('M0,92 V128', 4, dk);
  }
  const person = (h, b, o = {}) => { at(0, o.dip || 0, () => bust(Object.assign({ skin: h.skin }, b))); at(o.x || 0, o.y || 0, () => head(h), o.r || 0); };

  // People who turn up more than once.
  const CAST = {
    aru: { skin: 1, hair: 'curls', eyes: 'half', bags: true, mouth: 'flat' }, zoya: { skin: 0, hair: 'bun', eyes: 'half', bags: true, mouth: 'flat', specs: '#24123a' },
    papa: { skin: 2, hair: 'papa', hc: '#4a4256', tash: true, specs: '#24123a', mouth: 'none' }, mummy: { skin: 1, hair: 'long', bindi: true, rings: true }, dadi: { skin: 1, hair: 'dadi', hc: '#e9e4ec', bc: '#c9c3cf', specs: I.jamun, bindi: true, mouth: 'smile' },
    tau: { skin: 2, hair: 'bald', bc: '#c9c3cf', tash: '#d8d3dd', mouth: 'none' }, prof: { skin: 1, hair: 'bald', specs: '#24123a', bc: '#a9a3b0', mouth: 'flat' }, bhaiya: { skin: 3, hair: 'short', stubble: true, tash: true, mouth: 'none' },
    sim: { skin: 1, hair: 'pagdi', hc: I.neel, bc: I.hair, beard: I.hair, mouth: 'smile' }, noor: { skin: 0, hair: 'hijab', hc: I.firozi, bc: I.hair }, tenzin: { skin: 0, hair: 'fringe' }, dev: { skin: 3, hair: 'beanie', hc: I.aam, bc: I.hair }, chhotu: { skin: 2, hair: 'cap', hc: I.mirchi, bc: I.hair, mouth: 'tongue' },
  };
  const who = (n, o) => Object.assign({}, CAST[n], o);

  // A hand coming down from the top of its own space, fingertips at 0,0. k: point, grab, flat
  function hand(k = 'point', o = {}) {
    const sk = SKIN[o.skin === undefined ? 1 : o.skin], dk = mix(sk, 0.18), L = o.len || 150;
    rect(-17, -L, 34, L - 62, 0, sk); if (o.sleeve) { rect(-25, -L, 50, L - 96, 8, o.sleeve); rect(-27, -110, 54, 14, 7, mix(o.sleeve, 0.18)); } if (o.band) rect(-19, -92, 38, 8, 4, o.band);
    if (k === 'grab') { oval(0, -58, 25, 24, sk); for (const [x, a, l] of [[-19, 0.34, 36], [-7, 0.1, 45], [6, -0.1, 45], [18, -0.34, 36]]) at(x, -48, () => rect(-6.5, -6, 13, l, 6.5, sk), a); line('M-12,-40 V-28 M0,-38 V-24 M12,-40 V-28', 3, dk); at(24, -62, () => rect(-6, -4, 13, 34, 6.5, sk), -0.9); }
    else { oval(4, -46, 23, 24, sk); rect(-15, -44, 14, 45, 7, sk); for (const x of [2, 12, 21]) circ(x, -28, 8.5, sk); line('M2,-36 q5,-3 9,0 M12,-36 q5,-3 9,0', 3, dk); at(24, -52, () => rect(-6, -4, 13, 30, 6.5, sk), 0.7); rect(-12, -7, 8, 7, 3.5, mix(sk, -0.45)); }
  }
  // The finger in the how-to-play hints: the same hand from below, tip at 0,0.
  const finger = () => at(-8, 0, () => { K.c.rotate(PI); K.stick(() => hand('point', { skin: 1, len: 112, sleeve: null }), 4.5, 3); }, 0, -0.62, 0.62);

  // Hands held up for the stickers, wrist at 0,0: an open palm, one raised finger, and two palms together.
  const cuff = (o, w = 42) => { if (o.sleeve) { rect(-w / 2, 2, w, 44, 8, o.sleeve); rect(-w / 2 - 2, 0, w + 4, 13, 6, mix(o.sleeve, 0.18)); } };
  function palm(sk, o = {}) { const s = SKIN[sk], d = mix(s, 0.18), f = o.flip ? -1 : 1; rect(-13, -14, 26, 34, 6, s); cuff(o); rect(-23, -54, 46, 46, 16, s); [-17, -5.7, 5.7, 17].forEach((x, i) => rect(x - 5.2, -90 + [9, 0, 3, 15][f > 0 ? i : 3 - i], 10.4, 50, 5.2, s)); line('M-11.3,-52 V-68 M0,-52 V-70 M11.3,-52 V-66', 2.6, d); at(-21 * f, -28, () => rect(-6, -32, 12.5, 38, 6.2, s), -0.8 * f); line(`M${-14 * f},-16 q${10 * f},-4 ${12 * f},-18`, 2.8, d); }
  function upward(sk, o = {}) { const s = SKIN[sk], d = mix(s, 0.18); rect(-13, -10, 26, 32, 6, s); cuff(o); rect(-22, -46, 44, 42, 16, s); rect(-19, -94, 14, 62, 7, s); for (const x of [0, 9, 17]) circ(x, -42, 7, s); line('M4.5,-40 V-29 M13,-40 V-29', 2.8, d); at(-8, -22, () => rect(-14, -6, 32, 13, 6.5, s), 0.16); line('M-18,-15 q14,5 26,2', 2.8, d); }
  function namaste(sk, col) { const s = SKIN[sk], d = mix(s, 0.2); for (const x of [-1, 1]) { at(x * 17, 32, () => { rect(-14, -8, 28, 44, 8, col); rect(-16, -10, 32, 12, 6, mix(col, 0.18)); }, x * -0.62); fill(`M0,-62 C${x * 9},-64 ${x * 14},-44 ${x * 18},-22 C${x * 23},4 ${x * 17},22 ${x * 11},32 L0,34Z`, s); } line('M0,-54 V28', 3, d); line('M-10,-34 q3,14 1,26 M10,-34 q-3,14 -1,26', 2.4, d); }

  function phone(x, y, w, h, scr, o = {}) { rect(x - w / 2, y - h / 2, w, h, w * 0.1, o.col || I.ink); rect(x - w / 2 + w * 0.028, y - h / 2 + w * 0.028, w * 0.944, h - w * 0.056, w * 0.078, scr); }

  root.Folk = { head, bust, person, hand, palm, upward, namaste, finger, phone, CAST, who, HAIR };
})(self);
