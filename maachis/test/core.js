// Checks the run logic without a browser: `node test/core.js`
const C = require('../js/core.js'), L = require('../js/labels.js'), G = require('../js/games.js'), assert = require('assert');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ' + name); };

ok('every label has rules, words, a knock-off and a place in one box', () => {
  assert.equal(L.IDS.length, 20); assert.equal(new Set(L.IDS).size, 20); assert.deepEqual([...L.IDS].sort(), Object.keys(G.RULES).sort());
  for (const id of L.IDS) for (const k of ['say', 'help', 'brand', 'fake', 'dev', 'note', 'bar', 'how']) assert(L.LABELS[id][k], id + ' ' + k);
});
ok('the speed climbs in steps and stops at the top', () => { assert.equal(C.speedAt(0), 1); assert.equal(C.speedAt(4), 1); assert(C.speedAt(5) > 1); assert.equal(C.speedAt(500), 2.2); for (let i = 0; i < 100; i++) assert(C.speedAt(i + 1) >= C.speedAt(i)); });
ok('no label comes back within four, and all twenty turn up', () => {
  for (let s = 0; s < 200; s++) { const d = C.dealer(G.rng(s), L.IDS, s % 2 ? C.STARTERS : []), out = Array.from({ length: 80 }, d); for (let i = 0; i < 80; i++) for (let j = 1; j < 5; j++) assert.notEqual(out[i], out[i - j]); assert.equal(new Set(out).size, 20); }
});
ok('a box never deals the same label twice running', () => { for (let b = 0; b < 5; b++) for (let s = 0; s < 100; s++) { const l = C.start('box', { box: b, tier: 0, seed: s }).list; assert.equal(l.length, 8); assert.equal(new Set(l.map(x => x.id)).size, 4); for (let i = 1; i < 8; i++) assert.notEqual(l[i].id, l[i - 1].id); } });
ok('an endless run ends on the fourth miss, and can be relit once', () => {
  const r = C.start('endless', { seed: 1 }); for (let i = 0; i < 3; i++) { C.next(r); assert(!C.book(r, false).last); } C.next(r); assert(C.book(r, false).last); assert(r.over);
  assert(C.relight(r)); assert(!r.over); assert.equal(r.lives, 1); C.next(r); C.book(r, false); assert(r.over); assert(!C.relight(r));
});
ok('ten clears in a row win a match back, but never above four', () => {
  const r = C.start('endless', { seed: 2 }); C.next(r); C.book(r, false); let b = 0; for (let i = 0; i < 20; i++) { C.next(r); b += C.book(r, true).bonus; } assert.equal(b, 1); assert.equal(r.lives, 4);
});
ok('stars and unlocks', () => {
  const s = C.mend({}); assert(C.open(s, 0, 0)); assert(!C.open(s, 0, 1)); assert(!C.open(s, 1, 0));
  const play = (box, tier, miss) => { const r = C.start('box', { box, tier, seed: 3 }); for (let i = 0; !r.over; i++) { C.next(r); C.book(r, i >= miss); } C.settle(s, r); return r; };
  assert.equal(play(0, 0, 4).stars, 0); assert(!C.open(s, 1, 0)); assert.equal(play(0, 0, 3).stars, 1); assert(C.open(s, 1, 0)); assert(C.open(s, 0, 1)); assert(!C.open(s, 0, 2)); assert.equal(play(0, 0, 0).stars, 3); assert.equal(play(0, 0, 2).stars, 2); assert.equal(s.boxes.ghar[0], 3);
});
ok('the album opens by playing, never by chance', () => {
  const s = C.mend({}); assert.deepEqual(C.record(s, 'chai', 1, false), []); assert.deepEqual(C.record(s, 'chai', 1, true), ['asli']); for (let i = 0; i < 3; i++) assert.deepEqual(C.record(s, 'chai', 1, true), []);
  assert.deepEqual(C.record(s, 'chai', 2, true), ['nakli']); assert.deepEqual(C.record(s, 'chai', 3, false), []); assert.deepEqual(C.record(s, 'chai', 3, true), ['misprint']); assert.equal(C.count(s), 3);
});
ok('today is the same for everyone, and tomorrow is different', () => {
  const a = C.daily('2026-12-24'); assert.deepEqual(a, C.daily('2026-12-24')); assert.equal(a.length, 10); assert.equal(new Set(a.map(x => x.id)).size, 10); assert.notDeepEqual(a.map(x => x.id), C.daily('2026-12-25').map(x => x.id));
});
ok('streaks survive month ends and leap days, and break on a missed day', () => {
  const s = C.mend({}); for (const [k, want] of [['2027-12-30', 1], ['2027-12-31', 2], ['2028-01-01', 3], ['2028-01-01', 3], ['2028-01-03', 1]]) assert.equal(C.finishDay(s, k, '1').streak, want, k);
  assert.equal(C.before('2028-03-01'), '2028-02-29'); assert.equal(C.before('2027-01-01'), '2026-12-31'); assert.equal(s.day.top, 3); assert.equal(C.streak(s, '2028-01-04'), 1); assert.equal(C.streak(s, '2028-01-05'), 0);
});
ok('the shared text', () => assert.equal(C.shareText('2026-12-04', '1101', 3), 'Maachis, 4 Dec: 3/4\n🔥🔥💨🔥\n3 days in a row'));
ok('pass and play always finds one winner', () => {
  for (let p = 2; p < 5; p++) for (let s = 0; s < 400; s++) {
    const r = C.start('pass', { players: p, seed: s }), rnd = G.rng(s + 9); let k = 0;
    while (!r.over && k++ < 900) { assert(r.players[r.turn].lives > 0); C.next(r); C.book(r, rnd() < (s % 3 ? 0.6 : 0)); }
    assert(r.over && r.champ && r.champ.lives > 0 || (s % 3 === 0 && k > 900), `${p} players, seed ${s}`);
  }
});
ok('damaged saves are mended', () => { for (const bad of [null, 7, 'x', { best: 'a', album: { chai: 3, nope: {} }, boxes: { ghar: 'x' }, day: 4 }, { best: -4, boxes: null, day: { res: '1x0', streak: NaN } }]) { const s = C.mend(bad); assert.equal(s.best, 0); assert.equal(s.boxes.ghar.length, 3); C.count(s); C.record(s, 'chai', 1, true); } assert.equal(C.mend({ best: 12, sound: false }).best, 12); });
console.log(n + ' checks passed');
