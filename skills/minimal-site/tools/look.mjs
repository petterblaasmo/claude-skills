#!/usr/bin/env node
// See a page the way a visitor does, without a window on the screen. Needs playwright or playwright-core, and Chrome, Edge or a Chromium from Playwright.
//
//   node look.mjs still <url> <out.jpg> [--size 1440x900] [--scale 1] [--wait 1500] [--do "..."] [--phone] [--dark] [--webkit]
//   node look.mjs film  <url> <out.jpg> [--do "wheel:600"] [--from 0] [--ms 1500] [--frames 12] [--cols 4] [--size 1440x900] [--wait 1500] [--first "..."]
//   node look.mjs side  <out.jpg> <a.jpg> <b.jpg> [...] [--height 700]
//
// film lays the frames of one movement out on one sheet, each with its time in ms. Use --do load to film the page coming in.
// --from starts the sheet that many ms into the movement. Frames in a row from its fastest moment: --from 200 --ms 320 --frames 8
// Steps, separated by spaces: wheel:600  move:700,450  click:700,450  drag:900,300,500,340  key:Escape  wait:500
// --first runs steps before the film starts, for example opening a page before filming how it closes.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), opt = {}, plain = [];
for (let i = 0; i < args.length; i++) {
  if (!args[i].startsWith('--')) { plain.push(args[i]); continue; }
  const k = args[i].slice(2), flag = ['phone', 'dark', 'webkit'].includes(k);
  opt[k] = flag ? true : args[++i];
}
const [mode, ...rest] = plain;
if (!['still', 'film', 'side'].includes(mode)) { console.error(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 12).join('\n')); process.exit(1); }

const find = () => {
  const from = [process.cwd() + '/', path.dirname(process.argv[1]) + '/'];
  try { from.push(execSync('npm root -g', { encoding: 'utf8' }).trim() + '/'); } catch {}
  for (const f of from) for (const m of ['playwright', 'playwright-core']) { try { return createRequire(f + 'x.js')(m); } catch {} }
  console.error('No playwright here. Run: npm i --no-save playwright-core'); process.exit(1);
};
const pw = find();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [w, h] = (opt.phone ? opt.size || '393x852' : opt.size || '1440x900').split('x').map(Number);
const flags = ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])];
// Any headless Chromium that Playwright has downloaded on this computer, newest first. It can be older than the one this version asks for.
const cached = () => {
  try {
    const root = pw.chromium.executablePath().split(/chromium-\d+/)[0], names = ['chrome-headless-shell', 'headless_shell'].flatMap(n => [n, n + '.exe']);
    return fs.readdirSync(root).filter(d => d.startsWith('chromium_headless_shell-')).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
      .flatMap(d => fs.readdirSync(root + d).flatMap(s => names.map(n => path.join(root, d, s, n)))).filter(f => fs.existsSync(f)).map(executablePath => ({ executablePath }));
  } catch { return []; }
};
const launch = async () => {
  if (opt.webkit) return pw.webkit.launch();
  const why = [];
  for (const o of [{ channel: 'chrome' }, { channel: 'msedge' }, {}, ...cached()]) { try { return await pw.chromium.launch({ ...o, args: flags }); } catch (e) { why.push(e.message.split('\n')[0]); } }
  console.error(['No browser would start. Install Chrome, or run: npx playwright-core install chromium', ...why].join('\n')); process.exit(1);
};
const save = (f, buf) => { fs.mkdirSync(path.dirname(path.resolve(f)), { recursive: true }); fs.writeFileSync(f, buf); console.log(path.resolve(f)); };

