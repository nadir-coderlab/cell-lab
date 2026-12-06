// Record the film: drive the live page with a visible cursor and grab every frame Chrome paints (CDP screencast).
// node film.mjs [url] [outdir]  ->  outdir/frames/*.jpg, outdir/frames.txt (ffmpeg concat), outdir/sfx.json
import { chromium } from 'playwright';
import fs from 'fs';
const url = process.argv[2] || 'http://localhost:8765/';
const out = process.argv[3] || '../work/film';
const W = 1080, H = 1350;
fs.rmSync(out + '/frames', {recursive:true, force:true}); fs.mkdirSync(out + '/frames', {recursive:true});

const b = await chromium.launch({channel:'chrome', args:['--autoplay-policy=no-user-gesture-required','--use-angle=metal','--enable-gpu']});
const p = await b.newPage({viewport:{width:W, height:H}, deviceScaleFactor:1});
await p.goto(url + '?film=1#0', {waitUntil:'networkidle'});
await p.addStyleTag({content:`
 #cur{position:fixed;left:0;top:0;width:34px;height:34px;z-index:99;pointer-events:none;transform:translate(-200px,-200px)}
 #cur svg{width:34px;height:34px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.6))}
 #cur i{position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;border:3px solid #f5c451;opacity:0}
 #cur.clk i{animation:clk .45s ease-out}
 @keyframes clk{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.5);opacity:0}}`});
await p.evaluate(() => {
  const c = document.createElement('div'); c.id = 'cur';
  c.innerHTML = '<i></i><svg viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  document.body.appendChild(c);
  addEventListener('mousemove', e => c.style.transform = `translate(${e.clientX-4}px,${e.clientY-3}px)`, true);
  addEventListener('mousedown', () => { c.classList.remove('clk'); void c.offsetWidth; c.classList.add('clk'); }, true);
});
await p.waitForTimeout(1500);

// ---- recorder
const cdp = await p.context().newCDPSession(p);
const frames = [];
cdp.on('Page.screencastFrame', async f => {
  const name = `frames/${String(frames.length).padStart(5,'0')}.jpg`;
  fs.writeFileSync(`${out}/${name}`, Buffer.from(f.data, 'base64')); frames.push({t: f.metadata.timestamp, name});
  cdp.send('Page.screencastFrameAck', {sessionId: f.sessionId}).catch(() => {});
});
const clock0 = await p.evaluate(() => [Date.now(), performance.now()]);
await cdp.send('Page.startScreencast', {format:'jpeg', quality:92, maxWidth:W, maxHeight:H, everyNthFrame:1});
const tStart = Date.now() / 1000;

// ---- cursor helpers
let cx = W*.7, cy = H*.55;
const ease = t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2)/2;
async function glide(x, y, ms = 700){
  const x0 = cx, y0 = cy, n = Math.max(2, Math.round(ms/16));
  for(let i = 1; i <= n; i++){ const k = ease(i/n); await p.mouse.move(x0 + (x-x0)*k, y0 + (y-y0)*k); await p.waitForTimeout(16); }
  cx = x; cy = y;
}
const wait = ms => p.waitForTimeout(ms);
async function click(x, y, ms){ await glide(x, y, ms); await wait(120); await p.mouse.down(); await wait(70); await p.mouse.up(); }
const SPOT = {nucleus:[31,31],mito:[46,75],golgi:[70,46],membrane:[16,78],lysosome:[33.5,74],rer:[24,49],ribosome:[42.5,58.3]};
async function hot(id, ms = 800){ const [x, y] = await p.evaluate(a => CELL.scr(a[0], a[1]), SPOT[id]); await click(x, y, ms); }
async function pill(i){ const r = await p.evaluate(i => { const e = document.querySelectorAll('.pill')[i]; e.scrollIntoView({inline:'center', block:'nearest'}); const b = e.getBoundingClientRect(); return [b.left + b.width/2, b.top + b.height/2]; }, i);
  await wait(250); const r2 = await p.evaluate(i => { const b = document.querySelectorAll('.pill')[i].getBoundingClientRect(); return [b.left + b.width/2, b.top + b.height/2]; }, i);
  await click(r2[0], r2[1], 650); }
async function drag(x0, y0, path){ await glide(x0, y0, 600); await p.mouse.down(); for(const [x, y, ms] of path) await glide(x, y, ms); await p.mouse.up(); }

