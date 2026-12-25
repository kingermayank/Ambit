// Everything about a run except the drawing: which reel comes next, how fast,
// how much battery is left, what gets unlocked, and what is remembered.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined', G = node ? require('./games.js') : root.Games, L = node ? require('./reels.js') : root.Reels;
  const { IDS, LISTS, REELS } = L;

  const LIVES = 4, STEP = 5, TOP = 2.2;
  const STARTERS = ['bite', 'papa', 'gaddha', 'snooze', 'flags'];
  const TIERS = [{ name: '1x', gloss: 'Chill', lv: 1, from: 1, to: 1.15 }, { name: '1.5x', gloss: 'Tez', lv: 2, from: 1.3, to: 1.5 }, { name: '2x', gloss: 'Toofan', lv: 3, from: 1.7, to: 2 }];
  const PLAYERS = [{ name: 'Rani', gloss: 'pink', ink: 'rani' }, { name: 'Haldi', gloss: 'yellow', ink: 'haldi' }, { name: 'Firozi', gloss: 'teal', ink: 'firozi' }, { name: 'Neel', gloss: 'blue', ink: 'neel' }];

  const speedAt = n => Math.min(TOP, Math.round((1 + 0.1 * Math.floor(n / STEP)) * 10) / 10);
  const levelAt = n => (n < 7 ? 1 : n < 18 ? 2 : 3);
  // Every reel promises at least the time a person needs. From here on the promise shrinks, so that every run ends.
  const RUSH = 25, rushAt = n => (n < RUSH ? 1 : Math.max(0.3, Math.round((0.965 - 0.035 * Math.floor((n - RUSH) / STEP)) * 1000) / 1000));
  // It is 2:07 in the morning, and every reel takes three more minutes of your sleep.
  function clockAt(n) { const m = 127 + n * 3, h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; }

  // ---- What is remembered ---------------------------------------------------
  const fresh = () => ({ v: 1, best: 0, runs: 0, sound: true, pack: {}, lists: {}, day: { last: '', res: '', streak: 0, top: 0 } });
  // Accepts anything, including a damaged or older save, and returns a whole one.
  function mend(raw) {
    const s = fresh(), o = raw && typeof raw === 'object' ? raw : {}, num = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
    s.best = num(o.best); s.runs = num(o.runs); s.sound = o.sound !== false;
    for (const id of IDS) { const a = o.pack && o.pack[id]; if (a) s.pack[id] = { n: num(a.n), hard: !!a.hard, met: num(a.met) }; }
    for (const b of LISTS) { const a = o.lists && o.lists[b.id]; s.lists[b.id] = [0, 1, 2].map(i => Math.min(3, num(a && a[i]))); }
    const d = o.day || {}; s.day = { last: typeof d.last === 'string' ? d.last : '', res: typeof d.res === 'string' ? d.res.replace(/[^01]/g, '') : '', streak: num(d.streak), top: num(d.top) };
    return s;
  }

  // ---- The sticker pack -----------------------------------------------------------
  // Three stickers a reel: for the first clear, the fifth, and one at the hardest level. Nothing is left to luck.
  const NEED = 5;
  function has(save, id, k) { const a = save.pack[id]; return !!a && (k === 0 ? a.n >= 1 : k === 1 ? a.n >= NEED : a.hard); }
  const count = save => IDS.reduce((t, id) => t + [0, 1, 2].filter(k => has(save, id, k)).length, 0);
  // Records one reel. Returns the stickers it has just unlocked.
  function record(save, id, lv, won) {
    const a = save.pack[id] || (save.pack[id] = { n: 0, hard: false, met: 0 }), had = [0, 1, 2].filter(k => has(save, id, k));
    a.met++; if (won) { a.n++; if (lv >= 3) a.hard = true; }
    return [0, 1, 2].filter(k => has(save, id, k) && !had.includes(k));
  }

  // ---- Playlists ------------------------------------------------------------------
  const stars = misses => (misses === 0 ? 3 : misses <= 2 ? 2 : misses === 3 ? 1 : 0);
  function open(save, b, tier) {
    const at = (i, t) => (save.lists[LISTS[i].id] || [0, 0, 0])[t] > 0;
    return tier > 0 ? at(b, tier - 1) : b === 0 || at(b - 1, 0);
  }

  // ---- Days ---------------------------------------------------------------------------
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const before = key => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)); };
  const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
  function daily(key) {
    const r = G.rng(hash('basekaur' + key)), ids = G.shuffle(r, IDS).slice(0, 10);
    return ids.map((id, i) => ({ id, lv: i < 3 ? 1 : i < 7 ? 2 : 3, speed: 1 + i * 0.07, seed: Math.floor(r() * 2 ** 31) }));
  }
  function finishDay(save, key, res) {
    const d = save.day; if (d.last === key) return d;
    d.streak = d.last === before(key) ? d.streak + 1 : 1; d.top = Math.max(d.top, d.streak); d.last = key; d.res = res; return d;
  }
  // The streak still stands today if the last trend was yesterday's.
  const streak = (save, key) => (save.day.last === key || save.day.last === before(key) ? save.day.streak : 0);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dayText(key, res, run) {
    const [, m, d] = key.split('-').map(Number), hit = [...res].filter(c => c === '1').length;
    return `Bas Ek Aur, ${d} ${MON[m - 1]}: ${hit}/${res.length}\n${[...res].map(c => (c === '1' ? '💖' : '💀')).join('')}${run > 1 ? `\n${run} days in a row` : ''}`;
  }
  // What a finished run says about you: the kind of person you are, and what got you.
  function verdict(run) {
    const top = LISTS.map(b => [run.wins[b.id] || 0, b.type]).sort((a, b) => b[0] - a[0])[0];
    return { times: run.score, slept: clockAt(run.n), died: run.last ? REELS[run.last].died : 'you fell asleep', type: top[0] ? top[1] : 'Sleeping beauty' };
  }
  function runText(run) { const v = verdict(run); return `I said "bas ek aur" ${v.times} ${v.times === 1 ? 'time' : 'times'}.\nSlept at ${v.slept}. Phone died because ${v.died}.\nType: ${v.type}`; }

  // ---- Runs -------------------------------------------------------------------------------
  // Deals reels from a shuffled pack, and never the same one twice within four.
  function dealer(r, ids, first = []) {
    let pack = first.slice(), last = []; const gap = Math.min(4, ids.length - 1);
    return () => {
      if (!pack.length) pack = G.shuffle(r, ids);
      let i = pack.findIndex(id => !last.includes(id)); if (i < 0) { pack = G.shuffle(r, ids); i = pack.findIndex(id => !last.includes(id)); }
      const id = pack.splice(i, 1)[0]; last.push(id); if (last.length > gap) last.shift(); return id;
    };
  }

  // kind: endless, list, daily, pass, or practice
  function start(kind, o = {}) {
    const r = G.rng(o.seed === undefined ? Math.floor(Math.random() * 2 ** 31) : o.seed);
    const run = { kind, r, n: 0, score: 0, lives: LIVES, max: LIVES, row: 0, res: '', relit: false, over: false, wins: {}, last: null, o };
    if (kind === 'endless') run.deal = dealer(r, IDS, o.first ? STARTERS : []);
    if (kind === 'list') {
      const b = LISTS[o.list], t = TIERS[o.tier], deal = dealer(r, b.has);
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
  // What to play now. seed fixes the round itself, so a paused reel comes back the same.
  function next(run) {
    let c;
    if (run.list) c = Object.assign({}, run.list[run.n]);
    else if (run.kind === 'pass') c = { id: run.deal(), lv: run.round < 3 ? 1 : run.round < 6 ? 2 : 3, speed: Math.min(TOP, 1 + run.round * 0.12), rush: Math.max(0.3, 1 - 0.05 * Math.max(0, run.round - 4)) };
    else c = { id: run.deal(), lv: levelAt(run.n), speed: speedAt(run.n), rush: rushAt(run.n) };
    if (c.seed === undefined) c.seed = Math.floor(run.r() * 2 ** 31);
    return (run.now = c);
  }
  // Books the result of the reel just played, and says what follows.
  function book(run, won) {
    const ev = { won, bonus: false, faster: false, last: false }, id = run.now.id;
    run.n++; run.res += won ? '1' : '0'; if (won) { run.score++; run.row++; const b = LISTS.find(b => b.has.includes(id)).id; run.wins[b] = (run.wins[b] || 0) + 1; } else { run.row = 0; run.last = id; }
    if (run.kind === 'endless') {
      if (!won) run.lives--; else if (run.row % 10 === 0 && run.lives < run.max) { run.lives++; ev.bonus = true; }
      run.over = run.lives <= 0; ev.faster = !run.over && run.n % STEP === 0;
    } else if (run.kind === 'list') { if (!won) run.lives--; run.over = run.lives <= 0 || run.n >= run.list.length; run.passed = run.lives > 0 && run.n >= run.list.length; run.stars = run.passed ? stars(run.max - run.lives) : 0; }
    else if (run.kind === 'daily' || run.kind === 'practice') run.over = run.n >= run.list.length;
    else if (run.kind === 'pass') pass(run, won, ev);
    ev.last = run.over; return ev;
  }
  function pass(run, won, ev) {
    const p = run.players[run.turn]; if (!won && --p.lives === 0) p.out = run.round;
    let i = run.turn; do i++; while (i < run.players.length && run.players[i].lives <= 0);
    if (i < run.players.length) { run.turn = i; return; }
    // Everyone has had a go. If the last ones standing all went out together, they each get 1% back.
    let left = run.players.filter(p => p.lives > 0);
    if (!left.length) { left = run.players.filter(p => p.out === run.round); left.forEach(p => { p.lives = 1; p.out = -1; }); ev.tie = true; }
    run.round++; run.turn = run.players.findIndex(p => p.lives > 0);
    if (left.length === 1) { run.over = true; run.champ = left[0]; ev.tie = false; }
  }
  // One power bank per endless run. In a shop version this is where a rewarded ad would go.
  function revive(run) { if (run.kind !== 'endless' || run.relit || !run.over) return false; run.relit = true; run.over = false; run.lives = 1; run.row = 0; return true; }
  // Writes a finished run into the save.
  function settle(save, run) {
    if (run.kind === 'endless') { run.record = run.score > save.best; save.best = Math.max(save.best, run.score); if (!run.counted) { save.runs++; run.counted = true; } }
    if (run.kind === 'list') { const a = save.lists[LISTS[run.o.list].id], was = a[run.o.tier]; a[run.o.tier] = Math.max(was, run.stars); run.opened = !was && run.stars > 0; }
    if (run.kind === 'daily') finishDay(save, run.o.key, run.res);
    return save;
  }

  const api = { LIVES, STEP, TIERS, PLAYERS, NEED, STARTERS, speedAt, levelAt, rushAt, clockAt, fresh, mend, has, count, record, stars, open, dayKey, before, daily, finishDay, streak, dayText, verdict, runText, dealer, start, next, book, revive, settle };
  if (node) module.exports = api; else root.Core = api;
})(typeof self !== 'undefined' ? self : this);
