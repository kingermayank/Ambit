// Everything about a run except the drawing: which label comes next, how fast,
// how many matches are left, what gets unlocked, and what is remembered.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined', G = node ? require('./games.js') : root.Games, L = node ? require('./labels.js') : root.Labels;
  const { IDS, BOXES } = L;

  const LIVES = 4, STEP = 5, TOP = 2.2;
  const STARTERS = ['horn', 'patang', 'chai', 'chappal', 'golgappa'];
  const TIERS = [
    { name: 'Dheere', gloss: 'Slow', lv: 1, from: 1, to: 1.15 },
    { name: 'Tez', gloss: 'Fast', lv: 2, from: 1.25, to: 1.4 },
    { name: 'Toofan', gloss: 'Storm', lv: 3, from: 1.5, to: 1.7 },
  ];
  const PLAYERS = [{ name: 'Laal', gloss: 'Red', ink: 'red' }, { name: 'Peela', gloss: 'Yellow', ink: 'yel' }, { name: 'Neela', gloss: 'Blue', ink: 'blu' }, { name: 'Gulabi', gloss: 'Pink', ink: 'pink' }];

  const speedAt = n => Math.min(TOP, 1 + 0.09 * Math.floor(n / STEP));
  const levelAt = n => (n < 7 ? 1 : n < 18 ? 2 : 3);

  // ---- What is remembered ---------------------------------------------------
  const fresh = () => ({ v: 1, best: 0, runs: 0, sound: true, album: {}, boxes: {}, day: { last: '', res: '', streak: 0, top: 0 } });
  // Accepts anything, including a damaged or older save, and returns a whole one.
  function mend(raw) {
    const s = fresh(), o = raw && typeof raw === 'object' ? raw : {}, num = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
    s.best = num(o.best); s.runs = num(o.runs); s.sound = o.sound !== false;
    for (const id of IDS) { const a = o.album && o.album[id]; if (a) s.album[id] = { n: num(a.n), hard: !!a.hard, met: num(a.met) }; }
    for (const b of BOXES) { const a = o.boxes && o.boxes[b.id]; s.boxes[b.id] = [0, 1, 2].map(i => Math.min(3, num(a && a[i]))); }
    const d = o.day || {}; s.day = { last: typeof d.last === 'string' ? d.last : '', res: typeof d.res === 'string' ? d.res.replace(/[^01]/g, '') : '', streak: num(d.streak), top: num(d.top) };
    return s;
  }

  // ---- The album --------------------------------------------------------------
  // The real label comes with the first clear, the knock-off with the fifth, and the
  // misprint with a clear at the hardest level. Nothing is left to luck.
  const NEED = 5, EDITIONS = ['asli', 'nakli', 'misprint'];
  function has(save, id, ed) { const a = save.album[id]; return !!a && (ed === 'asli' ? a.n >= 1 : ed === 'nakli' ? a.n >= NEED : a.hard); }
  const count = save => IDS.reduce((t, id) => t + EDITIONS.filter(e => has(save, id, e)).length, 0);
  // Records one round. Returns the editions it has just unlocked.
  function record(save, id, lv, won) {
    const a = save.album[id] || (save.album[id] = { n: 0, hard: false, met: 0 }), had = EDITIONS.filter(e => has(save, id, e));
    a.met++; if (won) { a.n++; if (lv >= 3) a.hard = true; }
    return EDITIONS.filter(e => has(save, id, e) && !had.includes(e));
  }

  // ---- Boxes ------------------------------------------------------------------
  const stars = misses => (misses === 0 ? 3 : misses <= 2 ? 2 : misses === 3 ? 1 : 0);
  function open(save, b, tier) {
    const at = (i, t) => (save.boxes[BOXES[i].id] || [0, 0, 0])[t] > 0;
    return tier > 0 ? at(b, tier - 1) : b === 0 || at(b - 1, 0);
  }

  // ---- Days ---------------------------------------------------------------------
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const before = key => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)); };
  const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
  function daily(key) {
    const r = G.rng(hash('maachis' + key)), ids = G.shuffle(r, IDS).slice(0, 10);
    return ids.map((id, i) => ({ id, lv: i < 3 ? 1 : i < 7 ? 2 : 3, speed: 1 + i * 0.065, seed: Math.floor(r() * 2 ** 31) }));
  }
  function finishDay(save, key, res) {
    const d = save.day; if (d.last === key) return d;
    d.streak = d.last === before(key) ? d.streak + 1 : 1; d.top = Math.max(d.top, d.streak); d.last = key; d.res = res; return d;
  }
  // The streak still stands today if the last box was yesterday's.
  const streak = (save, key) => (save.day.last === key || save.day.last === before(key) ? save.day.streak : 0);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function shareText(key, res, run) {
    const [, m, d] = key.split('-').map(Number), hit = [...res].filter(c => c === '1').length;
    return `Maachis, ${d} ${MON[m - 1]}: ${hit}/${res.length}\n${[...res].map(c => (c === '1' ? '🔥' : '💨')).join('')}${run > 1 ? `\n${run} days in a row` : ''}`;
  }

  // ---- Runs -----------------------------------------------------------------------
  // Deals labels from a shuffled pack, and never the same one twice within four.
  function dealer(r, ids, first = []) {
    let pack = first.slice(), last = []; const gap = Math.min(4, ids.length - 1);
    return () => {
      if (!pack.length) pack = G.shuffle(r, ids);
      let i = pack.findIndex(id => !last.includes(id)); if (i < 0) { pack = G.shuffle(r, ids); i = pack.findIndex(id => !last.includes(id)); }
      const id = pack.splice(i, 1)[0]; last.push(id); if (last.length > gap) last.shift(); return id;
    };
  }

  // kind: endless, box, daily, pass, or practice
  function start(kind, o = {}) {
    const r = G.rng(o.seed === undefined ? Math.floor(Math.random() * 2 ** 31) : o.seed);
    const run = { kind, r, n: 0, score: 0, lives: LIVES, max: LIVES, row: 0, res: '', relit: false, over: false, won: [], o };
    if (kind === 'endless') run.deal = dealer(r, IDS, o.first ? STARTERS : []);
    if (kind === 'box') {
      const b = BOXES[o.box], t = TIERS[o.tier], deal = dealer(r, b.has);
      run.list = Array.from({ length: 8 }, (_, i) => ({ id: deal(), lv: t.lv, speed: t.from + (t.to - t.from) * i / 7 }));
    }
    if (kind === 'daily') { run.list = daily(o.key); run.lives = run.max = 0; }
    if (kind === 'practice') { run.list = [1, 1, 2, 2, 3].map((lv, i) => ({ id: o.id, lv, speed: 1 + i * 0.12 })); run.lives = run.max = 0; }
    if (kind === 'pass') {
      run.deal = dealer(r, IDS); run.max = 3; run.round = 0; run.turn = 0;
      run.players = PLAYERS.slice(0, o.players).map(p => Object.assign({ lives: 3, out: -1 }, p));
    }
    return run;
  }
  // What to play now. seed fixes the round itself, so a paused label comes back the same.
  function next(run) {
    let c;
    if (run.list) c = Object.assign({}, run.list[run.n]);
    else if (run.kind === 'pass') c = { id: run.deal(), lv: run.round < 3 ? 1 : run.round < 6 ? 2 : 3, speed: Math.min(TOP, 1 + run.round * 0.08) };
    else c = { id: run.deal(), lv: levelAt(run.n), speed: speedAt(run.n) };
    if (c.seed === undefined) c.seed = Math.floor(run.r() * 2 ** 31);
    return (run.now = c);
  }
  // Books the result of the label just played, and says what follows.
  function book(run, won) {
    const ev = { won, bonus: false, faster: false, last: false };
    run.n++; run.res += won ? '1' : '0'; if (won) { run.score++; run.row++; } else run.row = 0;
    if (run.kind === 'endless') {
      if (!won) run.lives--; else if (run.row % 10 === 0 && run.lives < run.max) { run.lives++; ev.bonus = true; }
      run.over = run.lives <= 0; ev.faster = !run.over && speedAt(run.n) > speedAt(run.n - 1);
    } else if (run.kind === 'box') { if (!won) run.lives--; run.over = run.lives <= 0 || run.n >= run.list.length; run.passed = run.lives > 0 && run.n >= run.list.length; run.stars = run.passed ? stars(run.max - run.lives) : 0; }
    else if (run.kind === 'daily' || run.kind === 'practice') run.over = run.n >= run.list.length;
    else if (run.kind === 'pass') pass(run, won, ev);
    ev.last = run.over; return ev;
  }
  function pass(run, won, ev) {
    const p = run.players[run.turn]; if (!won && --p.lives === 0) p.out = run.round;
    let i = run.turn; do i++; while (i < run.players.length && run.players[i].lives <= 0);
    if (i < run.players.length) { run.turn = i; return; }
    // Everyone has had a go. If the last ones standing all went out together, they each get a match back.
    let left = run.players.filter(p => p.lives > 0);
    if (!left.length) { left = run.players.filter(p => p.out === run.round); left.forEach(p => { p.lives = 1; p.out = -1; }); ev.tie = true; }
    run.round++; run.turn = run.players.findIndex(p => p.lives > 0); ev.faster = run.round === 3 || run.round === 6;
    if (left.length === 1) { run.over = true; run.champ = left[0]; ev.tie = false; }
  }
  // One second chance per endless run. In a shop version this is where a rewarded ad would go.
  function relight(run) { if (run.kind !== 'endless' || run.relit || !run.over) return false; run.relit = true; run.over = false; run.lives = 1; run.row = 0; return true; }
  // Writes a finished run into the save.
  function settle(save, run) {
    if (run.kind === 'endless') { run.record = run.score > save.best; save.best = Math.max(save.best, run.score); if (!run.counted) { save.runs++; run.counted = true; } }
    if (run.kind === 'box') { const a = save.boxes[BOXES[run.o.box].id], was = a[run.o.tier]; a[run.o.tier] = Math.max(was, run.stars); run.opened = !was && run.stars > 0; }
    if (run.kind === 'daily') finishDay(save, run.o.key, run.res);
    return save;
  }

  const api = { LIVES, STEP, TIERS, PLAYERS, EDITIONS, NEED, STARTERS, speedAt, levelAt, fresh, mend, has, count, record, stars, open, dayKey, before, daily, finishDay, streak, shareText, dealer, start, next, book, relight, settle };
  if (node) module.exports = api; else root.Core = api;
})(typeof self !== 'undefined' ? self : this);
