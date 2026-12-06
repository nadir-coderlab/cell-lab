import { chromium, devices } from 'playwright';
const b = await chromium.launch({channel:'chrome'});
const ctx = await b.newContext({...devices['iPhone 14']}); const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(process.argv[2] || 'http://localhost:8765/?auto=1#0', {waitUntil:'networkidle'}); await p.waitForTimeout(1500);
const cdp = await ctx.newCDPSession(p);
const st = () => p.evaluate(() => ({ci: CELL.ci, z: +document.querySelector('#svv')?.textContent.replace(/[^\d.]/g,'') || 0, tf: document.querySelector('#cam').style.transform.slice(0, 60)}));
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: pts.map((p, i) => ({x:p[0], y:p[1], id:i}))});
console.log('start', await st());
// one finger drag
await touch('touchStart', [[200,250]]); for (let i = 1; i <= 10; i++){ await touch('touchMove', [[200 - i*10, 250]]); await p.waitForTimeout(16); } await touch('touchEnd', []);
await p.waitForTimeout(600); console.log('after 1-finger drag', await st());
// pinch out
await touch('touchStart', [[170,250],[230,250]]); for (let i = 1; i <= 10; i++){ await touch('touchMove', [[170 - i*8, 250],[230 + i*8, 250]]); await p.waitForTimeout(16); } await touch('touchEnd', []);
await p.waitForTimeout(600); console.log('after pinch', await st());
console.log(errs.length ? errs : 'no errors'); await b.close();
