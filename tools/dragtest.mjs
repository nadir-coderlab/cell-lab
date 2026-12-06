import { chromium } from 'playwright';
const b = await chromium.launch({channel:'chrome', headless:true, args:['--use-angle=metal']});
const p = await b.newPage({viewport:{width:1600,height:900}});
await p.goto('http://localhost:8765/#0', {waitUntil:'networkidle'});
await p.click('#go'); await p.waitForTimeout(2500);
const cam = () => p.evaluate(() => { const c = CELL.C3; return c ? c.debug() : null; });
console.log('before', await cam());
await p.mouse.move(500, 400); await p.mouse.down(); for (let i = 0; i < 30; i++) { await p.mouse.move(500 + i*12, 400); await p.waitForTimeout(16); } await p.mouse.up();
await p.waitForTimeout(500); console.log('after drag', await cam());
await p.mouse.move(500, 400); for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, -200); await p.waitForTimeout(60); }
await p.waitForTimeout(800); console.log('after wheel', await cam());
const top = await p.evaluate(() => { const e = document.elementFromPoint(500, 400); return e.tagName + '#' + e.id + '.' + e.className; }); console.log('element under mouse:', top);
await b.close();
