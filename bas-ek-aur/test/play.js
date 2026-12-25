// Plays the real page in Chromium. `node test/play.js [folder]` runs everything
// below side by side and, given a folder, leaves pictures of every reel there.
//   games   a bot with human limits plays all twenty through real touch events, then loses each once
//   modes   whole sessions of every mode, on a fast-forwarded clock, with saves checked after a reload
//   screens every menu on eight screen sizes: nothing sideways, the main button always in view, every target big enough
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = process.argv[2], KEY = 'bas-ek-aur-v1', TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const BOTS = `(() => { const module = { exports: {} }, require = () => Games; ${fs.readFileSync(path.join(__dirname, 'bots.js'), 'utf8')}\nwindow.Bots = module.exports; })()`;
const problems = [], done = []; let url;
const check = (ok, what) => { ok ? done.push(what) : problems.push(what); };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, q.url.split('?')[0].replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); r.end(b); });
}).listen(0);

// Runs inside the page: a bot that plays whatever reel is up. idle(run) makes it sit a reel out.
function helper() {
  const log = window.log = [], book = Core.book; window.idle = () => false; window.touch = null; window.snap = null; window.phases = new Set();
  Core.book = (run, won) => { log.push({ id: run.now.id, lv: run.now.lv, won, turn: run.turn }); return book(run, won); };
  const cv = document.getElementById('play'), spot = (x, y) => { const V = Stage.view, b = cv.getBoundingClientRect(); return [b.left + V.ox + x * V.k, b.top + V.oy + y * V.k]; };
  window.fake = (k, x, y) => cv.dispatchEvent(new PointerEvent('pointer' + k, { clientX: x, clientY: y, pointerId: 5, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, button: k === 'move' ? -1 : 0 }));
  let s = null, go = null, last = 0, on = false, n = 0;
  const send = (k, x, y) => { on = k !== 'up'; window.touch(k, ...spot(x, y)); };
  requestAnimationFrame(function tick(t) {
    requestAnimationFrame(tick); const R = Stage.run, dt = Math.min(0.05, (t - last) / 1000); last = t; if (!R || Stage.mode !== 'run' || Stage.held) return; window.phases.add(R.phase); if (!window.touch) return;
    if (window.snap) window.snap(R);
    if (R.phase !== 'play') { if (on) send('up', 180, 300); return; }
    if (R.s !== s) { s = R.s; go = window.idle(R) ? (s.id === 'stalk' ? () => { if (s.b > 2 && !on) send('down', 180, 300); } : () => {}) : Bots.driver(s, Games.rng(77 + n++), send); }
    go(dt);
  });
}

async function open(b, { w = 390, h = 844, save, clock, broken, calm } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 700, reducedMotion: calm ? 'reduce' : 'no-preference', permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage();
  p.on('pageerror', e => problems.push(`page error: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`)); p.on('console', m => m.type() === 'error' && problems.push('console: ' + m.text()));
  if (clock) await p.clock.install({ time: new Date('2026-12-24T10:00:00') });
  if (broken) await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  if (save) await p.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v)); }, [KEY, save]);
  await ready(p); return p;
}
async function ready(p) { await p.goto(url); await p.waitForFunction(() => window.Screens && Stage.view); await p.evaluate(BOTS); await p.evaluate(`(${helper})()`); }
// Fast-forward until something is true on the page.
async function until(p, fn, what, max = 240) { for (let i = 0; i < max; i++) { if (await p.evaluate(fn)) return true; await p.clock.runFor(500); } problems.push(`${what}: never happened`); return false; }
const text = (p, id) => p.evaluate(i => { const e = document.getElementById(i); return e.offsetParent ? e.textContent.trim() : null; }, id);

