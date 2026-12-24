// Browser check: plays real games through the page with taps, and takes screenshots into the folder given.
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch(), errs = [], url = 'file://' + path.join(__dirname, '../index.html');
  const open = async (o) => { const p = await (await b.newContext(o)).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(url, { waitUntil: 'domcontentloaded' }); return p; };
  const phone = async () => {
    const p = await open({ viewport: { width: 390, height: 740 }, hasTouch: true });
    await p.screenshot({ path: out + '/home.png' });
    await p.click('#m-lvl'); await p.click('text=Got it');
    const tap = async c => { const x = await p.locator('#board').boundingBox(); await p.mouse.click(x.x + 6 + (c + .5) * (x.width - 12) / 6, x.y + 40); await p.waitForTimeout(900); };
    // greedy: drop where it bonds, else next to a match
    const best = () => p.evaluate(() => { const S = JSON.parse(localStorage.getItem('bond-blast-v1')), G = S.run; if (!G) return -1; let k = 0, v = -99; for (let c = 0; c < 6; c++) { const q = BB.peek(G, c); if (!q) continue; let s = q.mols.length * 50 - (7 - q.r) * 2; const a = G.queue[0]; for (const [r, d] of [[q.r + 1, c], [q.r, c - 1], [q.r, c + 1]]) { const y = G.grid[r]?.[d]?.s; if (y && y !== a) s += 9; } if (s > v) { v = s; k = c; } } return k; });
    let won = false;
    for (let i = 0; i < 9 && !won; i++) { const c = await best(); if (c < 0) break; await tap(c); won = await p.locator('#dlg').isVisible(); if (i === 1) await p.screenshot({ path: out + '/play.png' }); }
    await p.waitForTimeout(500); await p.screenshot({ path: out + '/end.png' });
    console.log('level 1 dialog:', (await p.locator('#dlg').innerText()).replace(/\n+/g, ' | '));
    console.log('sideways scroll:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  };
  const wide = async () => {
    const p = await open({ viewport: { width: 720, height: 800 } });
    await p.screenshot({ path: out + '/home720.png' });
    await p.click('#m-end'); await p.click('text=Got it'); await p.focus('#board');
    for (let i = 0; i < 26 && !(await p.locator('#dlg').isVisible()); i++) { await p.keyboard.press(i % 2 ? 'ArrowRight' : 'ArrowLeft'); if (i % 3 === 0) await p.keyboard.press('ArrowRight'); await p.keyboard.press('Space'); await p.waitForTimeout(750); }
    await p.screenshot({ path: out + '/endless.png' });
    if (await p.locator('#dlg').isHidden()) { const s = await p.innerText('#score'); await p.reload(); await p.click('#m-cont'); console.log('resume score same:', s === await p.innerText('#score')); await p.click('#chai'); await p.click('#jug'); const t = await p.locator('#board .t[data-at]').first().boundingBox(); await p.mouse.click(t.x + 20, t.y + 20); await p.waitForTimeout(900); console.log('chai/jugaad left:', await p.innerText('#chai'), await p.innerText('#jug')); await p.click('#quit'); }
    else await p.click('#dlg >> text=Home');
    await p.click('#m-nb'); await p.screenshot({ path: out + '/notes.png' });
  };
  const other = async () => {
    const p = await open({ viewport: { width: 360, height: 640 } });
    await p.click('#m-qk'); await p.waitForTimeout(300); for (let i = 0; i < 6; i++) { await p.click(i % 2 ? '#qt' : '#qf'); await p.waitForTimeout(i === 5 ? 200 : 1600); }
    await p.screenshot({ path: out + '/quick.png' }); await p.click('#quick [data-go]');
    await p.click('#m-all'); await p.screenshot({ path: out + '/levels.png' }); await p.click('#levels [data-go]');
    await p.click('#m-day'); await p.click('text=Got it'); await p.screenshot({ path: out + '/daily360.png' });
    console.log('tray overlap:', await p.evaluate(() => { const x = [...document.querySelectorAll('#pocket,#now,#next,#chai,#jug')].map(e => e.getBoundingClientRect()); return x.some((a, i) => i && a.left < x[i - 1].right - .5); }));
    console.log('360x640 play fits:', await p.evaluate(() => { const r = document.querySelector('.tray').getBoundingClientRect(); return r.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth; }));
  };
  await Promise.all([phone(), wide(), other()]);
  console.log('page errors:', errs.length ? errs : 'none'); await b.close();
})();
