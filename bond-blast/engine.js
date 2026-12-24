/* Bond Blast rules. No DOM here, so the same file runs in the page and in Node. */
(function (root) {
  const COLS = 6, ROWS = 8;

  // Each molecule is a centre atom plus the atoms that must touch it (up, down, left, right).
  const MOLS = [
    { id: 'HCl', f: 'HCl', name: 'Hydrogen chloride', c: 'Cl', n: { H: 1 }, fact: 'Dissolved in water it ionises almost fully, so it is a strong acid. Your stomach makes it too.' },
    { id: 'NaCl', f: 'NaCl', name: 'Sodium chloride', c: 'Cl', n: { Na: 1 }, fact: 'Ionic solid. In the crystal, each Na⁺ is surrounded by 6 Cl⁻, and each Cl⁻ by 6 Na⁺.' },
    { id: 'H2O', f: 'H₂O', name: 'Water', c: 'O', n: { H: 2 }, fact: 'Bent shape, about 104.5°, because oxygen has two lone pairs.' },
    { id: 'NaOH', f: 'NaOH', name: 'Sodium hydroxide', c: 'O', n: { Na: 1, H: 1 }, fact: 'Caustic soda, a strong base. Made by electrolysis of brine.' },
    { id: 'Na2O', f: 'Na₂O', name: 'Sodium oxide', c: 'O', n: { Na: 2 }, fact: 'A basic oxide. It reacts with water to give NaOH.' },
    { id: 'CO2', f: 'CO₂', name: 'Carbon dioxide', c: 'C', n: { O: 2 }, fact: 'Linear, so its two bond dipoles cancel and the molecule is non-polar.' },
    { id: 'HCN', f: 'HCN', name: 'Hydrogen cyanide', c: 'C', n: { H: 1, N: 1 }, fact: 'Linear, with a C≡N triple bond. The carbon is sp hybridised.' },
    { id: 'NH3', f: 'NH₃', name: 'Ammonia', c: 'N', n: { H: 3 }, fact: 'Trigonal pyramidal, about 107°, with one lone pair. Made by the Haber process.' },
    { id: 'NCl3', f: 'NCl₃', name: 'Nitrogen trichloride', c: 'N', n: { Cl: 3 }, fact: 'Trigonal pyramidal with one lone pair, like ammonia. It is dangerously explosive.' },
    { id: 'CH2O', f: 'CH₂O', name: 'Methanal', c: 'C', n: { H: 2, O: 1 }, fact: 'The simplest aldehyde. Its carbon is sp², so the molecule is flat.' },
    { id: 'COCl2', f: 'COCl₂', name: 'Phosgene', c: 'C', n: { O: 1, Cl: 2 }, fact: 'Trigonal planar and very poisonous. It can form when chloroform meets air and light.' },
    { id: 'CH4', f: 'CH₄', name: 'Methane', c: 'C', n: { H: 4 }, fact: 'Tetrahedral, 109.5°. The carbon is sp³ hybridised.' },
    { id: 'CHCl3', f: 'CHCl₃', name: 'Chloroform', c: 'C', n: { H: 1, Cl: 3 }, fact: 'Kept in dark, filled bottles because air and light slowly turn it into phosgene.' },
    { id: 'CCl4', f: 'CCl₄', name: 'Carbon tetrachloride', c: 'C', n: { Cl: 4 }, fact: 'Each C–Cl bond is polar, but the tetrahedral shape makes the net dipole zero.' }
  ];
  for (const m of MOLS) {
    m.size = 1 + Object.values(m.n).reduce((a, b) => a + b, 0);
    m.pts = [0, 0, 20, 50, 100, 200][m.size];
  }
  const BY = Object.fromEntries(MOLS.map(m => [m.id, m]));
  const ORDER = [...MOLS].sort((a, b) => b.pts - a.pts);

  // goal, starting backlog blocks, moves (moves were tuned with test/tune.js)
  const CHAPTERS = ['First week', 'Class 11', 'Class 12', 'Mock tests', 'Exam hall'];
  const GOALS = [
    [{ H2O: 2 }, 0], [{ H2O: 2, HCl: 2 }, 0], [{ NaCl: 4 }, 0], [{ H2O: 3, NaCl: 2 }, 0], [{ HCl: 5 }, 3], [{ NaOH: 2 }, 0], [{ NaOH: 2, H2O: 2 }, 3], [{ H2O: 4, NaCl: 3 }, 4],
    [{ CO2: 2 }, 0], [{ CO2: 2, H2O: 2 }, 0], [{ NH3: 1, H2O: 2 }, 0], [{ NH3: 2 }, 0], [{ Na2O: 2, NaCl: 2 }, 3], [{ NH3: 2, CO2: 2 }, 0], [{ NaOH: 3, CO2: 2 }, 5], [{ NH3: 3 }, 4],
    [{ CH2O: 1, H2O: 2 }, 0], [{ HCN: 3 }, 0], [{ CH4: 1 }, 0], [{ HCN: 2, NH3: 1 }, 4], [{ CH2O: 2, NaCl: 2 }, 4], [{ CH4: 1, H2O: 3 }, 0], [{ CO2: 3, HCN: 3 }, 6], [{ CH4: 2 }, 3],
    [{ NCl3: 1, NaCl: 3 }, 0], [{ COCl2: 1, CO2: 2 }, 4], [{ NH3: 2, NaOH: 3 }, 6], [{ COCl2: 2 }, 4], [{ CH2O: 2, HCN: 2 }, 6], [{ NCl3: 2 }, 4], [{ CH4: 1, NH3: 2 }, 5], [{ CHCl3: 1, HCl: 3 }, 0],
    [{ CCl4: 1, NaCl: 2 }, 0], [{ COCl2: 2, H2O: 3 }, 6], [{ CH4: 2, CO2: 2 }, 6], [{ CHCl3: 1, NCl3: 1 }, 5], [{ NCl3: 2, NaCl: 4 }, 8], [{ CCl4: 1, CH2O: 2 }, 6], [{ CHCl3: 1, CCl4: 1 }, 6], [{ CH4: 1, NH3: 1, CO2: 2, H2O: 2, NaCl: 2 }, 8]
  ];
  const MOVES = /*MOVES*/[9,15,12,27,15,9,18,32,9,18,15,14,15,25,23,19,15,14,15,16,24,32,27,23,15,17,29,15,27,14,29,40,22,32,47,30,24,53,31,84]/*END*/;
  const LEVELS = GOALS.map(([goal, blocks], i) => ({ n: i + 1, goal, blocks, moves: MOVES[i] || 60, chapter: Math.floor(i / 8) }));

  const FREE = { H: 42, O: 18, C: 13, N: 9, Na: 9, Cl: 9 };

  function rnd(G) { // mulberry32, with its state kept in the game so a run can be saved
    let t = G.rng = (G.rng + 0x6D2B79F5) | 0;
    t = Math.imul(t ^ t >>> 15, 1 | t);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  function pick(G) {
    if (G.mode === 'level') { // a shuffled bag built from the goals, so the atoms you need always come
      if (!G.bag.length) {
        const goal = LEVELS[G.level - 1].goal;
        for (const id in goal) for (let k = 0; k < goal[id]; k++) {
          G.bag.push(BY[id].c);
          for (const a in BY[id].n) for (let j = 0; j < BY[id].n[a]; j++) G.bag.push(a);
        }
        for (let i = G.bag.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); [G.bag[i], G.bag[j]] = [G.bag[j], G.bag[i]]; }
      }
      return G.bag.pop();
    }
    let x = rnd(G) * 100;
    for (const a in FREE) if ((x -= FREE[a]) < 0) return a;
    return 'H';
  }
  const cell = (G, s) => ({ s, i: G.nid++ });

  function newGame(o) {
    const G = { mode: o.mode, level: o.level || 0, day: o.day || '', rng: o.seed | 0, nid: 1, grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
      queue: [], bag: [], hold: null, score: 0, drops: 0, made: {}, best: 0, moves: Infinity, chai: 1, jugaad: 1, rise: 0, over: null };
    if (o.mode === 'level') {
      const L = LEVELS[o.level - 1];
      G.moves = L.moves;
      for (let b = 0; b < L.blocks; b++) G.grid[ROWS - 1 - Math.floor(b / COLS)][b % COLS] = cell(G, '#');
    }
    if (o.mode === 'daily') G.moves = 45;
    if (o.mode === 'endless') G.rise = 12;
    while (G.queue.length < 4) G.queue.push(pick(G));
    return G;
  }

  function find(grid) {
    const out = [], used = new Set(), k = (r, c) => r * COLS + c;
    for (const m of ORDER) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!grid[r][c] || grid[r][c].s !== m.c || used.has(k(r, c))) continue;
      const need = { ...m.n }, cells = [[r, c]];
      for (const [a, b] of [[r + 1, c], [r, c - 1], [r, c + 1], [r - 1, c]]) {
        const x = grid[a] && grid[a][b];
        if (x && need[x.s] > 0 && !used.has(k(a, b))) { need[x.s]--; cells.push([a, b]); }
      }
      if (Object.values(need).some(v => v > 0)) continue;
      cells.forEach(([a, b]) => used.add(k(a, b)));
      out.push({ id: m.id, cells });
    }
    return out;
  }
  function fall(grid) {
    for (let c = 0; c < COLS; c++) {
      let w = ROWS - 1;
      for (let r = ROWS - 1; r >= 0; r--) if (grid[r][c]) { const x = grid[r][c]; grid[r][c] = null; grid[w--][c] = x; }
    }
  }
  const snap = g => g.map(r => r.slice());

  function resolve(G, steps, chain) {
    for (;;) {
      const mols = find(G.grid);
      if (!mols.length) return chain;
      chain++;
      const blocks = [];
      for (const m of mols) {
        m.pts = BY[m.id].pts * chain;
        G.score += m.pts;
        G.made[m.id] = (G.made[m.id] || 0) + 1;
        for (const [r, c] of m.cells) for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
          if (G.grid[a] && G.grid[a][b] && G.grid[a][b].s === '#') { blocks.push([a, b]); G.grid[a][b] = null; G.score += 10; }
      }
      for (const m of mols) for (const [r, c] of m.cells) G.grid[r][c] = null;
      fall(G.grid);
      steps.push({ t: 'burst', mols, blocks, chain, score: G.score, grid: snap(G.grid) });
    }
  }
  const full = G => G.grid[0].every(Boolean);
  function goalLeft(G) {
    const goal = LEVELS[G.level - 1].goal, o = {};
    for (const id in goal) o[id] = Math.max(0, goal[id] - (G.made[id] || 0));
    return o;
  }
  function judge(G) {
    if (G.over) return;
    if (G.mode === 'level' && Object.values(goalLeft(G)).every(v => !v)) G.over = 'win';
    else if (full(G)) G.over = G.mode === 'level' ? 'lose' : 'end';
    else if (G.moves <= 0) G.over = G.mode === 'level' ? 'lose' : 'end';
  }
  function stars(G) {
    const x = G.moves / LEVELS[G.level - 1].moves;
    return x >= 0.35 ? 3 : x >= 0.15 ? 2 : 1;
  }

  function drop(G, c) {
    if (G.over || G.grid[0][c]) return null;
    let r = ROWS - 1;
    while (G.grid[r][c]) r--;
    G.grid[r][c] = cell(G, G.queue.shift());
    G.queue.push(pick(G));
    G.drops++; G.moves--;
    const steps = [{ t: 'land', r, c, grid: snap(G.grid) }];
    let chain = resolve(G, steps, 0);
    judge(G);
    if (G.mode === 'endless' && !G.over && --G.rise <= 0) {
      if (G.grid[0].some(Boolean)) G.over = 'end';
      else {
        G.grid.shift();
        const hole = Math.floor(rnd(G) * COLS);
        G.grid.push(Array.from({ length: COLS }, (_, i) => cell(G, i === hole || rnd(G) < 0.4 ? pick(G) : '#')));
        G.rise = Math.max(6, 12 - Math.floor(G.drops / 30));
        steps.push({ t: 'rise', grid: snap(G.grid) });
        chain = Math.max(chain, resolve(G, steps, 0));
        judge(G);
      }
    }
    return finish(G, steps, chain);
  }
  function finish(G, steps, chain) {
    G.best = Math.max(G.best, chain);
    let gift = '';
    if (chain >= 3) { gift = G.chai <= G.jugaad ? 'chai' : 'jugaad'; if (G[gift] < 3) G[gift]++; else gift = ''; }
    return { steps, chain, gift };
  }
  function hold(G) { // swap the atom in hand with the pocket
    if (G.over) return false;
    const x = G.queue.shift();
    if (G.hold) G.queue.unshift(G.hold); else G.queue.push(pick(G));
    G.hold = x;
    return true;
  }
  function chai(G) { // a fresh set of atoms
    if (G.over || !G.chai) return false;
    G.chai--; G.queue = G.queue.map(() => pick(G));
    return true;
  }
  function jugaad(G, r, c) { // remove any one tile
    if (G.over || !G.jugaad || !G.grid[r][c]) return null;
    G.jugaad--; G.grid[r][c] = null; fall(G.grid);
    const steps = [{ t: 'pop', r, c, grid: snap(G.grid) }];
    const chain = resolve(G, steps, 0);
    judge(G);
    return finish(G, steps, chain);
  }
  // What would happen if the current atom went into column c?
  function peek(G, c) {
    if (G.grid[0][c]) return null;
    let r = ROWS - 1;
    while (G.grid[r][c]) r--;
    const g = snap(G.grid);
    g[r][c] = { s: G.queue[0], i: -1 };
    return { r, c, mols: find(g) };
  }

  const api = { COLS, ROWS, MOLS, BY, LEVELS, CHAPTERS, newGame, drop, hold, chai, jugaad, peek, find, goalLeft, stars };
  if (typeof module !== 'undefined') module.exports = api; else root.BB = api;
})(this);