// ---- Every game, by touch, in real time ----------------------------------------
async function games(b, ids) {
  const p = await open(b), cdp = await p.context().newCDPSession(p); let down = false;
  await p.exposeFunction('realTouch', (k, x, y) => { const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }).catch(e => problems.push('touch: ' + e.message)); if (k === 'down') { if (down) send('touchEnd', []); down = true; send('touchStart', [{ x, y }]); } else if (k === 'move') { if (down) send('touchMove', [{ x, y }]); } else if (down) { down = false; send('touchEnd', []); } });
  for (const id of ids) {
    let tries = 0, res;
    do {
      res = await p.evaluate(({ id, tries }) => new Promise(ok => {
        window.touch = window.realTouch; log.length = 0; const run = Core.start('practice', { id, seed: 5 + tries * 9 }); run.list = [{ id, lv: 1, speed: 1 }, { id, lv: 3, speed: 1.6 }, { id, lv: 1, speed: 1.35 }]; window.idle = R => R.run.n === 2;
        const cv = document.getElementById('play'), sheet = document.createElement('canvas'), g = sheet.getContext('2d'), k = 260 / cv.width; sheet.width = 7 * 268; sheet.height = cv.height * k; const got = {}; let was = '', at = 0;
        window.snap = R => { const key = R.run.n - (R.phase === 'out' ? 1 : 0) + R.phase; if (key !== was) { was = key; at = performance.now(); } const age = performance.now() - at; for (const [col, k2, wait] of [[0, '0in', 1100], [1, '0play', 700], [2, '0out', 480], [3, '1in', 130], [4, '1play', 600], [5, '1out', 1250], [6, '2out', 1250]]) if (key === k2 && age > wait && !got[col]) { got[col] = 1; g.drawImage(cv, col * 268, 0, 260, cv.height * k); } };
        const over = Stage.hooks.over; Stage.hooks.over = r => { Stage.hooks.over = over; window.snap = null; Screens.go('home'); ok({ log: log.slice(), pic: sheet.toDataURL('image/png'), sharp: Stage.sharp }); }; Screens.play(run);
      }), { id, tries });
    } while (!(res.log[0].won && res.log[1].won) && ++tries < 3);
    check(res.log[0].won && res.log[1].won, `${id}: won by touch at levels 1 and 3${tries ? ` (try ${tries + 1})` : ''}`); check(res.log[2].won === false, `${id}: lost when left alone`);
    if (OUT) fs.writeFileSync(path.join(OUT, id + '.png'), Buffer.from(res.pic.split(',')[1], 'base64'));
  }
  await p.context().close();
}

// ---- Whole sessions -----------------------------------------------------------------
const shot = async (p, name) => { if (OUT) await p.screenshot({ path: path.join(OUT, '_' + name + '.png') }); };
const quiet = o => Object.assign({ v: 1, sound: false }, o);
const saved = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);

