// Screenshot every chapter: node shots.mjs [url] [outdir] [w] [h]
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:8765/', out = process.argv[3] || 'shots';
const w = +(process.argv[4]||1920), h = +(process.argv[5]||1080), mob = w < 700;
const b = await chromium.launch({channel:'chrome', args:['--autoplay-policy=no-user-gesture-required','--use-angle=metal','--enable-gpu']}); const p = await b.newPage({viewport:{width:w,height:h}, deviceScaleFactor:1, isMobile:mob, hasTouch:mob});
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
await p.goto(url + '?auto=1', {waitUntil:'networkidle'}); await p.waitForTimeout(1500);
const n = await p.evaluate(() => document.querySelectorAll('.pill').length);
for (let i = 0; i < n; i++) {
  await p.evaluate(i => CELL.go(i), i); await p.waitForTimeout(2600);
  const m = await p.evaluate(i => CH[i].board ? 'board' : CH[i].mode || (CH[i].zfirst || CH[i].only ? 'zoom' : ''), i);
  if (m === 'plant') { await p.evaluate(() => CELL.setDiv(.42)); await p.waitForTimeout(1200); }
  if (m === 'map') { await p.evaluate(() => CELL.setDiv(.55)); await p.waitForTimeout(1200); }
  if (m === 'chem') { await p.evaluate(() => CELL.chem('protein')); await p.waitForTimeout(1800); }
  if (m === 'scale') { await p.evaluate(() => CELL.setScale(.33)); await p.waitForTimeout(1800); }
  if (m === 'quiz') { await p.evaluate(() => CELL.answer('nucleus')); await p.waitForTimeout(600); }
  if (m === 'zoom') { await p.evaluate(() => CELL.pickSpot(1)); await p.waitForTimeout(1500); }
  await p.screenshot({path:`${out}/${w}_${String(i).padStart(2,'0')}.jpg`, quality:80, fullPage: mob});
}
console.log('errors:', errs.length ? errs : 'none'); await b.close();
