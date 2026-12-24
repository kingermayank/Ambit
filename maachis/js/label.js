// Puts a picture inside its printed label: frame, title block, footer, paper grain.
(function (root) {
  'use strict';
  const K = root.Ink, { I, on, flat, ln, txt, box, circ } = K, { ART } = root.Art, L = root.Labels.LABELS;

  // Paper fibres and places where the ink did not take. Made once, laid over everything.
  let grain = null;
  function speckle() {
    if (grain) return grain;
    grain = document.createElement('canvas'); grain.width = 720; grain.height = 1080; const g = grain.getContext('2d');
    let n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(255,250,235,${0.1 + r() * 0.35})`; g.fillRect(r() * 720, r() * 1080, 1 + r() * 2.2, 1 + r() * 2.2); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(20,10,0,${0.05 + r() * 0.16})`; g.fillRect(r() * 720, r() * 1080, 1 + r() * 2, 1 + r() * 2); }
    g.lineWidth = 1; for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(255,250,235,${0.1 + r() * 0.2})`; const x = r() * 720, y = r() * 1080; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 26 - 13, y + r() * 26 - 13); g.stroke(); }
    return grain;
  }

  // The parts that do not move: paper, picture background, title block, footer.
  //   title/sub: the words in the block   f: S or K lettering for the title
  function back(ctx, id, s, o) {
    const m = L[id], c = ctx; on(c);
    flat(0, 0, 360, 540, I.pap);
    c.save(); c.beginPath(); c.rect(7, 7, 346, 526); c.clip();
    c.save(); c.beginPath(); c.rect(7, 76, 346, 434); c.clip(); ART[id].back(s); c.restore(); on(c);
    const bar = I[m.bar], dark = m.bar === 'yel' || m.bar === 'org', ink = dark ? I.blk : I.pap;
    flat(7, 7, 346, 70, bar); flat(7, 509, 346, 24, bar); c.restore();
    ln('M7,77 H353 M7,509 H353', 3.4); ln(() => c.rect(7, 7, 346, 526), 3.4);
    // Words with tails sit a little higher, and the line below is cut out of whatever hangs into it.
    const tail = /[gjpqy]/.test(o.title), y = o.sub ? (tail ? 41 : 45) : 58, z = o.sub ? (tail ? 36 : 40) : 48;
    txt(o.title, 180, y, z, o.f === 'K' ? ink : dark ? I.red : I.yel, { f: o.f, max: 318, line: o.f === 'K' ? null : I.blk, lw: 8, sh: o.f === 'K' ? null : [2.5, 2.5, I.blk] });
    if (o.sub) txt(o.sub, 180, 68, 18.5, ink, { f: 'K', max: 326, line: bar, lw: 5 });
    txt('SAFETY MATCHES', 18, 527, 14.5, ink, { f: 'K', a: 'left' }); txt(m.dev, 342, 527, 16, ink, { f: 'K', a: 'right' });
  }
  // The parts that do, clipped to the picture window. The grain goes on last: see dust().
  function front(ctx, id, s, t) { on(ctx); ctx.save(); ctx.beginPath(); ctx.rect(8.7, 78.7, 342.6, 428.6); ctx.clip(); ART[id].draw(s, t); ctx.restore(); on(ctx); }
  function dust(ctx) { ctx.drawImage(speckle(), 0, 0, 360, 540); }

  // A good moment from each game, for the album.
  function pose(id) {
    const G = root.Games, s = G.make(id, G.rng(11), id === 'patang' || id === 'kolam' || id === 'diya' ? 2 : 1, 0.476), to = b => { while (s.b < b && !s.end) G.tick(s, 0.02); }, d = (x, y, k = 'down') => G.touch(s, k, x, y);
    const done = () => { s.end = 'win'; s.eb = 2; };
    ({
      seeti: () => to(s.t[0] + 0.22), macchar: () => to(1.5), batti: () => { s.x = s.tx = s.cx + 16; s.y = s.ty = s.cy - 6; s.R = 92; }, antenna: () => { s.a = s.goal + s.tol + 5; to(0.5); }, cricket: () => to(s.go + s.fly * 0.62),
      chappal: () => { to(0.7); d(80, 430); to(1.7); }, horn: () => { to(1); s.n = s._p = 2; s._p /= s.need; s.hit = s.b - 0.03; }, golgappa: () => { to(1.7); s.x = s.tx = s.list[0].x - 26; s._h = s.list.find(g => g.b > s.b).x; }, chai: () => { d(180, 300); to(2.6); s._k = 1; }, jalebi: () => { s.a0 = -1.6; s.turn = s.need * 0.66; },
      chhutta: () => { const k = s.coins.find(k => k.v < s.price); k.in = true; k.b = -9; s.sum = k.v; }, rumaal: () => to(2), patang: () => to(1), kolam: done, diya: () => { s.lamps.forEach(k => (k.lit = 0.01)); done(); s.b = 3; }, dhol: () => { s.n = 3; to(0.4); },
      aam: () => { d(180, 400); d(180 - (s.mx - 180) * 0.24, 474, 'move'); }, statue: () => to(4), dabba: () => { s.put = [3]; s.x = 214; }, scooter: () => { s.n = 1; s.k = 0.6; s.hit = -0.3; },
    })[id]();
    return s;
  }
  // The album page. ed picks the inks; the knock-off gets its own name.
  function still(ctx, id, ed) {
    const m = L[id]; K.edition(ed); root.Art.mute = true;
    try { const s = pose(id); back(ctx, id, s, { title: ed === 'nakli' ? m.fake : m.brand }); front(ctx, id, s, 1.7); dust(ctx); } finally { K.edition('asli'); root.Art.mute = false; }
  }
  // Just the picture, no frame: a window w×h looking at the label from x,y at a given scale.
  function peek(ctx, id, x, y, k) { root.Art.mute = true; try { const s = pose(id); ctx.save(); ctx.scale(k, k); ctx.translate(-x, -y); on(ctx); ART[id].back(s); on(ctx); ART[id].draw(s, 1.7); ctx.restore(); } finally { root.Art.mute = false; } }

  root.Label = { back, front, dust, still, peek, pose };
})(self);
