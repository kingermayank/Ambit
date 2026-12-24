// The menus: home, boxes, album, today's box, pass and play, results. Plain HTML
// over the canvas, with small drawings from the same printing press.
(function (root) {
  'use strict';
  const { Core, Stage, Label, Sound, Games: G, Art: A, Ink: K, Labels: { LABELS, BOXES, IDS } } = root, { I, on, at } = K;
  const $ = id => document.getElementById(id), all = (s, e = document) => [...e.querySelectorAll(s)];
  const KEY = 'maachis-v1', NAMES = { asli: 'Real', nakli: 'Knock-off', misprint: 'Misprint' };

  let save = Core.mend(read());
  function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (_) { return null; } }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) { /* private window: play on without saving */ } }
  const today = () => Core.dayKey(new Date());
  const use = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const starRow = n => [0, 1, 2].map(i => `<svg class="${i < n ? 'got' : ''}" aria-hidden="true"><use href="#i-star"/></svg>`).join('');
  function paint(cv, w, h, fn) { const g = cv.getContext('2d'); g.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0); g.clearRect(0, 0, w, h); on(g); fn(g); on(g); }
  function print(cv, id, ed) { paint(cv, 360, 540, g => Label.still(g, id, ed)); }

  // ---- Moving about -------------------------------------------------------------
  const PANELS = ['boxes', 'album', 'today', 'pass', 'hand', 'end'];
  let here = 'home', from = null;
  function go(name) {
    for (const p of PANELS) $(p).hidden = p !== name; $('home').hidden = name !== 'home'; from = here; here = name;
    if (name === 'home') { icons(); Stage.home(); } else if (name !== 'run') { Stage.menu(); document.body.style.background = getComputedStyle($(name)).backgroundColor; const draw = { boxes, album, today: day, pass }[name]; if (draw) draw(); $(name).scrollTop = 0; const f = $(name).querySelector('button'); if (f) f.focus({ preventScroll: true }); }
  }
  function play(run) { go('run'); Stage.begin(run); }

  // ---- Home -------------------------------------------------------------------------
  function icons() {
    $('strike').setAttribute('aria-label', `Strike the match and play${save.best ? `. Your best is ${save.best}` : ''}`);
    const [b, a, d, p] = all('#nav canvas');
    paint(b, 90, 66, () => { at(45, 36, () => { K.box(-8, -20, 46, 34, 2, '#d8b98a'); for (let i = 0; i < 4; i++) K.match(32, -14 + i * 8, 30, Math.PI, 1, 5); K.box(-38, -24, 52, 42, 3, I.red); K.flat(-36.5, 10, 49, 6.5, '#4a2417'); K.star(-12, -7, 15, 7, 10, I.yel, { lw: 2.4 }); }); });
    paint(a, 90, 66, g => { for (const [x, id, r] of [[24, 'diya', -0.2], [66, 'chai', 0.18], [45, 'horn', 0]]) { g.save(); g.translate(x, 33); g.rotate(r); g.scale(0.112, 0.112); g.translate(-180, -270); Label.still(g, id, 'asli'); g.restore(); } });
    paint(d, 90, 66, () => { K.box(20, 5, 50, 56, 3, I.pap); K.box(20, 5, 50, 17, 3, I.red); for (const x of [34, 56]) K.ln(`M${x},1 V10`, 4); K.txt(String(new Date().getDate()), 45, 54, 33, I.blk, { f: 'K' }); if (save.day.last === today()) at(68, 52, () => { K.circ(0, 0, 11, I.yel, { lw: 2.6 }); K.ln('M-5,0 L-1,5 L6,-5', 3.6); }); });
    paint(p, 90, 66, () => { at(26, 36, () => K.head({ hair: 'boy', mouth: 'grin', look: [1, 0] }), -0.08, 0.5); at(64, 36, () => K.head({ hair: 'girl', mouth: 'grin', look: [-1, 0] }), 0.08, 0.5); });
  }

  // ---- Boxes --------------------------------------------------------------------------
  const VIEW = { ghar: ['seeti', 38, 176, 0.42], gali: ['horn', 96, 268, 0.5], bazaar: ['chai', 92, 84, 0.42], mela: ['patang', 176, 130, 0.5], chhutti: ['scooter', 60, 170, 0.42] };
  function boxes() {
    const total = BOXES.reduce((t, b) => t + save.boxes[b.id].reduce((x, y) => x + y, 0), 0); $('allstars').textContent = `${total} of 45 stars`;
    $('boxlist').replaceChildren(...BOXES.map((b, i) => {
      const li = document.createElement('li'); li.className = 'mbox';
      li.innerHTML = `<canvas width="336" height="384" aria-hidden="true"></canvas><div><h3>${b.name}<small>${b.gloss}</small></h3><div class="tiers"></div></div>`;
      const shut = !Core.open(save, i, 0); paint(li.querySelector('canvas'), 112, 128, g => { const [id, x, y, k] = VIEW[b.id]; if (shut) K.edition('proof'); Label.peek(g, id, x, y, k); K.edition('asli'); });
      li.querySelector('.tiers').append(...Core.TIERS.map((t, j) => {
        const e = document.createElement('button'), can = Core.open(save, i, j), n = save.boxes[b.id][j]; e.className = 'tier'; e.disabled = !can;
        e.innerHTML = can ? `${t.name}<span class="stars">${starRow(n)}</span>` : `${t.name}<svg class="lock" aria-hidden="true"><use href="#i-lock"/></svg>`;
        e.setAttribute('aria-label', can ? `${b.name}, ${t.name} (${t.gloss.toLowerCase()}), ${n} of 3 stars` : `${b.name}, ${t.name}, locked`);
        e.onclick = () => play(Core.start('box', { box: i, tier: j })); return e;
      }));
      return li;
    }));
  }

  // ---- Album ----------------------------------------------------------------------------
  const cells = {};
  const finest = id => Core.EDITIONS.filter(e => Core.has(save, id, e)).pop() || 'proof';
  function album() {
    $('have').textContent = `${Core.count(save)} of 60`;
    if (!$('sets').firstChild) $('sets').append(...BOXES.map(b => {
      const s = document.createElement('section'); s.className = 'set'; s.innerHTML = `<h3>${b.name}, ${b.gloss.toLowerCase()}</h3><div class="row"></div>`;
      s.lastChild.append(...b.has.map(id => { const e = document.createElement('button'); e.className = 'lab'; e.innerHTML = '<canvas width="240" height="360" aria-hidden="true"></canvas><span class="pips" aria-hidden="true"><i></i><i></i><i></i></span>'; e.onclick = () => open(id); cells[id] = { e, ed: null }; return e; })); return s;
    }));
    // Print the labels a few at a time, so the page opens at once.
    const todo = IDS.filter(id => { const c = cells[id], n = Core.EDITIONS.map(e => Core.has(save, id, e)); all('i', c.e).forEach((p, i) => (p.className = n[i] ? 'p' + i : '')); c.e.setAttribute('aria-label', `${LABELS[id].brand}, ${n.filter(Boolean).length} of 3 labels`); return c.ed !== finest(id); });
    (function some() { for (const id of todo.splice(0, 4)) { const c = cells[id]; c.ed = finest(id); print(c.e.firstChild, id, c.ed); } if (todo.length && here === 'album') requestAnimationFrame(some); })();
  }
  let shown = null;
  function open(id, ed) {
    shown = id; const m = LABELS[id], a = save.album[id] || { n: 0 }; ed = ed || finest(id); if (ed === 'proof') ed = 'asli';
    const got = Core.has(save, id, ed); print($('labart'), id, got ? ed : 'proof'); $('labname').textContent = ed === 'nakli' && got ? m.fake : m.brand;
    $('labnote').textContent = got ? (ed === 'nakli' ? `The knock-off of ${m.brand}. Always check the spelling before you buy.` : ed === 'misprint' ? 'The colours slipped on the press. Collectors pay extra for these.' : m.note)
      : ed === 'asli' ? 'Clear this label once to ink it in.' : ed === 'nakli' ? `Clear it ${Core.NEED} times and a knock-off turns up. ${a.n} so far.` : 'Clear it at the hardest level: late in a run, in a Toofan box, or fifth in practice.';
    $('labeds').replaceChildren(...Core.EDITIONS.map(e => { const b = document.createElement('button'); b.textContent = NAMES[e]; b.setAttribute('aria-pressed', e === ed); b.onclick = () => { Sound.play('tap'); open(id, e); all('button', $('labeds'))[Core.EDITIONS.indexOf(e)].focus(); }; return b; }));
    if (!$('lab').open) $('lab').showModal();
  }

  // ---- Today's box ---------------------------------------------------------------------------
  function flames(cv, res) { paint(cv, 400, 100, () => { for (let i = 0; i < 10; i++) { const x = 25 + i * 39, c = res[i]; if (c === '0') { K.ln(`M${x},94 C${x - 4},72 ${x + 7},60 ${x + 1},38`, 7); K.puff(x + 4, 24, 0.34, '#d9d0bd', { lw: 6 }); } else { K.match(x, 42, 52, Math.PI / 2, 1, 9); if (c === '1') K.flame(x, 46, 0.62, i); } } }); }
  function day(news) {
    const k = today(), d = save.day, done = d.last === k, run = Core.streak(save, k), n = [...d.res].filter(c => c === '1').length;
    $('daydate').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }); $('dayhead').textContent = done ? `${n}/10` : 'Ten labels'; flames($('dayrow'), done ? d.res : '');
    $('daytext').textContent = done ? `${run > 1 ? `${run} days in a row. ` : ''}A new box opens at midnight.` : `The same ten for everyone, and only one try.${run ? ` Keep your ${run}-day streak alight.` : ''}`;
    $('dayplay').hidden = done; $('daycopy').hidden = !done; $('daycopy').textContent = 'Copy result'; $('shown').hidden = true; prizes($('daywon'), Array.isArray(news) ? news : []);
  }
  $('dayplay').onclick = () => play(Core.start('daily', { key: today() }));
  $('daycopy').onclick = async () => {
    const t = Core.shareText(save.day.last, save.day.res, save.day.streak);
    try { await navigator.clipboard.writeText(t); $('daycopy').textContent = 'Copied'; } catch (_) { const a = $('shown'); a.hidden = false; a.value = t; a.focus(); a.select(); $('daycopy').textContent = 'Copy the text below'; }
  };

  // ---- Pass and play --------------------------------------------------------------------------
  // Four friends, each holding a match in their own colour.
  function pass() {
    paint($('passart'), 300, 120, () => { [0, 3, 1, 4].forEach((f, i) => { const x = 42 + i * 72, ink = Core.PLAYERS[i].ink; K.star(x, 58, 44, 36, 14, I[ink], { lw: 3 }); at(x - 7, 58, () => K.head(A.FOLK[f]), i % 2 ? 0.06 : -0.06, 0.5); at(x + 24, 100, () => { K.match(0, -46, 46, Math.PI / 2, 1, 7); K.flame(0, -45, 0.4, i * 1.7); }, 0.12); }); });
  }
  let party = null;
  for (const b of all('[data-players]')) b.onclick = () => { party = Core.start('pass', { players: +b.dataset.players }); hand(party, true); };
  function hand(run, first) {
    go('hand'); const p = run.players[run.turn], ink = p.ink; $('hand').style.setProperty('--bg', I[ink]); document.body.style.background = I[ink]; $('handwhy').textContent = first ? 'Give the phone to' : run.tied ? 'All out! One more match each. Pass to' : 'Pass the phone to'; $('handname').textContent = `${p.name}`;
    paint($('handart'), 300, 180, () => { K.dots(() => K.c.rect(0, 0, 300, 180), K.tint(ink, 0.35), 9, 2.4); for (let i = 0; i < 3; i++) { const x = 90 + i * 60; if (i < p.lives) { K.match(x, 62, 96, Math.PI / 2, 1, 14); K.flame(x, 62, 0.95, i * 2); } else K.ln(`M${x},150 C${x - 8},120 ${x + 12},100 ${x + 2},70`, 11); } K.box(52, 118, 196, 54, 5, I[ink]); K.txt(p.gloss, 150, 156, 30, I.pap, { line: I.blk, lw: 7 }); });
    $('seats').replaceChildren(...run.players.map(q => { const li = document.createElement('li'); li.textContent = `${q.name} ${q.lives}`; li.setAttribute('aria-label', `${q.name}: ${q.lives} matches left`); li.className = q === p ? 'now' : q.lives ? '' : 'gone'; return li; }));
    $('handgo').onclick = () => { go('run'); first ? Stage.begin(run) : Stage.carry(); };
  }

  // ---- The end of a run ------------------------------------------------------------------------
  function prizes(at_, news) { at_.replaceChildren(...news.slice(-5).map(([id, ed]) => { const c = document.createElement('canvas'); c.width = 173; c.height = 260; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `New in your album: ${LABELS[id].brand}, ${NAMES[ed].toLowerCase()}`); print(c, id, ed); return c; })); at_.hidden = !news.length; }
  function over(run, news) {
    const old = save.best; Core.settle(save, run); keep();
    if (run.kind === 'practice') { const id = run.o.id; go('album'); open(id, news.length ? news[news.length - 1][1] : undefined); return; }
    if (run.kind === 'daily') { go('today'); day(news); Sound.play('over'); return; }
    go('end'); const set = (id, text, fn, ink) => { const b = $(id); b.hidden = !text; b.textContent = text || ''; b.onclick = fn || null; if (ink) b.style.setProperty('--ink', ink); };
    $('endstars').hidden = run.kind !== 'box'; $('endbig').hidden = run.kind !== 'endless'; prizes($('endwon'), news); $('end').style.setProperty('--bg', I.red);
    const found = news.length ? ` ${news.length === 1 ? 'One new label' : `${news.length} new labels`} for your album.` : '';
    if (run.kind === 'endless') {
      $('endhead').textContent = 'Khatam!'; $('endbig').textContent = run.score; $('endtext').textContent = (run.record && old ? `New best! It was ${old}.` : run.record ? 'Your first best score.' : `labels cleared. Your best is ${save.best}.`) + found;
      set('endone', run.relit ? '' : 'Relight one match', () => { if (Core.relight(run)) { go('run'); Stage.carry(); } }); set('endtwo', 'Strike again', () => endless(), run.relit ? I.yel : I.org); set('endhome', 'Home', () => go('home'));
    } else if (run.kind === 'box') {
      const { box, tier } = run.o, b = BOXES[box], t = Core.TIERS[tier], up = tier < 2 ? [box, tier + 1] : box < 4 ? [box + 1, 0] : null, can = run.passed && up && Core.open(save, ...up);
      $('endhead').textContent = run.passed ? 'Shabash!' : 'Khatam!'; $('endstars').innerHTML = starRow(run.stars); $('endstars').setAttribute('aria-label', `${run.stars} of 3 stars`); $('endtext').textContent = (run.passed ? `${b.name}, ${t.name}: ${run.score} of 8.` : `${b.name}, ${t.name}: out of matches after ${run.n}.`) + (run.opened && tier === 0 && box < 4 ? ` The ${BOXES[box + 1].name} box is open.` : '') + found;
      set('endone', can ? `Next: ${up[0] === box ? '' : BOXES[up[0]].name + ', '}${Core.TIERS[up[1]].name}` : '', () => play(Core.start('box', { box: up[0], tier: up[1] }))); set('endtwo', 'Play it again', () => play(Core.start('box', { box, tier })), can ? I.org : I.yel); set('endhome', 'All boxes', () => go('boxes'));
    } else {
      const w = run.champ; $('end').style.setProperty('--bg', I[w.ink]); document.body.style.background = I[w.ink]; $('endhead').textContent = `${w.name} wins!`; $('endtext').textContent = `Last match standing, after ${run.round} rounds.${found}`;
      set('endone', 'Play again', () => { party = Core.start('pass', { players: run.players.length }); hand(party, true); }); set('endtwo', ''); set('endhome', 'Home', () => go('home'));
    }
    Sound.play(run.passed || run.champ || run.record && old ? 'prize' : 'over');
  }
  const endless = () => play(Core.start('endless', { first: save.runs === 0 && !Object.keys(save.album).length }));

  // ---- Wiring --------------------------------------------------------------------------------------
  function sound(v) { save.sound = v; Sound.enable(v); for (const b of all('[data-sound]')) b.setAttribute('aria-pressed', v); }
  for (const b of all('[data-sound]')) b.onclick = () => { sound(!save.sound); keep(); Sound.boot(); Sound.play('tap'); };
  for (const b of all('[data-go]')) b.onclick = () => { Sound.boot(); Sound.play('tap'); go(b.dataset.go); };
  for (const b of all('[data-close]')) b.onclick = () => b.closest('dialog').close();
  $('labplay').onclick = () => { $('lab').close(); play(Core.start('practice', { id: shown })); };
  $('pause').onclick = Stage.pause; $('waitgo').onclick = () => $('wait').close();
  let quit = false; $('waitquit').onclick = () => { quit = true; $('wait').close(); };
  $('wait').addEventListener('close', () => { if (!quit) return Stage.resume(); quit = false; const k = Stage.run && Stage.run.run.kind; go(k === 'box' ? 'boxes' : k === 'practice' ? 'album' : 'home'); });
  for (const d of all('dialog')) d.addEventListener('click', e => { if (e.target === d && d.id === 'lab') d.close(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Stage.pause(); });
  addEventListener('keydown', e => { if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return; if (here === 'run') Stage.pause(); else if (here !== 'home') go(from === 'run' || here === 'hand' ? 'home' : 'home'); });

  Object.assign(Stage.hooks, { over, keep, save, hand: run => hand(run, false), pause: () => { if (!$('wait').open) $('wait').showModal(); } });
  Stage.strikeable($('strike'), endless);
  // kept: what an older copy of this page handed over when it was replaced by a newer one.
  function start(kept) {
    if (kept && kept.save && !read()) { save = Core.mend(kept.save); Stage.hooks.save = save; }
    sound(save.sound); go('home'); Stage.start();
  }
  // Lettering is drawn on the canvas, so the fonts have to be in before the first picture.
  const fonts = Promise.all([document.fonts.load('40px Shrikhand'), document.fonts.load('700 40px Khand'), document.fonts.load('700 40px Khand', 'माचिस₹')]).catch(() => {});
  const boot = kept => fonts.then(() => start(kept)), hot = root.claude && root.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ save })); if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
  root.Screens = { go, play, open, get save() { return save; }, get here() { return here; } };
})(self);