const act = async (page, steps) => {
  for (const s of (steps || '').split(/\s+/).filter(Boolean)) {
    const [k, v = ''] = s.split(':'), n = v.split(',').map(Number);
    if (k === 'wait') await sleep(n[0]);
    else if (k === 'move') await page.mouse.move(n[0], n[1], { steps: 14 });
    else if (k === 'click') await page.mouse.click(n[0], n[1]);
    else if (k === 'key') await page.keyboard.press(v);
    else if (k === 'wheel') { const part = [.08, .17, .23, .23, .17, .08, .04]; for (const p of part) { await page.mouse.wheel(0, n[0] * p); await sleep(14); } }
    else if (k === 'drag') { await page.mouse.move(n[0], n[1]); await page.mouse.down(); for (let i = 1; i <= 20; i++) { await page.mouse.move(n[0] + (n[2] - n[0]) * i / 20, n[1] + (n[3] - n[1]) * i / 20); await sleep(14); } await page.mouse.up(); }
    else throw new Error('Unknown step: ' + s);
  }
};

const b = await launch();
try {
  if (mode === 'side') {
    const [out, ...files] = rest, H = +(opt.height || 700), page = await b.newPage({ viewport: { width: 1600, height: H } });
    const src = files.map(f => `<img src="data:image/${/png$/i.test(f) ? 'png' : 'jpeg'};base64,${fs.readFileSync(f).toString('base64')}" height="${H}">`).join('');
    await page.setContent(`<style>body{margin:0;background:#444;display:inline-flex;gap:12px}img{display:block}</style>${src}`);
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    save(out, await page.locator('body').screenshot({ type: 'jpeg', quality: 86 }));
  } else {
    const [url, out] = rest, errors = [];
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(opt.scale || (opt.phone ? 2 : 1)), hasTouch: !!opt.phone, isMobile: !!opt.phone && !opt.webkit, colorScheme: opt.dark ? 'dark' : 'light' });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { const at = m.location().url || ''; if (m.type() === 'error' && !/favicon/.test(at)) errors.push(m.text() + (at ? ' ' + at : '')); });
    const load = opt.do === 'load';
    if (!load) { await page.goto(url, { waitUntil: 'load' }); await sleep(+(opt.wait || 1500)); await act(page, opt.first); }
    if (mode === 'still') { await act(page, opt.do); if (opt.do) await sleep(900); save(out, await page.screenshot({ type: 'jpeg', quality: 88 })); }
    else {
      if (opt.webkit) throw new Error('film needs Chrome or another Chromium. Use still with --webkit to check Safari.');
      const cdp = await ctx.newCDPSession(page), got = [];
      cdp.on('Page.screencastFrame', f => { got.push([f.metadata.timestamp * 1000, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: w, maxHeight: h }); await sleep(120);
      const t0 = Date.now(), ms = +(opt.ms || (load ? 4000 : 1500));
      if (load) await page.goto(url, { waitUntil: 'commit' }); else await act(page, opt.do || 'wheel:600');
      await sleep(Math.max(0, ms - (Date.now() - t0))); await cdp.send('Page.stopScreencast');
      const n = +(opt.frames || 12), from = +(opt.from || 0), cols = +(opt.cols || 4), cw = Math.min(w, Math.round(2000 / cols)), ch = Math.round(cw * h / w);
      const cells = Array.from({ length: n }, (_, i) => { const at = from + i * (ms - from) / (n - 1); let f = got[0]; for (const g of got) if (g[0] - t0 <= at) f = g; return `<figure><figcaption>${Math.round(at)} ms</figcaption><img src="data:image/jpeg;base64,${f[1]}" width="${cw}" height="${ch}"></figure>`; }).join('');
      const sheet = await b.newPage({ viewport: { width: cols * cw + (cols + 1) * 6, height: 100 } });
      await sheet.setContent(`<style>body{margin:0;padding:6px;background:#444;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:6px}figure{margin:0}figcaption{font:12px/18px sans-serif;color:#fff}img{display:block}</style>${cells}`);
      await sheet.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
      save(out, await sheet.screenshot({ type: 'jpeg', quality: 82, fullPage: true })); console.log(`${got.length} frames caught in ${ms} ms`);
    }
    if (errors.length) console.log('Errors on the page:\n' + [...new Set(errors)].slice(0, 8).join('\n'));
  }
} finally { await b.close(); }