// ---- the tour (~60 s after the speed-up)
await p.mouse.move(cx, cy);
await wait(1800);
await hot('nucleus'); await wait(2000);
await hot('mito'); await wait(1800);
await pill(1); await wait(2600);                       // the 3D model
await p.evaluate(() => CELL.C3?.setAuto(false));
await drag(W*.62, H*.32, [[W*.22, H*.34, 1700], [W*.7, H*.24, 1700], [W*.45, H*.36, 900]]);
await wait(600);
{ const b = await p.evaluate(() => { const e = document.querySelector('.seg button[data-m=plant]'); e.scrollIntoView({block:'center'}); const r = e.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; });
  if (b[1] < H) await click(b[0], b[1], 700); else await p.evaluate(() => document.querySelector('.seg button[data-m=plant]').click()); }
await wait(1600);
await drag(W*.3, H*.3, [[W*.75, H*.3, 1900]]);
await wait(1500);
await p.evaluate(() => window.scrollTo(0, 0));
await pill(3); await wait(2600);                       // nucleus close-up
await pill(5); await wait(2600);                       // protein journey
await hot('golgi', 600); await wait(2000);
await pill(6); await wait(2600);                       // mitochondria
await pill(8); await wait(1400);                       // animal vs plant
{ const [dx, dy] = await p.evaluate(() => CELL.divScreen()); await drag(dx, dy, [[W*.22, dy, 1100], [W*.78, dy, 1500], [W*.5, dy, 700]]); }
await wait(1200);
await pill(9); await wait(1300);                       // organelle map
{ const [dx, dy] = await p.evaluate(() => CELL.divScreen()); await drag(dx, dy, [[W*.75, dy, 1100], [W*.45, dy, 900]]); }
await wait(1200);
await pill(10); await wait(1400);                      // chemistry
{ const r = await p.evaluate(() => [...document.querySelectorAll('.lg')].map(e => { const b = e.getBoundingClientRect(); return [b.left + b.width*.6, b.top + b.height/2]; }));
  if (r[1][1] < H) { await click(r[1][0], r[1][1], 700); await wait(1700); }
  if (r[2][1] < H) { await click(r[2][0], r[2][1], 500); await wait(1700); } }
await pill(11); await wait(1200);                      // micro to nano
{ const s = await p.evaluate(() => { const b = document.querySelector('#sl').getBoundingClientRect(); return [b.left, b.right, b.top + b.height/2]; });
  await drag(s[1] - 4, s[2], [[s[0] + (s[1]-s[0])*.62, s[2], 1500], [s[0] + (s[1]-s[0])*.3, s[2], 1500], [s[0] + 3, s[2], 1300]]); }
await wait(1600);
await pill(12); await wait(1300);                      // quiz
await hot('nucleus', 700); await wait(1700);
await hot('mito', 700); await wait(1700);
await hot('golgi', 700); await wait(1700);
await pill(0); await wait(2600);
await glide(W*.5, H*1.2, 900); await wait(600);

await cdp.send('Page.stopScreencast');
const sfx = await p.evaluate(() => CELL.sfxLog.map(([t, k]) => [t, k]));
await b.close();

// ---- write frames + an ffmpeg concat list with each frame's real duration
const t0 = frames[0].t;
let list = 'ffconcat version 1.0\n';
frames.forEach((f, i) => {
  const name = f.name;
  const d = (i < frames.length - 1 ? frames[i+1].t : f.t + 1/30) - f.t;
  list += `file '${name}'\nduration ${Math.max(0.001, d).toFixed(4)}\n`;
});
list += `file 'frames/${String(frames.length-1).padStart(5,'0')}.jpg'\n`;
fs.writeFileSync(`${out}/frames.txt`, list);
// page clock -> film clock: performance.now at clock0[1] was wall clock0[0]
const ev = sfx.map(([t, k]) => [((clock0[0] + (t - clock0[1]))/1000) - t0, k]).filter(e => e[0] >= 0);
fs.writeFileSync(`${out}/sfx.json`, JSON.stringify({duration: frames[frames.length-1].t - t0, events: ev}));
console.log('frames', frames.length, 'seconds', (frames[frames.length-1].t - t0).toFixed(1), 'sfx', ev.length);
