// The menus: home, playlists, stickers, today's trend, friends, results. Plain HTML over
// the canvas, with small drawings from the same sticker sheet.
(function (root) {
  'use strict';
  const { Core, Stage, Sound, Art: A, Folk: F, Ink: K, Reels: { REELS, LISTS, IDS } } = root, { I, at } = K, { SC } = A, { who } = F;
  const $ = id => document.getElementById(id), all = (s, e = document) => [...e.querySelectorAll(s)];
  const KEY = 'bas-ek-aur-v1', HOW = ['First clear', 'Five clears', 'Hardest'];

  let save = Core.mend(read());
  function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (_) { return null; } }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) { /* private window: play on without saving */ } }
  const today = () => Core.dayKey(new Date());
  const use = (n, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`, starRow = n => [0, 1, 2].map(i => use('star', i < n ? 'got' : '')).join('');
  function paint(cv, w, h, fn) { const g = cv.getContext('2d'); g.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0); g.clearRect(0, 0, w, h); K.on(g); K.still(() => fn(g)); K.wear(null); }
  // One sticker with its words, or the grey shape of one you have not won.
  function sticker(cv, id, k, got) {
    paint(cv, 200, 230, () => {
      if (!got) K.wear('lock'); at(100, 84, () => K.stick(() => SC[id].pic(k), 8, 5), 0, 0.68); const w = REELS[id].st[k], a = K.wide(w, 30, 'M') > 184 ? K.halves(w) : [w];
      at(100, a.length > 1 ? 180 : 188, () => K.stick(() => a.forEach((r, i) => K.txt(r, 0, i * 27, 30, got ? I.ink : '#6d6478', { f: 'M', max: 184 })), 5, 2.5));
    });
  }

  // ---- Moving about -------------------------------------------------------------
  const PANELS = ['lists', 'pack', 'today', 'pass', 'hand', 'end'], DRAW = { lists, pack, today: day, pass };
  let here = 'home';
  function go(name) {
    for (const p of PANELS) $(p).hidden = p !== name; $('home').hidden = name !== 'home'; here = name;
    if (name === 'home') { icons(); Stage.home(); } else if (name !== 'run') { Stage.menu(); tint(name); if (DRAW[name]) DRAW[name](); $(name).scrollTop = 0; const f = $(name).querySelector('button:not([hidden])'); if (f) f.focus({ preventScroll: true }); }
  }
  const tint = (id, col) => { if (col) $(id).style.setProperty('--bg', col); document.body.style.background = getComputedStyle($(id)).backgroundColor; };
  function play(run) { go('run'); Stage.begin(run); }

  // ---- Home -------------------------------------------------------------------------
  function icons() {
    $('start').setAttribute('aria-label', `Start scrolling${save.best ? `. Your best is ${save.best} reels` : ''}`);
    const [l, s, d, p] = all('#nav canvas');
    paint(l, 96, 72, () => { [[30, I.firozi, -0.16], [66, I.aam, 0.16], [48, I.rani, 0]].forEach(([x, col, r]) => at(x, 38, () => { K.stick(() => K.rect(-16, -25, 32, 50, 7, col), 2.5, 2); K.poly([[-5, -8], [9, 0], [-5, 8]], I.pap); }, r)); });
    paint(s, 96, 72, () => at(48, 41, () => K.stick(() => SC.papa.pic(0), 9, 6), -0.08, 0.31));
    paint(d, 96, 72, () => { K.stick(() => { K.rect(24, 14, 48, 50, 9, I.pap); K.rect(24, 14, 48, 18, 7, I.mirchi); }, 2.5, 2); K.rect(24, 24, 48, 8, 0, I.mirchi); for (const x of [37, 59]) K.line(`M${x},8 V20`, 5); K.txt(String(new Date().getDate()), 48, 58, 25, I.ink); if (save.day.last === today()) at(74, 60, () => K.stick(() => K.heart(0, 0, 0.36), 2.5, 1.5)); });
    paint(p, 96, 72, () => { at(30, 42, () => K.stick(() => F.head(who('sim', { eyes: 'happy', mouth: 'grin' })), 8, 5), -0.1, 0.36); at(66, 43, () => K.stick(() => F.head(who('noor', { eyes: 'happy', mouth: 'grin' })), 8, 5), 0.1, 0.38); });
  }

  // ---- Playlists --------------------------------------------------------------------------
  const FRONT = { ghar: ['papa', 0], phone: ['stalk', 0], college: ['proxy', 0], hostel: ['bite', 2], bahar: ['gaddha', 0] };
  function lists() {
    $('allstars').textContent = `${LISTS.reduce((t, b) => t + save.lists[b.id].reduce((x, y) => x + y, 0), 0)} of 45 stars`;
    $('playlists').replaceChildren(...LISTS.map((b, i) => {
      const li = document.createElement('li'); li.className = 'plist'; li.innerHTML = `<canvas width="336" height="384" aria-hidden="true"></canvas><div><h3>${b.name}<small>${b.gloss}</small></h3><div class="tiers"></div></div>`;
      const shut = !Core.open(save, i, 0), [id, k] = FRONT[b.id]; paint(li.firstChild, 112, 128, () => { if (shut) K.wear('lock'); K.rect(0, 0, 112, 128, 0, SC[id].col); K.burst(56, 70, 14, K.mix(SC[id].col, -0.2), 110); at(56, 70, () => K.stick(() => SC[id].pic(k), 7, 5), -0.05, 0.47); });
      li.querySelector('.tiers').append(...Core.TIERS.map((t, j) => {
        const e = document.createElement('button'), can = Core.open(save, i, j), n = save.lists[b.id][j]; e.className = 'tier'; e.disabled = !can;
        e.innerHTML = can ? `${t.name}<span class="stars">${starRow(n)}</span>` : t.name + use('lock', 'lock'); e.setAttribute('aria-label', can ? `${b.name} at ${t.name} speed, ${n} of 3 stars` : `${b.name} at ${t.name} speed, locked`);
        e.onclick = () => play(Core.start('list', { list: i, tier: j })); return e;
      })); return li;
    }));
  }

  // ---- The sticker pack ----------------------------------------------------------------------
  const cells = [];
  function pack() {
    $('have').textContent = `${Core.count(save)} of 60`;
    if (!cells.length) $('sets').append(...LISTS.map(b => {
      const s = document.createElement('section'); s.className = 'set'; s.innerHTML = `<h3>${b.name}<small>${b.gloss}</small></h3><div class="row"></div>`;
      for (const id of b.has) for (let k = 0; k < 3; k++) { const e = document.createElement('button'); e.className = 'stk'; e.innerHTML = '<canvas width="260" height="299" aria-hidden="true"></canvas>'; e.onclick = () => open(id, k); s.lastChild.append(e); cells.push({ e, id, k, got: null }); }
      return s;
    }));
    // Print the stickers a few at a time, so the page opens at once.
    const todo = cells.filter(c => { const got = Core.has(save, c.id, c.k); c.e.setAttribute('aria-label', `${REELS[c.id].st[c.k]}${got ? '' : ', not won yet'}`); return c.got !== got; });
    (function some() { for (const c of todo.splice(0, 6)) { c.got = Core.has(save, c.id, c.k); sticker(c.e.firstChild, c.id, c.k, c.got); } if (todo.length && here === 'pack') requestAnimationFrame(some); })();
  }
  let shown = null;
  function open(id, k) {
    shown = id; const m = REELS[id], a = save.pack[id] || { n: 0 }, got = Core.has(save, id, k); sticker($('stkart'), id, k, got); $('stkname').textContent = m.say;
    $('stknote').textContent = got ? m.pov : k === 0 ? 'Clear this reel once to peel it off.' : k === 1 ? `Clear this reel ${Core.NEED} times. ${a.n} so far.` : 'Clear it at the hardest level: late in a run, in a 2x playlist, or fifth in practice.';
    $('stkeds').replaceChildren(...HOW.map((t, i) => { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', i === k); b.onclick = () => { Sound.play('tap'); open(id, i); all('button', $('stkeds'))[i].focus(); }; return b; }));
    if (!$('stk').open) $('stk').showModal();
  }

  // ---- Today's trend ---------------------------------------------------------------------------
  function hearts(res) { paint($('dayrow'), 400, 160, () => { for (let i = 0; i < 10; i++) { const x = 52 + (i % 5) * 74, y = 42 + Math.floor(i / 5) * 78, c = res[i]; at(x, y, () => { if (!c) { K.circ(0, 0, 27, '#efe9f4'); K.txt(String(i + 1), 0, 9, 25, '#6d6478'); } else if (c === '1') K.stick(() => K.heart(0, 2, 0.9), 0, 0); else { K.rect(-17, -27, 34, 54, 7, I.ink); K.line('M-6,-8 l12,12 M6,-8 l-12,12', 5, I.mirchi); } }); } }); }
  function day(news) {
    const k = today(), d = save.day, done = d.last === k, run = Core.streak(save, k), n = [...d.res].filter(c => c === '1').length;
    $('daydate').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }); $('dayhead').textContent = done ? `${n}/10` : 'Ten reels'; hearts(done ? d.res : '');
    paint($('dayart'), 300, 208, () => { at(76, 150, () => K.stick(() => F.person(who('zoya', { eyes: 'happy', mouth: 'grin', bags: false }), { col: I.neel }), 7, 5), -0.08, 0.92); at(224, 152, () => K.stick(() => F.person(who('dev', { eyes: done ? 'happy' : 'wide', mouth: 'yell' }), { col: I.pudina, wear: 'hoodie' }), 7, 5), 0.08, 0.92); at(150, 134, () => K.stick(() => F.person(who('aru', { eyes: 'heart', mouth: 'grin', bags: false }), { col: I.rani }), 7, 5), 0, 1.02); });
    $('daytext').textContent = done ? `${run > 1 ? `${run} days in a row. ` : ''}A new trend starts at midnight.` : `The same ten for everyone, and only one try.${run ? ` Keep your ${run}-day streak alive.` : ''}`;
    $('dayplay').hidden = done; $('daycopy').hidden = !done; $('daycopy').textContent = 'Copy result'; $('shown').hidden = true; prizes($('daywon'), Array.isArray(news) ? news : []);
  }
  $('dayplay').onclick = () => play(Core.start('daily', { key: today() }));
  async function copy(btn, box, t) { try { await navigator.clipboard.writeText(t); btn.textContent = 'Copied'; } catch (_) { box.hidden = false; box.value = t; box.focus(); box.select(); btn.textContent = 'Copy the text below'; } }
  $('daycopy').onclick = () => copy($('daycopy'), $('shown'), Core.dayText(save.day.last, save.day.res, save.day.streak));

  // ---- Friends --------------------------------------------------------------------------------
  const GANG = ['aru', 'sim', 'noor', 'dev'];
  function pass() { paint($('passart'), 300, 138, () => { GANG.forEach((f, i) => at(48 + i * 68, 64, () => K.stick(() => F.head(who(f, { eyes: 'open', bags: false, mouth: i % 2 ? 'smirk' : 'grin', look: [i < 2 ? 0.8 : -0.8, 0.7], brow: 0.5 })), 7, 5), i % 2 ? 0.07 : -0.07, 0.66)); at(150, 108, () => K.stick(() => { F.phone(0, 0, 96, 52, I.rani); at(-32, 0, () => K.battery(3, 4, { w: 58, h: 28 })); }, 5, 4), 0.05); }); }
  let party = null;
  for (const b of all('[data-players]')) b.onclick = () => { party = Core.start('pass', { players: +b.dataset.players }); hand(party, true); };
  function hand(run, first) {
    go('hand'); const i = run.turn, p = run.players[i]; tint('hand', I[p.ink]); $('handwhy').textContent = first ? 'Give the phone to' : run.tied ? 'Everyone died! 1% more each. Pass to' : 'Pass the phone to'; $('handname').textContent = p.name;
    paint($('handart'), 250, 180, () => { K.burst(125, 90, 14, K.mix(I[p.ink], -0.55), 150); at(125, 86, () => K.stick(() => F.head(who(GANG[i], { eyes: 'wide', bags: false, mouth: 'grin' })), 8, 5), -0.05, 1.15); at(125, 152, () => K.stick(() => at(-46, 0, () => K.battery(p.lives, 3, { w: 86, h: 40 })), 5, 4)); });
    $('seats').replaceChildren(...run.players.map(q => { const li = document.createElement('li'); li.textContent = `${q.name} ${q.lives}%`; li.setAttribute('aria-label', `${q.name}: ${q.lives} percent left`); li.className = q === p ? 'now' : q.lives ? '' : 'gone'; return li; }));
    $('handgo').onclick = () => { go('run'); first ? Stage.begin(run) : Stage.carry(); };
  }

  // ---- The end of a run ------------------------------------------------------------------------
  function prizes(box, news) { box.replaceChildren(...news.slice(-4).map(([id, k]) => { const c = document.createElement('canvas'); c.width = 240; c.height = 276; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `New sticker: ${REELS[id].st[k]}`); sticker(c, id, k, true); return c; })); box.hidden = !news.length; }
  const pad = box => { const e = $('endart'), w = box.clientWidth, h = box.clientHeight; e.width = w * 2; e.height = h * 2; return [e, w, h]; };
  // What a dead screen shows you: yourself.
  function mirror(run) { const [e, w, h] = pad($('glass')), n = $('endbig'), y = n.offsetTop + n.offsetHeight * 0.5; paint(e, w, h, () => { K.wear('glass'); at(w * 0.27, y, () => F.person(who('aru', { eyes: run.score > 14 ? 'dead' : 'half', look: [0.5, 0.5], mouth: 'wobble' }), { col: I.haldi, wear: 'hoodie' }), -0.05, Math.min(w / 260, n.offsetHeight / 118)); K.wear(null); K.poly([[w * 0.62, 0], [w * 0.86, 0], [w * 0.3, h], [w * 0.06, h]], 'rgba(255,255,255,.045)'); K.poly([[w * 0.92, 0], [w, 0], [w * 0.44, h], [w * 0.36, h]], 'rgba(255,255,255,.045)'); }); }
  function party_(col, fn) { const [e, w, h] = pad($('glass')); paint(e, w, h, () => { K.burst(w / 2, h * 0.46, 16, K.mix(col, -0.22), Math.hypot(w, h)); if (fn) fn(w, h); }); }
  function over(run, news) {
    const old = save.best; Core.settle(save, run); keep();
    if (run.kind === 'practice') { const id = run.o.id; go('pack'); open(id, news.length ? news[news.length - 1][1] : [2, 1, 0].find(k => Core.has(save, id, k)) || 0); return; }
    if (run.kind === 'daily') { go('today'); day(news); Sound.play('over'); return; }
    go('end'); const set = (id, text, fn) => { const b = $(id); b.hidden = !text; b.textContent = text || ''; b.onclick = fn || null; b.removeAttribute('aria-label'); }, endless = run.kind === 'endless', lit = run.passed || run.champ, facts = [];
    $('endstars').hidden = !run.passed; $('endbig').hidden = !!lit; $('endshown').hidden = true; prizes($('endwon'), news); $('glass').classList.toggle('lit', !!lit); set('endcopy', '');
    if (endless) {
      const v = Core.verdict(run); $('endhead').textContent = 'Phone off'; $('endbig').textContent = run.score; $('endtext').textContent = `${run.score === 1 ? 'time' : 'times'} you said “bas ek aur”. ${run.record && old ? `New best! It was ${old}.` : run.record ? 'That is your best so far.' : `Your best is ${save.best}.`}`;
      facts.push(['Phone died because', v.died], ['Slept at', v.slept], ['You are', v.type]);
      set('endone', run.relit ? '' : 'Borrow a power bank', () => { if (Core.revive(run)) { go('run'); Stage.carry(); } }); set('endtwo', 'Bas ek aur', () => feed()); set('endcopy', 'Copy result', () => copy($('endcopy'), $('endshown'), Core.runText(run))); set('endhome', 'So ja', () => go('home')); $('endhome').innerHTML = `${use('home')}So ja`; $('endhome').setAttribute('aria-label', 'Go to sleep: home');
    } else if (run.kind === 'list') {
      const { list, tier } = run.o, b = LISTS[list], t = Core.TIERS[tier], up = tier < 2 ? [list, tier + 1] : list < 4 ? [list + 1, 0] : null, can = run.passed && up && Core.open(save, ...up);
      $('endhead').textContent = run.passed ? 'Full vibe!' : 'Phone off'; $('endbig').textContent = `${run.score}/8`; $('endstars').innerHTML = starRow(run.stars); $('endstars').setAttribute('role', 'img'); $('endstars').setAttribute('aria-label', `${run.stars} of 3 stars`); $('endtext').textContent = (run.passed ? `${b.name} at ${t.name}: ${run.score} of 8 reels.` : `${b.name} at ${t.name}. The battery died after ${run.n} reels.`) + (run.opened && tier === 0 && list < 4 ? ` ${LISTS[list + 1].name} is open now.` : '');
      set('endone', can ? `Next: ${up[0] === list ? '' : LISTS[up[0]].name + ' '}${Core.TIERS[up[1]].name}` : '', () => play(Core.start('list', { list: up[0], tier: up[1] }))); set('endtwo', 'Bas ek aur', () => play(Core.start('list', { list, tier }))); set('endhome', 'All playlists', () => go('lists'));
    } else {
      const w = run.champ, i = run.players.indexOf(w); tint('end', I[w.ink]); $('endhead').textContent = `${w.name} wins!`; $('endtext').textContent = `Last phone alive, after ${run.round} rounds.`;
      set('endone', '', null); set('endtwo', 'Bas ek aur', () => { party = Core.start('pass', { players: run.players.length }); hand(party, true); }); set('endhome', 'Home', () => go('home')); $('glass').style.setProperty('--lit', I[w.ink]); $('endfacts').replaceChildren(); champ = i;
    }
    if (run.kind !== 'pass') tint('end', lit ? I.firozi : I.haldi); if (run.kind === 'list') $('glass').style.setProperty('--lit', SC[LISTS[run.o.list].has[0]].col);
    $('endfacts').replaceChildren(...facts.map(([a, b]) => { const d = document.createElement('div'); d.innerHTML = '<dt></dt><dd></dd>'; d.firstChild.textContent = a; d.lastChild.textContent = b; return d; })); $('glass').style.minHeight = run.champ ? '20rem' : run.kind === 'list' ? '13rem' : '';
    // A long number is made smaller until it fits beside your face.
    const big = $('endbig'); big.style.fontSize = ''; if (!lit) for (let z = parseFloat(getComputedStyle(big).fontSize); big.scrollWidth > big.clientWidth && z > 24; z *= 0.94) big.style.fontSize = z + 'px';
    if (lit) party_(run.champ ? I[run.champ.ink] : SC[LISTS[run.o.list].has[0]].col, run.champ ? (w, h) => at(w / 2, h * 0.68, () => K.stick(() => F.person(who(GANG[champ], { eyes: 'happy', mouth: 'grin', bags: false }), { col: I.ink, wear: 'tee' }), 7, 5), 0, 0.9) : null); else mirror(run);
    Sound.play(lit || run.record && old ? 'prize' : 'over');
  }
  let champ = 0;
  const feed = from => { go('run'); Stage.begin(Core.start('endless', { first: save.runs === 0 && !Object.keys(save.pack).length }), from); };

  // ---- Wiring --------------------------------------------------------------------------------------
  function sound(v) { save.sound = v; Sound.enable(v); for (const b of all('[data-sound]')) b.setAttribute('aria-pressed', v); }
  for (const b of all('[data-sound]')) b.onclick = () => { sound(!save.sound); keep(); Sound.boot(); Sound.play('tap'); };
  for (const b of all('[data-go]')) b.onclick = () => { Sound.boot(); Sound.play('tap'); go(b.dataset.go); };
  for (const b of all('[data-close]')) b.onclick = () => b.closest('dialog').close();
  $('stkplay').onclick = () => { $('stk').close(); play(Core.start('practice', { id: shown })); };
  $('pause').onclick = Stage.pause; $('waitgo').onclick = () => $('wait').close();
  let quit = false; $('waitquit').onclick = () => { quit = true; $('wait').close(); };
  $('wait').addEventListener('close', () => { if (!quit) return Stage.resume(); quit = false; const k = Stage.run && Stage.run.run.kind; go(k === 'list' ? 'lists' : k === 'practice' ? 'pack' : 'home'); });
  $('stk').addEventListener('click', e => { if (e.target === $('stk')) $('stk').close(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Stage.pause(); });
  addEventListener('keydown', e => { if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return; if (here === 'run') Stage.pause(); else if (here !== 'home') go('home'); });

  Object.assign(Stage.hooks, { over, keep, save, hand: run => hand(run, false), pause: () => { if (!$('wait').open) $('wait').showModal(); } });
  Stage.swipeable($('start'), feed);
  // kept: what an older copy of this page handed over when it was replaced by a newer one.
  function start(kept) {
    if (kept && kept.save && !read()) { save = Core.mend(kept.save); Stage.hooks.save = save; }
    sound(save.sound); go('home'); Stage.start();
  }
  // Lettering is drawn on the canvas, so the fonts have to be in before the first picture.
  const fonts = Promise.all(['40px Modak', '800 40px "Anek Latin"', '600 40px "Anek Latin"'].map(f => document.fonts.load(f)).concat(document.fonts.load('40px Modak', 'बस'), document.fonts.load('700 40px "Anek Devanagari"', 'बस'))).catch(() => {});
  const boot = kept => fonts.then(() => start(kept)), hot = root.claude && root.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ save })); if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
  root.Screens = { go, play, open, get save() { return save; }, get here() { return here; } };
})(self);
