// Checks the run logic without a browser: `node test/core.js`
const C = require('../js/core.js'), L = require('../js/reels.js'), G = require('../js/games.js'), assert = require('assert');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ' + name); };

ok('every reel has rules, words, three stickers and a place in one playlist', () => {
  assert.equal(L.IDS.length, 20); assert.deepEqual([...L.IDS].sort(), Object.keys(G.RULES).sort()); assert.deepEqual(L.LISTS.flatMap(b => b.has).sort(), [...L.IDS].sort());
  for (const id of L.IDS) { const m = L.REELS[id]; for (const k of ['say', 'help', 'pov', 'how', 'by', 'died']) assert(m[k], id + ' ' + k); for (const k of ['won', 'lost', 'st']) assert.equal(m[k].length, 3, id + ' ' + k); }
  assert.equal(new Set(L.IDS.flatMap(id => L.REELS[id].st)).size, 60);
});
ok('the speed climbs in steps and stops at the top', () => { assert.equal(C.speedAt(0), 1); assert.equal(C.speedAt(4), 1); assert(C.speedAt(5) > 1); assert.equal(C.speedAt(500), 2.2); for (let i = 0; i < 100; i++) assert(C.speedAt(i + 1) >= C.speedAt(i)); });
ok('late in a run every reel gets shorter, so even an expert runs out of battery', () => {
  assert.equal(C.rushAt(0), 1); assert.equal(C.rushAt(24), 1); assert(C.rushAt(25) < 1); for (let i = 0; i < 300; i++) assert(C.rushAt(i + 1) <= C.rushAt(i) && C.rushAt(i) >= 0.3);
  const { feed } = require('./bots.js'); for (let s = 1; s <= 40; s++) assert(feed(s, 1, 0.01).reels < 150, 'seed ' + s); const n = Array.from({ length: 60 }, (_, i) => feed(i + 1, 1.4, 0.06).reels).sort((a, b) => a - b)[30]; assert(n > 18 && n < 50, `a typical run is ${n} reels`);
});
ok('the clock runs from 2:07 at night', () => { assert.equal(C.clockAt(0), '2:07 AM'); assert.equal(C.clockAt(23), '3:16 AM'); assert.equal(C.clockAt(200), '12:07 PM'); assert.equal(C.clockAt(440), '12:07 AM'); });
ok('no reel comes back within four, and all twenty turn up', () => {
  for (let s = 0; s < 200; s++) { const d = C.dealer(G.rng(s), L.IDS, s % 2 ? C.STARTERS : []), out = Array.from({ length: 80 }, d); for (let i = 0; i < 80; i++) for (let j = 1; j < 5; j++) assert.notEqual(out[i], out[i - j]); assert.equal(new Set(out).size, 20); }
});
ok('a playlist never deals the same reel twice running', () => { for (let b = 0; b < 5; b++) for (let s = 0; s < 100; s++) { const l = C.start('list', { list: b, tier: 0, seed: s }).list; assert.equal(l.length, 8); assert.equal(new Set(l.map(x => x.id)).size, 4); for (let i = 1; i < 8; i++) assert.notEqual(l[i].id, l[i - 1].id); } });
ok('an endless run ends on the fourth miss, and gets one power bank', () => {
  const r = C.start('endless', { seed: 1 }); for (let i = 0; i < 3; i++) { C.next(r); assert(!C.book(r, false).last); } C.next(r); assert(C.book(r, false).last); assert(r.over);
  assert(C.revive(r)); assert(!r.over); assert.equal(r.lives, 1); C.next(r); C.book(r, false); assert(r.over); assert(!C.revive(r));
});
ok('ten clears in a row win 1% back, but never above four', () => {
  const r = C.start('endless', { seed: 2 }); C.next(r); C.book(r, false); let b = 0; for (let i = 0; i < 20; i++) { C.next(r); b += C.book(r, true).bonus; } assert.equal(b, 1); assert.equal(r.lives, 4);
});
ok('stars and unlocks', () => {
  const s = C.mend({}); assert(C.open(s, 0, 0)); assert(!C.open(s, 0, 1)); assert(!C.open(s, 1, 0));
  const play = (list, tier, miss) => { const r = C.start('list', { list, tier, seed: 3 }); for (let i = 0; !r.over; i++) { C.next(r); C.book(r, i >= miss); } C.settle(s, r); return r; };
  assert.equal(play(0, 0, 4).stars, 0); assert(!C.open(s, 1, 0)); assert.equal(play(0, 0, 3).stars, 1); assert(C.open(s, 1, 0)); assert(C.open(s, 0, 1)); assert(!C.open(s, 0, 2)); assert.equal(play(0, 0, 0).stars, 3); assert.equal(play(0, 0, 2).stars, 2); assert.equal(s.lists.ghar[0], 3);
});
ok('stickers are won by playing, never by chance', () => {
  const s = C.mend({}); assert.deepEqual(C.record(s, 'bite', 1, false), []); assert.deepEqual(C.record(s, 'bite', 1, true), [0]); for (let i = 0; i < 3; i++) assert.deepEqual(C.record(s, 'bite', 1, true), []);
  assert.deepEqual(C.record(s, 'bite', 2, true), [1]); assert.deepEqual(C.record(s, 'bite', 3, false), []); assert.deepEqual(C.record(s, 'bite', 3, true), [2]); assert.equal(C.count(s), 3);
});
ok('today is the same for everyone, and tomorrow is different', () => {
  const a = C.daily('2026-12-24'); assert.deepEqual(a, C.daily('2026-12-24')); assert.equal(a.length, 10); assert.equal(new Set(a.map(x => x.id)).size, 10); assert.notDeepEqual(a.map(x => x.id), C.daily('2026-12-25').map(x => x.id));
});
ok('streaks survive month ends and leap days, and break on a missed day', () => {
  const s = C.mend({}); for (const [k, want] of [['2027-12-30', 1], ['2027-12-31', 2], ['2028-01-01', 3], ['2028-01-01', 3], ['2028-01-03', 1]]) assert.equal(C.finishDay(s, k, '1').streak, want, k);
  assert.equal(C.before('2028-03-01'), '2028-02-29'); assert.equal(C.before('2027-01-01'), '2026-12-31'); assert.equal(s.day.top, 3); assert.equal(C.streak(s, '2028-01-04'), 1); assert.equal(C.streak(s, '2028-01-05'), 0);
});
ok('the shared texts', () => {
  assert.equal(C.dayText('2026-12-04', '1101', 3), 'Bas Ek Aur, 4 Dec: 3/4\n💖💖💀💖\n3 days in a row');
  const r = C.start('endless', { seed: 4 }); for (const w of [1, 1, 0, 0, 0, 0]) { C.next(r); C.book(r, !!w); } const t = C.runText(r); assert(t.startsWith('I said "bas ek aur" 2 times.\nSlept at 2:25 AM. Phone died because ' + L.REELS[r.last].died), t); assert(C.verdict(C.start('endless')).type);
});
ok('friends always find one winner', () => {
  for (let p = 2; p < 5; p++) for (let s = 0; s < 400; s++) {
    const r = C.start('pass', { players: p, seed: s }), rnd = G.rng(s + 9); let k = 0;
    while (!r.over && k++ < 900) { assert(r.players[r.turn].lives > 0); C.next(r); C.book(r, rnd() < (s % 3 ? 0.6 : 0)); }
    assert(r.over && r.champ && r.champ.lives > 0 || (s % 3 === 0 && k > 900), `${p} players, seed ${s}`);
  }
});
ok('friends mode gets harder every round, so it ends too', () => {
  const r = C.start('pass', { players: 2, seed: 1 }), seen = []; for (let i = 0; i < 80; i++) { const c = C.next(r); seen.push([c.speed, c.rush]); C.book(r, true); }
  assert.deepEqual(seen[0], [1, 1]); assert(seen[79][0] === 2.2 && seen[79][1] === 0.3); for (let i = 1; i < 80; i++) assert(seen[i][0] >= seen[i - 1][0] && seen[i][1] <= seen[i - 1][1]);
});
ok('damaged saves are mended', () => { for (const bad of [null, 7, 'x', { best: 'a', pack: { bite: 3, nope: {} }, lists: { ghar: 'x' }, day: 4 }, { best: -4, lists: null, day: { res: '1x0', streak: NaN } }]) { const s = C.mend(bad); assert.equal(s.best, 0); assert.equal(s.lists.ghar.length, 3); C.count(s); C.record(s, 'bite', 1, true); } assert.equal(C.mend({ best: 12, sound: false }).best, 12); });
console.log(n + ' checks passed');
