// Phone: the OTP, the one angle that charges, the wrong group, the photo from 2017.
(function (root) {
  'use strict';
  const K = root.Ink, F = root.Folk, A = root.Art, { I, SKIN, mix, fill, line, oval, circ, rect, poly, ring, at, within, stick, spr, txt, wide } = K, { SC, cl, lerp, ease, pop, bump, shake, wall, sun, dots, cut, says } = A, { head, bust, who, hand } = F, PI = Math.PI, sin = Math.sin, cos = Math.cos;

  // ---- OTP --------------------------------------------------------------------------------
  SC.otp = {
    col: I.jamun,
    back(s, v) { wall(v, I.jamun); for (let i = 0; i < 9; i++) txt(String((i * 7 + 3) % 10), v.l + 30 + ((i * 137) % (v.r - v.l)), v.t + 60 + ((i * 211) % (v.b - v.t)), 90, mix(I.jamun, 0.13), { f: 'M' }); },
    draw(s, t) {
      const lost = s.end === 'lose', won = s.end === 'win', q = s.end ? (lost ? ease(s.eb * 3) : 0) : 1 - cl((s.b - s.show) * 3.5), [jx] = shake(t, lost ? 5 * (1 - cl(s.eb)) : 0);
      at(180, 98 - (1 - q) * 190 * (1 - 0), () => { if (q < 0.01) return; cut('sms', [-176, -58, 176, 58], () => { rect(-162, -46, 324, 92, 24, I.pap); if (K.cutting) return; rect(-148, -30, 58, 58, 16, I.pudina); K.speech(-119, -3, 36, 26, -128, 18, I.pap); for (const x of [-129, -119, -109]) circ(x, -3, 3, I.pudina); txt('Your OTP is', -76, -14, 17, I.grey, { a: 'left' }); }); txt(s.code.split('').join(' '), -76, 28, 45, I.ink, { a: 'left' }); }, 0.0);
      for (let i = 0; i < 4; i++) {
        const d = s.typed[i], bad = lost && i === s.typed.length - 1, x = 180 + (i - 1.5) * 68 + jx;
        at(x, 212 - (won ? Math.abs(sin(s.eb * 5 + i)) * 10 : 0), () => { cut('cell' + (bad ? 2 : won ? 3 : d ? 1 : 0), [-40, -44, 40, 44], () => rect(-27, -31, 54, 62, 14, bad ? I.mirchi : won ? I.pudina : d ? I.haldi : mix(I.jamun, -0.25))); if (d) txt(d, 0, 16, 44, bad || won ? I.pap : I.ink); else if (i === s.typed.length && t % 0.8 < 0.5) rect(-2, -16, 4, 32, 2, I.pap); });
      }
      for (const k of s.keys) { const hit = s.hit === k && s.b - s.hb < 0.35; at(k.x, k.y + (hit ? 4 : 0), () => { cut('key' + (hit ? 1 : 0), [-54, -40, 54, 42], () => rect(-43, -29, 86, 58, 18, hit ? I.haldi : '#efe8ff'), hit ? 1 : 4); txt(k.d, 0, 13, 37, I.ink); }); }
      if (lost) at(180, 98, () => stick(() => txt('Expired', 0, 14, 60, I.mirchi, { f: 'M' }), 6, 4), -0.07, pop(s.eb * 1.4 - 0.5) + 0.01);
    },
    pic(k) { if (k === 0) { F.phone(0, 0, 116, 176, I.pudina); K.speech(0, -26, 92, 62, -30, 30, I.pap); txt('4 8 2 7', 0, -16, 26, I.ink); txt('OTP', 0, -36, 18, I.grey); at(0, 58, () => head(who('aru', { eyes: 'wide' })), 0, 0.5); } else if (k === 1) { circ(0, 0, 78, I.mirchi); circ(0, 0, 60, I.pap); at(0, 4, () => head(who('zoya', { eyes: 'dead', mouth: 'wobble', brow: -1 })), 0, 0.82); } else { at(0, -4, () => head(who('dadi', { eyes: 'sly', look: [1, 0], mouth: 'o' })), 0, 1.12); at(12, 104, () => F.upward(1, {}), 0, 0.84); } },
  };

  // ---- Charger ---------------------------------------------------------------------------------
  const plug = () => { rect(-13, -26, 26, 30, 4, I.steel); rect(-22, 0, 44, 50, 12, I.pap); rect(-22, 34, 44, 8, 0, '#dfe5ec'); };
  SC.charger = {
    col: '#1f1a4a',
    back(s, v) { wall(v, '#221a52'); for (let i = 0; i < 26; i++) circ(v.l + ((i * 97) % (v.r - v.l)), v.t + ((i * 61) % Math.max(60, v.b - v.t)), 2 + i % 3, '#3a2f7c'); rect(v.l - 2, 500, v.r - v.l + 4, v.b, 0, '#8d5a3a'); rect(v.l - 2, 494, v.r - v.l + 4, 10, 0, '#b0764d'); },
    draw(s, t, v) {
      const on = s.q === 1 && !s.end, won = s.end === 'win', lost = s.end === 'lose', near = s.q > 0.02 && !s.end, live = on || won || (near && !A.calm() && sin(t * 15) > 1 - s.q * 1.6), a = s.a * PI / 180, hold = won ? 1 : lost ? 0 : s.got;
      if (live) within(() => K.c.rect(v.l, v.t, v.r - v.l, 494 - v.t), () => sun(v, 180, 182, 14, won ? '#3a2f86' : '#322a72', t * 0.3));
      at(66, 330 - bump(s) * 2, () => cut('hb' + (won ? 2 : lost ? 3 : near ? 1 : 0), [-90, -100, 90, 176], () => { bust({ col: I.firozi, wear: 'hoodie' }); head(who('aru', { eyes: won ? 'happy' : lost ? 'dead' : 'wide', look: [1, -0.6], mouth: won ? 'grin' : lost ? 'wobble' : near ? 'grit' : 'o', brow: -1, sweat: won ? 0 : 0.5, bags: true })); }), -0.05, 0.9);
      at(180, 314, () => cut('plug', [-34, -34, 34, 60], plug), -a * 0.16);
      at(180, 0, () => {
        cut('cell' + (live ? 1 : lost ? 2 : 0), [-90, 40, 90, 326], () => { F.phone(0, 182, 150, 260, live ? I.pudina : lost ? '#0f0b1f' : '#35284f'); if (K.cutting || lost) return; rect(-46, 122, 92, 44, 10, I.pap); rect(47, 135, 8, 18, 3, I.pap); rect(-40, 128, 80, 32, 6, live ? mix(I.pudina, 0.25) : '#35284f'); });
        if (!lost) { rect(-40, 128, Math.max(7, 80 * hold), 32, 6, live ? I.haldi : I.mirchi); txt(won ? '2%' : '1%', 0, 230, 62, I.pap, { f: 'M' }); if (live) K.bolt(0, 144, 0.62 + 0.08 * sin(t * 20), I.pap); }
      });
      // the cable leaves the socket at the angle your finger gives it
      const ex = 180 + sin(a) * 210, ey = 356 + cos(a) * 170, mx = 180 + sin(a) * 90, my = 366 + cos(a) * 66, cable = `M180,352 C180,${380} ${mx},${my} ${ex},${ey} S${ex + (180 - ex) * 0.2},640 ${ex + (180 - ex) * 0.4},720`;
      line(cable, 21, I.pap); line(cable, 11, '#cfd6e2'); at(180 + sin(a) * 66, 374 + cos(a) * 46, () => cut('tape', [-26, -18, 26, 18], () => rect(-17, -9, 34, 18, 3, I.neel)), -a + PI / 2);
      if (near || won) for (let i = 0; i < 5; i++) { const q = (t * 3 + i / 5) % 1, g = -PI / 2 + (i - 2) * 0.75; at(180 + cos(g) * (34 + q * 50), 322 + sin(g) * (16 + q * 30), () => stick(() => fill(K.BOLT, I.haldi), 8, 0), g + 1.2, (1 - q) * 0.42 * Math.max(0.35, s.q) + 0.01); }
      if (on) at(180, 40, () => stick(() => txt('Hold it...', 0, 0, 36, I.haldi, { f: 'M' }), 4.5, 3), 0.02 * sin(t * 30)); at(ex * 0.72 + 50, ey * 0.72 + 98, () => cut('gr', [-60, -170, 60, 30], () => hand('grab', { skin: 1, len: 160, sleeve: I.firozi })), PI - a * 0.5, 0.86);
    },
    pic(k) { if (k === 0) { at(0, 6, () => head(who('aru', { eyes: 'wide', mouth: 'wobble', brow: -1, sweat: 0.3 })), 0, 1.1); at(-44, -84, () => K.battery(1, 5, { w: 78, h: 38 })); } else if (k === 1) { at(-22, 4, () => head(who('dev', { eyes: 'wide', look: [1, 0], mouth: 'grit' })), 0, 1.05); at(66, 74, () => F.palm(3, { sleeve: I.pudina }), 0.1); } else { at(0, -10, () => { rect(-34, -56, 68, 66, 14, I.pap); rect(-20, -82, 10, 28, 3, I.steel); rect(10, -82, 10, 28, 3, I.steel); circ(-12, -30, 5, I.ink); circ(12, -30, 5, I.ink); line('M-9,-12 Q0,-20 9,-12', 4.5); }); line('M0,4 C0,60 -60,30 -58,72 S30,92 66,58', 11, I.pap); } },
  };

  // ---- The family group ---------------------------------------------------------------------------
  const TALK = { bua: ['Bua ji', 'Beta shaadi kab?', I.rani], chachu: ['Chachu', 'Good evening all', I.neel], mausi: ['Mausi', 'Khana khaya?', I.aam], typing: ['Chachu', 'Ye kya hai?', I.neel], who: ['Bua ji', 'Kisne bheja??', I.rani], lol: ['Chhotu', 'hahahahaha', I.pudina], bua2: ['Bua ji', 'Papa ko dikhao', I.rani], tau: ['Tau ji', '3 voice notes', I.jamun], mausi2: ['Mausi', 'Beta theek ho?', I.aam], chachu2: ['Chachu', 'Main hoon kya?', I.neel] };
  const MINE = { ok: 'Ok ji', haha: 'Haha', gn: 'Good night', ji: 'Ji bilkul' };
  function meme() { rect(-78, -46, 156, 92, 12, I.haldi); if (K.cutting) return; within(() => K.c.roundRect(-78, -46, 156, 92, 12), () => { K.burst(0, 0, 12, '#ffd966', 120); fill('M-52,46 C-60,8 -20,-4 8,6 C30,-6 62,2 70,-22 C80,6 62,46 40,50Z', I.mirchi); fill('M44,8 C70,-8 66,-30 78,-36 L80,46 L40,46Z', '#8d3a1f'); line('M-14,46 V60 M10,46 V60', 5, I.aam); at(-34, -4, () => { fill('M-24,-40 C-22,-62 -8,-58 -6,-46 C0,-64 14,-60 14,-44 C24,-54 32,-44 24,-34Z', I.mirchi); head(who('papa', { eyes: 'open', look: [1, 0] })); }, 0, 0.56); txt('CHACHU', 34, -26, 21, I.pap, { line: I.ink, lw: 5 }); txt('at 6 AM', 34, 40, 17, I.pap, { line: I.ink, lw: 5 }); }); }
  function bubble(m, held) {
    if (m.me) { const text = MINE[m.kind], w = text ? wide(text, 21) + 44 : 178; at(346 - w / 2, m.y + m.h / 2, () => { cut('me' + m.kind + (held ? 1 : 0), [-w / 2 - 12, -m.h / 2 - 12, w / 2 + 16, m.h / 2 + 12], () => { rect(-w / 2, -m.h / 2, w, m.h, 16, held ? '#ffb3b3' : '#c9f3a4'); poly([[w / 2 - 14, m.h / 2 - 20], [w / 2 + 9, m.h / 2], [w / 2 - 22, m.h / 2]], held ? '#ffb3b3' : '#c9f3a4'); if (text) txt(text, 0, 7, 21, I.ink); else if (m.kind === 'meme') meme(); else { rect(-78, -46, 156, 92, 12, I.sky); if (!K.cutting) within(() => K.c.roundRect(-78, -46, 156, 92, 12), () => { rect(-80, 26, 160, 30, 0, I.pudina); at(4, 38, () => A.dog({ tongue: true })); }); } }); }, held ? sin(performance.now() / 22) * 0.02 : 0, held ? 0.96 : 1); return; }
    const [n, text, col] = TALK[m.kind], w = Math.max(wide(text, 20), wide(n, 15)) + 34, h = m.h; at(14 + w / 2, m.y + h / 2, () => cut('ot' + m.kind, [-w / 2 - 14, -h / 2 - 12, w / 2 + 12, h / 2 + 12], () => { rect(-w / 2, -h / 2, w, h, 14, I.pap); poly([[-w / 2 + 14, h / 2 - 18], [-w / 2 - 8, h / 2], [-w / 2 + 22, h / 2]], I.pap); if (K.cutting) return; txt(n, -w / 2 + 14, -h / 2 + 19, 15, col, { a: 'left' }); txt(text, -w / 2 + 14, -h / 2 + 41, 20, I.ink, { a: 'left' }); }));
  }
  SC.group = {
    col: I.pista,
    back(s, v) { wall(v, '#8ed1b3'); const c2 = '#7fc4a5'; for (let i = 0, y = v.t; y < v.b + 40; y += 58, i++) for (let j = 0, x = v.l + (i % 2) * 34; x < v.r + 40; x += 68, j++) { const k = (i * 3 + j) % 4; at(x, y, () => { if (k === 0) fill(K.HEART, c2); else if (k === 1) K.speech(0, -4, 40, 28, -12, 20, c2); else if (k === 2) fill(K.STAR, c2); else { ring(0, 0, 16, 5, c2); } }, 0.2 * (k - 1), 0.6); } },
    draw(s, t, v) {
      for (const m of s.list) { if (m === s.gone && s.end) { const q = cl(s.eb * 2.5); if (q < 1) at(260, m.y + m.h / 2, () => { at(-260, -m.y - m.h / 2, () => bubble(m, 1)); }, q * 0.4, 1 - q); else says(238, m.y + m.h / 2, 'This message was deleted', 344, m.y + m.h / 2 + 10, { size: 17, col: I.grey }); continue; } if (m.y < 660) bubble(m, s.on === m && !s.end); }
      if (s.on && !s.end) { const x = s.fx_, y = s.fy - 66, q = s.got; at(cl(x, 60, 320), cl(y, 150, 520), () => { cut('bin', [-44, -44, 44, 44], () => circ(0, 0, 33, I.ink)); ring(0, 0, 25, 8, I.mirchi, -PI / 2, -PI / 2 + q * 2 * PI + 0.01); rect(-8, -7, 16, 17, 3, I.pap); rect(-11, -12, 22, 4, 2, I.pap); }); }
      const top = Math.min(v.t, 0); rect(v.l - 4, top - 4, v.r - v.l + 8, 88 - top, 0, '#0c7f6d'); at(44, 50, () => { circ(0, 0, 25, I.haldi); within(() => K.c.arc(0, 0, 25, 0, 7), () => { at(-9, 6, () => head(who('dadi')), 0, 0.3); at(11, 8, () => head(who('papa')), 0, 0.3); }); }); txt('Khandaan', 82, 47, 26, I.pap, { a: 'left' });
      txt(s.end === 'lose' ? 'Chachu is typing...' : s.end ? '47 members' : s.b > 1.5 && s.b % 3 < 1.6 ? 'Bua ji is typing...' : '47 members', 82, 68, 17, '#c8f0e4', { a: 'left' });
      if (s.end === 'lose') { const p = s.list.find(m => m.kind === 'meme'); at(180, 300, () => { cut('seen', [-150, -80, 150, 80], () => txt('Seen by 47', 0, 20, 58, I.mirchi, { f: 'M' })); }, -0.07, pop(s.eb * 1.5) + 0.01); if (p) at(92, 470, () => cut('chr', [-90, -100, 90, 176], () => F.person(who('papa', { eyes: 'wide', brow: 1, tash: '#4a4256' }), { col: I.neel, wear: 'shirt' })), 0, pop(s.eb * 1.6) * 0.9 + 0.01); }
    },
    pic(k) { if (k === 0) { at(0, 0, () => head(who('zoya', { eyes: 'wide', mouth: 'yell', brow: -1 })), 0, 1.15); for (const x of [-1, 1]) at(x * 62, 34, () => { rect(-13, -36, 26, 66, 13, SKIN[0]); }, x * -0.5); } else if (k === 1) { rect(-46, -48, 92, 118, 14, I.steel); rect(-60, -68, 120, 22, 9, mix(I.steel, 0.2)); rect(-20, -84, 40, 20, 8, mix(I.steel, 0.2)); circ(-18, 0, 7, I.ink); circ(18, 0, 7, I.ink); fill('M-20,20 H20 C20,46 -20,46 -20,20Z', I.ink); } else { for (const [x, y, w] of [[-52, -36, 'dadi'], [52, -36, 'tau'], [0, -48, 'mummy'], [-34, 34, 'papa'], [36, 34, 'chhotu']]) at(x, y, () => head(who(w, { eyes: 'wide', look: [0, 0.6], mouth: who(w).mouth === 'none' ? 'none' : 'o' })), 0, 0.68); } },
  };

  // ---- 2017 ----------------------------------------------------------------------------------------
  const fly = t => { oval(0, 0, 9, 13, I.ink); circ(0, -13, 7, I.ink); for (const x of [-1, 1]) { circ(x * 4, -16, 3, I.mirchi); at(x * 5, -4, () => oval(x * 9, 4, 13, 7, '#dff3ffcc', x * 0.5), x * (0.2 + 0.5 * Math.abs(sin(t * 70)))); } };
  const heartKey = liked => K.heart(0, 2, 1.05, liked ? I.mirchi : '#ff8fb0');
  SC.stalk = {
    col: I.sky,
    back(s, v) {
      wall(v, '#f4f0ff'); at(48, 62, () => { stick(() => circ(0, 0, 26, I.jamun), 4, 2); within(() => K.c.arc(0, 0, 26, 0, 7), () => at(0, 6, () => head(who('tenzin')), 0, 0.42)); }); txt('School topper', 86, 60, 23, I.ink, { a: 'left' }); txt('14 August 2017', 86, 82, 17, I.grey, { a: 'left' });
      rect(v.l - 4, 104, v.r - v.l + 8, 300, 0, I.sky); within(() => K.c.rect(v.l - 4, 104, v.r - v.l + 8, 300), () => { sun(v, 180, 270, 12, '#8ad7fb'); rect(v.l - 4, 350, v.r - v.l + 8, 60, 0, I.pudina); at(180, 262, () => stick(() => { bust({ col: I.pap, wear: 'tie', skin: 0, tie: I.neel }); head(who('tenzin', { mouth: 'none', eyes: 'happy', blush: true })); fill('M-18,32 H18 C18,52 -18,52 -18,32Z', I.ink); rect(-15, 32, 30, 8, 2, '#fff'); line('M-15,36 H15', 2.4, '#8b93a5'); }, 5, 3), 0, 1.12); at(292, 322, () => stick(() => { fill('M-24,-40 H24 C24,-4 12,4 6,8 V22 H18 V34 H-18 V22 H-6 V8 C-12,4 -24,-4 -24,-40Z', I.haldi); line('M-24,-32 C-42,-32 -38,-8 -18,-8 M24,-32 C42,-32 38,-8 18,-8', 6, I.haldi); }, 5, 3), 0.1); });
      txt('Liked by nobody since 2017', 20, 508, 18, I.grey, { a: 'left' });
    },
    draw(s, t, v) {
      const lost = s.end === 'lose', won = s.end === 'win', p = 1 + 0.12 * bump(s); at(48, 440, () => cut('hk' + (lost ? 1 : 0), [-46, -44, 46, 44], () => heartKey(lost)), 0, lost ? 1 + pop(s.eb * 3) * 0.3 : p * (s.bait === 'heart' && !s.end ? 1.12 : 1));
      if (!s.end && s.bait === 'heart') { at(48, 440, () => { ring(0, 0, 40 + (t * 40) % 26, 4 * (1 - (t * 40 % 26) / 26) + 0.5, I.rani); }); says(170, 438, 'Just tap it', 90, 440, { size: 22, bg: I.rani, col: I.pap, z: pop(s.b * 1.5 - 1) }); }
      if (!s.end && s.bait === 'fly') at(180 + 60 * sin(s.b * 1.1) + 30 * sin(s.b * 2.7), 240 + 50 * cos(s.b * 1.4), () => stick(() => fly(t), 5, 3), 0.5 * sin(s.b * 2), 1.5);
      if (!s.end && s.bait === 'gift') at(180, 200 + 3 * sin(t * 5), () => cut('gift', [-150, -70, 150, 80], () => { rect(-132, -52, 264, 112, 20, I.haldi); txt('You won a phone!', 0, -14, 25, I.ink); rect(-86, 4, 172, 42, 21, I.mirchi); txt('Tap to claim', 0, 32, 22, I.pap); }), 0, pop(s.b * 1.3 - 0.6) + 0.01);
      // the thumb of someone trying very hard
      const [tx, ty] = shake(t, s.end ? 0 : 2 + cl(s.b / s.beats) * 2.5, 44), far = won ? ease(s.eb * 2) * 160 : 0, d = lost ? 1 : 0; at(276 + tx + far * 0.4, 452 + ty + far, () => cut('th', [-60, -20, 130, 260], () => { fill('M-24,6 C-26,-22 24,-24 26,4 C28,40 40,60 56,96 L120,250 H-30 C-16,170 -20,80 -24,6Z', SKIN[1]); rect(-13, -8, 26, 25, 11, mix(SKIN[1], -0.5)); line('M-10,60 q14,7 30,0', 3.5, mix(SKIN[1], 0.2)); }), -0.42, 1); if (!s.end) for (let i = 0; i < 2; i++) { const q = (t * 0.9 + i / 2) % 1; at(312 + i * 24, 430 - 16 * q + q * q * 70, () => stick(() => fill('M0,-12 c-8,12 -7,18 0,18 c7,0 8,-6 0,-18Z', I.sky), 3, 0), 0.3, 1 - q * 0.4); }
      if (lost) { at(s.x, Math.min(s.y, 380), () => cut('big', [-70, -70, 70, 70], () => fill(K.HEART, I.mirchi)), -0.1, pop(s.eb * 2.4) * 1.9 + 0.01); at(180, 30, () => cut('note', [-170, -44, 170, 44], () => { rect(-154, -30, 308, 60, 18, I.ink); K.heart(-126, 0, 0.42, I.rani); txt('You liked a photo from 2017', 14, 7, 20, I.pap); }), 0, pop(s.eb * 1.7 - 0.7) + 0.01); }
      if (won) says(196, 440, 'Phew.', 250, 470, { size: 30, z: pop(s.eb * 3) });
    },
    pic(k) { if (k === 0) { at(0, 4, () => head(who('aru', { eyes: 'wide', mouth: 'grit', brow: -1, sweat: 0.4 })), 0, 1.15); at(62, -56, () => fill(K.HEART, I.mirchi), 0.2, 0.9); } else if (k === 1) { at(0, 0, () => { fill('M-70,-52 H70 V8 H-70Z', I.pudina); head(who('noor', { hc: I.jamun, eyes: 'sly', look: [1, 0], mouth: 'smirk' })); }, 0, 1.05); fill('M-88,40 C-60,16 -40,44 -20,26 C0,8 26,44 46,24 C64,8 80,30 90,40 V92 H-88Z', I.pudina); } else { circ(0, 0, 82, I.neel); circ(0, 0, 64, I.pap); txt('2017', 0, 18, 52, I.ink, { f: 'M' }); line('M-50,-52 L-82,-76 M-82,-76 l4,24 M-82,-76 l24,0', 10, I.mirchi); } },
  };
})(self);