async function endless(b) {
  const p = await open(b, { clock: true, save: quiet() });
  await p.evaluate(() => { window.touch = window.fake; window.idle = R => R.run.n > 5; });
  await p.locator('#start').focus(); await p.keyboard.press('Enter'); await until(p, () => Stage.mode === 'run', 'Enter starts the feed'); check(true, 'Enter starts the feed');
  await until(p, () => Stage.run && Stage.run.phase === 'nag', 'the phone asks if you are still there'); await p.clock.runFor(700); await shot(p, 'nag'); await until(p, () => Stage.run.phase === 'play' && Stage.run.run.n === 5, 'the feed goes on, faster'); check(await p.evaluate(() => Stage.run.cfg.speed > 1), 'the sixth reel is faster');
  await until(p, () => Stage.run.phase === 'out' && !Stage.run.won, 'a reel is missed'); await p.clock.runFor(1500); await shot(p, 'battery'); await until(p, () => Stage.mode === 'run' && Stage.run.phase === 'dead', 'the battery dies'); await p.clock.runFor(400); await shot(p, 'dead');
  await until(p, () => Screens.here === 'end', 'the run ends'); const score = +(await text(p, 'endbig')); check(score >= 4 && score < 8, `five reels played, score ${score}`); await p.clock.runFor(300); await shot(p, 'end');
  await p.click('#endcopy'); await p.clock.runFor(100); const t = await p.evaluate(() => navigator.clipboard.readText()); check(t.includes(`${score} times`) && /Phone died because/.test(t), 'the result copies');
  check(await text(p, 'endone') === 'Borrow a power bank', 'a power bank is offered'); await p.click('#endone'); await until(p, () => Stage.mode === 'run', 'the power bank goes on'); check(await p.evaluate(() => Stage.run.run.lives === 1), 'a power bank gives 1%');
  await until(p, () => Screens.here === 'end', 'the borrowed run ends'); check(await text(p, 'endone') === null, 'only one power bank a run');
  const a = await saved(p); check(a.best === score && Object.keys(a.pack).length >= 4, 'best score and stickers are saved');
  await p.click('#endtwo'); await until(p, () => Stage.mode === 'run' && Stage.run.phase === 'play', 'bas ek aur starts a new run');
  await p.click('#pause'); check(await p.locator('#wait').isVisible(), 'pause opens'); await shot(p, 'pause'); const id = await p.evaluate(() => Stage.run.cfg.id + Stage.run.cfg.seed); const b0 = await p.evaluate(() => Stage.run.beat); await p.clock.runFor(3000); check(await p.evaluate(() => Stage.run.beat) === b0, 'nothing moves while paused');
  await p.click('#waitgo'); await p.waitForTimeout(80); await p.clock.runFor(40); check(await p.evaluate(() => Stage.run.phase + Stage.run.cfg.id + Stage.run.cfg.seed) === 'in' + id, 'the same reel starts again'); await p.clock.runFor(600);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); check(await p.locator('#wait').isVisible(), 'leaving the app pauses the game');
  await p.click('#waitquit'); await p.waitForTimeout(80); await p.clock.runFor(40); check(await p.locator('#home').isVisible(), 'quit goes home'); await ready(p); const z = await saved(p); check(z.best === score && z.sound === false, 'the save survives a reload'); await p.context().close();
}
async function list(b) {
  const p = await open(b, { clock: true, save: quiet(), w: 360, h: 640 }); await p.evaluate(() => { window.touch = window.fake; });
  await p.click('[data-go=lists]'); check(await p.locator('.tier:not([disabled])').count() === 1, 'one playlist is open at first'); await p.click('.tier:not([disabled])');
  await until(p, () => Screens.here === 'end', 'the playlist ends'); await p.clock.runFor(300); await shot(p, 'list'); check(/Full vibe/.test(await text(p, 'endhead')) && /Next/.test(await text(p, 'endone')), 'a finished playlist offers the next one');
  await p.click('#endhome'); check(await p.locator('.tier:not([disabled])').count() >= 3, 'finishing a playlist opens more'); await shot(p, 'lists'); await ready(p); await p.click('[data-go=lists]'); check(await p.locator('.tier:not([disabled])').count() >= 3 && /[1-3] of 45/.test(await text(p, 'allstars')), 'stars survive a reload');
  await p.click('[data-go=home]:visible'); await p.click('[data-go=pack]'); for (let i = 0; i < 12; i++) await p.clock.runFor(100); await shot(p, 'pack'); await p.click('.stk'); check(await p.locator('#stk').isVisible(), 'a sticker opens'); await shot(p, 'sticker');
  await p.click('#stkeds button:nth-child(2)'); check(/Clear this reel 5 times/.test(await text(p, 'stknote')), 'stickers say how to win them'); await p.click('#stkplay'); await until(p, () => Screens.here === 'pack', 'practice comes back to the stickers'); check(await p.locator('#stk').isVisible(), 'practice returns to its sticker'); await p.context().close();
}
async function daily(b) {
  const p = await open(b, { clock: true, save: quiet({ day: { last: '2026-12-23', res: '1111111111', streak: 2, top: 2 } }) }); await p.evaluate(() => { window.touch = window.fake; window.idle = R => R.run.n === 3; });
  await p.click('[data-go=today]'); check(/2-day/.test(await text(p, 'daytext')), 'the streak shows before playing'); await shot(p, 'today'); await p.click('#dayplay'); await until(p, () => Screens.here === 'today', 'the trend ends'); await p.clock.runFor(300); await shot(p, 'daily');
  const head = await text(p, 'dayhead'), s = await saved(p); check(/^\d+\/10$/.test(head) && s.day.res[3] === '0', `trend result ${head}`); check(s.day.streak === 3 && await text(p, 'dayplay') === null, 'one try a day, streak goes up');
  await p.click('#daycopy'); await p.clock.runFor(100); const t = await p.evaluate(() => navigator.clipboard.readText()); check(t.includes(head) && /💖/u.test(t), 'trend result copies'); await p.context().close();
}
async function pass(b) {
  const p = await open(b, { clock: true, save: quiet() }); await p.evaluate(() => { window.touch = window.fake; window.idle = R => R.run.turn !== 1; });
  await p.click('[data-go=pass]'); await p.click('[data-players="3"]'); let hands = 0;
  for (; hands < 40 && await p.evaluate(() => Screens.here === 'hand'); hands++) { if (hands === 4) await shot(p, 'hand'); await p.click('#handgo'); if (hands === 3) { await until(p, () => Stage.run.phase === 'out', 'a friend misses'); await p.clock.runFor(1500); await shot(p, 'friend'); } await until(p, () => Screens.here !== 'run', 'the turn ends'); }
  await p.clock.runFor(300); await shot(p, 'winner'); check(/^Haldi wins/.test(await text(p, 'endhead')), `last player standing wins, after ${hands} turns`); await p.click('#endtwo'); check(await p.locator('#hand').isVisible(), 'friends can go again'); await p.context().close();
}
async function swipe(b) {
  const p = await open(b, { save: quiet({ pack: { stalk: { n: 1, met: 3 } } }) }), cdp = await p.context().newCDPSession(p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), phase = f => p.waitForFunction(f, null, { timeout: 9000 });
  await t('touchStart', 180, 600); for (let y = 600; y > 480; y -= 12) await t('touchMove', 180, y); await phase(() => Stage.mode === 'run'); check(true, 'a swipe up starts the feed'); await shot(p, 'push'); await t('touchEnd');
  await p.evaluate(() => Screens.go('home')); await p.waitForTimeout(100); await p.tap('#start'); await phase(() => Stage.mode === 'run'); check(true, 'so does a tap');
  // A finger already resting on the glass when the reel starts should count for sliding games, and never for "do not touch".
  await p.evaluate(() => { Screens.go('home'); Screens.play(Core.start('practice', { id: 'gaddha' })); }); await t('touchStart', 90, 500); await phase(() => Stage.run.phase === 'play'); check(await p.evaluate(() => Stage.run.s.tx < 120), 'a resting finger counts'); await t('touchEnd');
  await p.evaluate(() => { Screens.go('home'); Screens.play(Core.start('practice', { id: 'stalk' })); }); await t('touchStart', 180, 400); await phase(() => Stage.run.phase === 'out'); check(await p.evaluate(() => Stage.run.won), 'a resting finger is not a like'); await t('touchEnd');
  // Once the result has been up for a moment, a swipe moves on.
  await p.waitForTimeout(500); await t('touchStart', 180, 600); for (let y = 600; y > 500; y -= 20) await t('touchMove', 180, y); await p.waitForTimeout(60); check(await p.evaluate(() => Stage.run.phase === 'in' && Stage.run.run.n === 1), 'a swipe skips the result'); await t('touchEnd');
  await p.evaluate(() => Screens.go('home')); await p.tap('#sound'); check(await p.evaluate(() => Screens.save.sound === true), 'sound switches'); await p.context().close();
  const q = await open(b, { broken: true, calm: true, clock: true }); await q.locator('#start').focus(); await q.keyboard.press('Enter'); await until(q, () => Stage.mode === 'run' && Stage.run.phase === 'play', 'plays with storage blocked'); check(true, 'plays with storage blocked and motion reduced'); await q.context().close();
}

