// Plays every level with a simple bot. `node test/tune.js` reports; `--write` stores new move limits.
const fs = require('fs'), path = require('path'), E = require('../engine.js');
const clone = G => ({ ...G, grid: G.grid.map(r => r.slice()), queue: G.queue.slice(), bag: G.bag.slice(), made: { ...G.made } });
function value(G) {
  if (G.over === 'win') return 1e6; if (G.over) return -1e6;
  const want = G.mode === 'level' ? E.goalLeft(G) : null;
  let v = G.mode === 'level' ? -Object.entries(want).reduce((a, [i, n]) => a + n * E.BY[i].size * 60, 0) : G.score;
  for (let r = 0; r < E.ROWS; r++) for (let c = 0; c < E.COLS; c++) {
    const x = G.grid[r][c]; if (!x) continue;
    v -= 4 + (E.ROWS - r) ** 2 * 0.5;
    let top = 0;
    for (const m of E.MOLS) if (m.c === x.s && (!want || want[m.id])) {
      const need = { ...m.n }; let got = 0, open = 0;
      for (const [a, b] of [[r + 1, c], [r, c - 1], [r, c + 1], [r - 1, c]]) {
        if (b < 0 || b >= E.COLS || a < 0 || a >= E.ROWS) continue;
        const y = G.grid[a][b]; if (!y) open++; else if (need[y.s] > 0) { need[y.s]--; got++; }
      }
      if (got + open >= m.size - 1) top = Math.max(top, (12 + 40 * (got / (m.size - 1)) ** 2) * m.size / 3);
    }
    v += top;
  }
  return v;
}
function step(G) {
  let best = -Infinity, act = null;
  for (const h of [0, 1]) for (let c = 0; c < E.COLS; c++) {
    const g = clone(G); if (h) E.hold(g); if (!E.drop(g, c)) continue;
    const v = value(g) - h * 2; if (v > best) { best = v; act = [h, c]; }
  }
  if (act[0]) E.hold(G); return E.drop(G, act[1]);
}
function play(o, unlimited) { const G = E.newGame(o); if (unlimited) G.moves = 200; while (!G.over && G.drops < 600) step(G); return G; }
module.exports = { play, step };
if (require.main === module) {
  const N = 40, write = process.argv.includes('--write'), moves = [];
  for (const L of E.LEVELS) {
    const need = []; let win = 0;
    for (let s = 1; s <= N; s++) {
      if (write) { const G = play({ mode: 'level', level: L.n, seed: s * 7919 }, true); need.push(G.over === 'win' ? G.drops : 200); }
      else win += play({ mode: 'level', level: L.n, seed: s * 104729 }).over === 'win';
    }
    if (write) { need.sort((a, b) => a - b); const atoms = Object.entries(L.goal).reduce((a, [i, n]) => a + E.BY[i].size * n, 0); moves.push(Math.max(Math.ceil(atoms * 1.5), Math.ceil(need[N * 0.8 | 0] * 1.15) + 2)); console.log(L.n, JSON.stringify(L.goal), 'median', need[N / 2], 'p80', need[N * 0.8 | 0], '->', moves.at(-1)); }
    else console.log(L.n, JSON.stringify(L.goal), 'moves', L.moves, 'bot wins', win + '/' + N);
  }
  if (write) { const f = path.join(__dirname, '../engine.js'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\/\*MOVES\*\/.*?\/\*END\*\//, `/*MOVES*/[${moves}]/*END*/`)); }
  const e = []; for (let s = 1; s <= 40; s++) e.push(play({ mode: 'endless', seed: s * 31 })); e.sort((a, b) => a.score - b.score);
  console.log('endless score/drops: low', e[4].score, e[4].drops, 'mid', e[20].score, e[20].drops, 'high', e[36].score, e[36].drops, 'chains', e.map(g => g.best).sort().join(''));
  const d = []; for (let s = 1; s <= 40; s++) d.push(play({ mode: 'daily', seed: s * 37 }).score); console.log('daily scores', d.sort((a, b) => a - b).join(' '));
}