// ---- Every menu on every screen ---------------------------------------------------------
async function screens(b, [w, h]) {
  const pack = {}; for (const id of ['papa', 'bite', 'otp', 'flags', 'scan', 'reel']) pack[id] = { n: 6, hard: true, met: 9 };
  const p = await open(b, { w, h, save: quiet({ best: 23, runs: 4, pack }) });
  for (const name of ['home', 'lists', 'pack', 'sticker', 'today', 'trend', 'pass', 'hand', 'end', 'passed', 'winner', 'pause', 'play']) {
    if (await p.evaluate(() => { const d = document.querySelector('dialog[open]'); if (d) d.id === 'wait' ? document.getElementById('waitquit').click() : d.close(); return !!d; })) await p.waitForTimeout(80);
    await p.evaluate(n => {
      const news = [['papa', 0], ['bite', 1], ['otp', 2], ['pair', 2], ['flags', 2]], over = (kind, o, x, news) => { const run = Core.start(kind, o); Core.next(run); Core.book(run, true); Object.assign(run, x); Stage.hooks.over(run, news); };
      if (n === 'sticker') { Screens.go('pack'); Screens.open('pair', 2); } else if (n === 'trend') { const run = Core.start('daily', { key: Core.dayKey(new Date()) }); while (!run.over) { Core.next(run); Core.book(run, run.n % 4 !== 3); } Stage.hooks.over(run, news.slice(0, 4)); } else if (n === 'hand') { Screens.go('pass'); document.querySelector('[data-players="4"]').click(); }
      else if (n === 'end') over('endless', {}, { over: true, score: 128, n: 140, last: 'stalk', wins: { ghar: 40 } }, news); else if (n === 'passed') over('list', { list: 0, tier: 0 }, { over: true, passed: true, stars: 2, score: 7, n: 8, lives: 3 }, news); else if (n === 'winner') { const run = Core.start('pass', { players: 4 }); Object.assign(run, { over: true, champ: run.players[2], round: 7 }); Stage.hooks.over(run, news); }
      else if (n === 'play' || n === 'pause') { Screens.play(Core.start('endless', { seed: 3 })); if (n === 'pause') setTimeout(Stage.pause, 60); } else Screens.go(n); }, name);
    await p.waitForTimeout({ pack: 600, sticker: 500, pause: 200, play: 1500 }[name] || 150);
    const bad = await p.evaluate(n => {
      const out = [], W = innerWidth, H = innerHeight, root = document.querySelector('dialog[open]') || document.getElementById('stage'), seen = e => e.checkVisibility ? e.checkVisibility() : e.offsetParent;
      if (document.scrollingElement.scrollWidth > W) out.push(`page is ${document.scrollingElement.scrollWidth} wide`);
      for (const e of document.querySelectorAll('.panel,dialog')) if (seen(e) && e.scrollWidth > e.clientWidth) out.push(`#${e.id} scrolls sideways`);
      for (const e of root.querySelectorAll('button')) if (seen(e)) { const r = e.getBoundingClientRect(), what = (e.id || e.getAttribute('aria-label') || e.textContent).trim().slice(0, 24); if (r.width < 43.5 || r.height < 43.5) out.push(`${what} is ${Math.round(r.width)}×${Math.round(r.height)}`); if (r.left < -1 || r.right > W + 1) out.push(`${what} is off the side`); if (e.classList.contains('btn') && r.height > 90) out.push(`${what} is swollen to ${Math.round(r.height)}`); if ((['home', 'play', 'hand'].includes(n) || e.classList.contains('main')) && (r.top < -1 || r.bottom > H + 1)) out.push(`${what} is off the ${r.top < 0 ? 'top' : 'bottom'}`); if (!(e.getAttribute('aria-label') || e.textContent).trim()) out.push(`${what || e.className} has no name`); }
      for (const e of root.querySelectorAll('h2,h3,p,button,.tag,li,dt,dd')) if (seen(e) && !e.classList.contains('sr') && e.id !== 'start' && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(`"${e.textContent.trim().slice(0, 24)}" overflows by ${e.scrollWidth - e.clientWidth}`);
      for (const e of root.querySelectorAll('*')) if (seen(e) && e.childNodes.length && [...e.childNodes].some(c => c.nodeType === 3 && c.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13) out.push(`"${e.textContent.trim().slice(0, 20)}" is under 13px`);
      const art = document.getElementById('dayart'); if (seen(art)) { const up = document.querySelector('#today .card').getBoundingClientRect().top - art.getBoundingClientRect().top; if (up < 60) out.push(`only ${Math.round(up)}px of the friends shows`); }
      return out;
    }, name);
    check(!bad.length, `${name} at ${w}×${h}${bad.length ? ': ' + bad.join('; ') : ''}`); await shot(p, `${w}-${name}`);
  }
  await p.context().close();
}

(async () => {
  await new Promise(r => server.listening ? r() : server.once('listening', r)); url = `http://localhost:${server.address().port}/`; if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), ids = (process.env.IDS || Object.keys(require('../js/games.js').RULES).join()).split(','), only = process.env.ONLY, t0 = Date.now(), jobs = [], on = n => !only || only.split(',').includes(n);
  if (on('games')) for (let i = 0; i < 5; i++) jobs.push(games(b, ids.filter((_, k) => k % 5 === i)));
  for (const [n, f] of Object.entries({ endless, list, daily, pass, swipe })) if (on(n)) jobs.push(f(b));
  if (on('screens')) for (const s of [[320, 568], [360, 640], [390, 664], [390, 844], [430, 932], [768, 1024], [844, 390], [1280, 800]]) jobs.push(screens(b, s));
  await Promise.all(jobs.map(j => j.catch(e => problems.push(e.message.split('\n').slice(0, 3).join(' ')))));
  await b.close(); server.close(); console.log(`${done.length} checks passed, ${problems.length} failed, ${Math.round((Date.now() - t0) / 1000)} s`); if (problems.length) { console.log([...new Set(problems)].join('\n')); process.exitCode = 1; }
})();
