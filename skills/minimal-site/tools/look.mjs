#!/usr/bin/env node
// See a page the way a visitor does, without a window on the screen. Needs playwright or playwright-core, and Chrome, Edge or a Chromium from Playwright.
//
//   node look.mjs still <url> <out.jpg> [--size 1440x900] [--scale 1] [--wait 3500] [--do "..."] [--phone] [--dark] [--webkit]
//   node look.mjs film  <url> <out.jpg> [--do "wheel:600"] [--from 0] [--ms 1500] [--frames 12] [--cols 4] [--size 1440x900] [--wait 3500] [--first "..."]
//   node look.mjs movie <url> <out.mp4> --do "wait:900 wheel:900,800 wait:900 click:700,450 wait:1200 key:Escape wait:900" [--size 1440x900]
//   node look.mjs board <out.jpg> <url> <url> [...] [--do "wheel:900,300"] [--cols 4] [--size 1440x900] [--wait 3500]
//   node look.mjs side  <out.jpg> <a.jpg> <b.jpg> [...] [--height 700]
//   node look.mjs choose <out.mp4> <a.mp4> <b.mp4> [...] [--names "one, two"] [--secs 13]
//
// choose puts films from movie one after the other, each with its number in a bar under the picture, and makes one picture of them all beside it.
// Send both to whoever has to choose. Film them all with the same --do, so that the pages differ and the hand doesn't.
// movie is a real film, 60 frames a second, from the moment the page comes in. It needs ffmpeg, or ffmpeg-static from npm. The page's clock, its CSS and its films are moved
// one frame at a time, so it is smooth on a slow machine too. Show this to whoever has to choose: a still says nothing about how a page moves.
// board puts many pages on one sheet, each at rest and caught in the middle of --do. Use it to look at variants side by side. "http://localhost:8000/?v={1-12}" is all twelve.
// film lays the frames of one movement out on one sheet, each with its time in ms. Use --do load to film the page coming in.
// --from starts the sheet that many ms into the movement. Frames in a row from its fastest moment: --from 200 --ms 320 --frames 8
// Steps, separated by spaces: wheel:600  move:700,450  click:700,450  drag:900,300,500,340  key:Escape  wait:500
// A last number says how many ms it takes: wheel:900,800  move:700,450,600. move and click also take a CSS selector, with single quotes in it: click:a[href='#/about']
// --first runs steps before the film starts, for example opening a page before filming how it closes.
import { createRequire } from 'node:module';
import { execFileSync, execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2), opt = {}, plain = [];
for (let i = 0; i < args.length; i++) {
  if (!args[i].startsWith('--')) { plain.push(args[i]); continue; }
  const k = args[i].slice(2), flag = ['phone', 'dark', 'webkit'].includes(k);
  opt[k] = flag ? true : args[++i];
}
const [mode, ...rest] = plain;
if (!['still', 'film', 'movie', 'board', 'side', 'choose'].includes(mode)) { console.error(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 20).join('\n')); process.exit(1); }

const from = [process.cwd() + '/', path.dirname(process.argv[1]) + '/']; try { from.push(execSync('npm root -g', { encoding: 'utf8' }).trim() + '/'); } catch {}
const get = (...names) => { for (const f of from) for (const m of names) { try { return createRequire(f + 'x.js')(m); } catch {} } };
const without = what => { console.error(`No ${what} here. Run in this folder: ${process.platform === 'win32' ? 'npm.cmd' : 'npm'} i --no-save playwright-core ffmpeg-static`); process.exit(1); }; // both at once: a second --no-save takes the first away
const pw = get('playwright', 'playwright-core') ?? without('playwright');
const ffmpeg = () => {
  const own = get('ffmpeg-static'); for (const f of ['ffmpeg', own]) { if (f) try { execFileSync(f, ['-version'], { stdio: 'ignore' }); return f; } catch {} }
  if (own) { console.error(`ffmpeg-static is here, but not the program itself: npm 12 doesn't fetch it. Run: node "${path.join(path.dirname(own), 'install.js')}"`); process.exit(1); } without('ffmpeg');
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [w, h] = (opt.size || (opt.phone ? '402x714' : '1440x900')).split('x').map(Number); // 402 x 714: what Safari's bars leave of an iPhone 18 Pro's 402 x 874
const flags = [...(mode === 'movie' ? ['--disable-smooth-scrolling'] : []), '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])];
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

// One hand for every mode. pace(ms) lets that much time pass: by waiting, or in a movie by taking the next frame.
// It is on the page from the first step: some sites don't answer the wheel before a pointer has been there.
const act = async (page, steps, pace = sleep) => {
  if (!page.hand) { page.hand = [w * .8, h * .2]; if (steps && !opt.phone) await page.mouse.move(...page.hand); }
  const spread = async (ms, f) => { const n = Math.max(1, Math.round(ms / 16.7)); for (let i = 1; i <= n; i++) { await f(i / n, (i - 1) / n); await pace(16.7); } };
  const ease = t => t * t * (3 - 2 * t), go = (to, ms) => { const a = page.hand; return spread(ms, t => page.mouse.move(...page.hand = a.map((x, i) => x + (to[i] - x) * ease(t)))); };
  for (const s of (steps || '').match(/(?:[^\s"]|"[^"]*")+/g) ?? []) {
    const k = s.split(':')[0], v = s.slice(k.length + 1), n = v.split(',').map(Number), named = v && n.some(Number.isNaN);
    const spot = async () => { if (!named) return n.slice(0, 2); const r = await page.locator(v).first().boundingBox(); if (!r) throw new Error('Not on the page: ' + v); return [r.x + r.width / 2, r.y + r.height / 2]; };
    if (k === 'wait') await pace(n[0]);
    else if (k === 'move') await go(await spot(), (!named && n[2]) || 250);
    else if (k === 'click') { if (v) await go(await spot(), (!named && n[2]) || 250); await page.mouse.down(); await pace(50); await page.mouse.up(); }
    else if (k === 'key') await page.keyboard.press(v);
    else if (k === 'wheel') await spread(n[1] || 110, (t, was) => page.mouse.wheel(0, n[0] * (Math.cos(Math.PI * was) - Math.cos(Math.PI * t)) / 2));
    else if (k === 'drag') { await go(n.slice(0, 2), 250); await page.mouse.down(); await spread(n[4] || 300, t => page.mouse.move(...page.hand = [n[0] + (n[2] - n[0]) * t, n[1] + (n[3] - n[1]) * t])); await page.mouse.up(); }
    else throw new Error('Unknown step: ' + s);
  }
};
// In a movie the page's time stands still between frames. This runs in the page.
const hold = () => {
  const q = new Map(), seen = new WeakMap(), P = HTMLMediaElement.prototype, pause = P.pause; let id = 0;
  window.requestAnimationFrame = f => { q.set(++id, f); return id; }; window.cancelAnimationFrame = i => q.delete(i);
  P.play = function () { this.goes = true; return Promise.resolve(); }; P.pause = function () { this.goes = false; pause.call(this); };
  window.nextFrame = async (ms, x, y) => {
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline || a.playState === 'finished') continue;
      if (!seen.has(a)) { a.pause(); seen.set(a, 0); }
      const at = seen.get(a) + ms, end = a.effect.getComputedTiming().endTime; seen.set(a, at); if (at > end - .01) a.finish(); else a.currentTime = at;
    }
    for (const v of document.querySelectorAll('video')) {
      if (!v.paused) { v.goes = true; pause.call(v); } if (!v.goes || v.readyState < 2) continue;
      await new Promise(r => { for (const e of ['seeked', 'error', 'emptied']) v.addEventListener(e, r, { once: true }); v.currentTime = (v.currentTime + ms / 1000) % (v.duration || 1); });
    }
    const now = performance.now(), due = [...q.values()]; q.clear(); for (const f of due) f(now);
    let c = document.getElementById('the-hand'); if (!c) { c = document.createElement('div'); c.id = 'the-hand'; c.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none'; c.innerHTML = '<svg width="20" height="28" viewBox="0 0 22 30"><path d="M2 2v21l5-5 3.400 8 3.600-1.500L10.600 17H18z" fill="#000" stroke="#fff" stroke-width="1.6"/></svg>'; document.documentElement.append(c); }
    c.style.transform = `translate(${x}px,${y}px)`;
  };
};
const sheet = async (out, cells, cols, cw, text = 12) => {
  const page = await b.newPage({ viewport: { width: cols * cw + (cols + 1) * 6, height: 100 } });
  await page.setContent(`<style>body{margin:0;padding:6px;background:#444;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:6px}figure{margin:0}figcaption{font:${text}px/1.5 sans-serif;color:#fff;overflow:hidden;white-space:nowrap}img{display:block;width:100%}</style>${cells.map(([name, data]) => `<figure><figcaption>${name}</figcaption><img src="data:image/jpeg;base64,${data}"></figure>`).join('')}`);
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); save(out, await page.screenshot({ type: 'jpeg', quality: 84, fullPage: true }));
};

const bin = ['movie', 'choose'].includes(mode) && ffmpeg();
const b = await launch();
try {
  if (mode === 'side') {
    const [out, ...files] = rest, H = +(opt.height || 700), page = await b.newPage({ viewport: { width: 1600, height: H } });
    const src = files.map(f => `<img src="data:image/${/png$/i.test(f) ? 'png' : 'jpeg'};base64,${fs.readFileSync(f).toString('base64')}" height="${H}">`).join('');
    await page.setContent(`<style>body{margin:0;background:#444;display:inline-flex;gap:12px}img{display:block}</style>${src}`);
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    save(out, await page.locator('body').screenshot({ type: 'jpeg', quality: 86 }));
  } else if (mode === 'choose') {
    const [out, ...films] = rest, names = (opt.names || '').split(',').map(x => x.trim()), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'look-')), page = await b.newPage({ viewport: { width: 1600, height: 72 } }), cells = [];
    const ff = (...a) => { try { execFileSync(bin, ['-v', 'error', '-y', ...a]); } catch (e) { console.error(e.message); process.exit(1); } };
    for (const [i, f] of films.entries()) {
      const n = i + 1, at = x => path.join(dir, n + x);
      await page.setContent(`<body style="margin:0;padding:0 24px;background:#2b2b2b;color:#fff;font:24px/72px sans-serif"><b style="font-size:36px;margin-right:18px">${n}</b>${names[i] || ''}</body>`); await page.screenshot({ path: at('.png') });
      ff('-i', f, '-i', at('.png'), '-filter_complex', `[0:v]trim=0:${+(opt.secs || 13)},setpts=PTS-STARTPTS,scale=1600:-2,setsar=1[v];[v][1:v]vstack,format=yuv420p`, '-r', '60', '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', at('.mp4'));
      for (const t of ['2.4', '1', '0']) if (!fs.statSync(at('.jpg'), { throwIfNoEntry: false })?.size) { try { execFileSync(bin, ['-v', 'quiet', '-y', '-ss', t, '-i', f, '-frames:v', '1', '-q:v', '2', at('.jpg')]); } catch {} } cells.push([`<b>${n}</b> ${names[i] || ''}`, fs.readFileSync(at('.jpg')).toString('base64')]);
    }
    fs.writeFileSync(path.join(dir, 'all.txt'), films.map((_, i) => `file '${i + 1}.mp4'`).join('\n')); fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    ff('-f', 'concat', '-safe', '0', '-i', path.join(dir, 'all.txt'), '-c', 'copy', '-movflags', '+faststart', out); fs.rmSync(dir, { recursive: true }); console.log(path.resolve(out));
    await sheet(out.replace(/\.\w+$/, '') + '.jpg', cells, 2, 1000, 30);
    console.log('Show the user both now, and ask which number. Then end your turn. Finish none of them before they have answered.');
  } else {
    const errors = [], context = () => b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(opt.scale || (opt.phone ? 2 : 1)), hasTouch: !!opt.phone, isMobile: !!opt.phone && !opt.webkit, colorScheme: opt.dark ? 'dark' : 'light' });
    const open = async () => { const page = await (await context()).newPage(); page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { const at = m.location().url || ''; if (m.type() === 'error' && !/favicon/.test(at)) errors.push(m.text() + (at ? ' ' + at : '')); }); return page; };
    if (mode === 'board') {
      const [out, ...given] = rest, urls = given.flatMap(u => { const m = u.match(/\{(\d+)-(\d+)\}/); return m ? Array.from({ length: m[2] - m[1] + 1 }, (_, i) => u.replace(m[0], +m[1] + i)) : u; }), cells = [], todo = urls.map((u, i) => [u, i]), cols = +(opt.cols || 4);
      const work = async () => { for (let t; (t = todo.shift());) { const [u, i] = t, page = await open(), shot = async () => (await page.screenshot({ type: 'jpeg', quality: 88 })).toString('base64'); await page.goto(u, { waitUntil: 'load' }); await sleep(+(opt.wait || 3500)); const name = `${i + 1}. ${u.replace(/^https?:\/\/((localhost|127\.0\.0\.1)(:\d+)?)?/, '')}`; cells[i * 2] = [name, await shot()]; await act(page, opt.do || 'wheel:900,300'); cells[i * 2 + 1] = [name + ', moving', await shot()]; await page.context().close(); } };
      if (opt.webkit) await work(); else await Promise.all([work(), work(), work(), work()]);
      await sheet(out, cells, cols, Math.min(w, Math.round(2400 / cols)));
    } else if (mode === 'movie') {
      if (opt.webkit) throw new Error('movie needs Chrome or another Chromium. Use still with --webkit to check Safari.');
      const [url, out] = rest, page = await open(), T = 1000 / 60, t0 = Date.now(); let n = 0, left = 0; fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
      await page.clock.install({ time: 0 }); await page.clock.pauseAt(1000); await page.addInitScript(hold); await page.goto(url, { waitUntil: 'networkidle' });
      const cdp = await page.context().newCDPSession(page), ff = spawn(bin, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '60', '-i', '-', '-vf', "scale='min(1600,iw)':-2", '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
      const pace = async ms => { for (left += ms; left >= T * .5; left -= T) {
        await page.clock.runFor(T); await page.evaluate(([t, x, y]) => nextFrame(t, x, y), [T, ...page.hand]);
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true }); if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); n++;
      } };
      await act(page, opt.do || 'wait:1500 wheel:900,800 wait:1500', pace); ff.stdin.end(); await new Promise(r => ff.on('close', r));
      console.log(path.resolve(out)); console.log(`${n} frames, ${(n / 60).toFixed(1)} s, made in ${Math.round((Date.now() - t0) / 1000)} s`);
    } else {
      const [url, out] = rest, page = await open(), load = opt.do === 'load';
      if (!load) { await page.goto(url, { waitUntil: 'load' }); await sleep(+(opt.wait || 3500)); await act(page, opt.first); }
      if (mode === 'still') { await act(page, opt.do); if (opt.do) await sleep(900); save(out, await page.screenshot({ type: 'jpeg', quality: 88 })); }
      else {
        if (opt.webkit) throw new Error('film needs Chrome or another Chromium. Use still with --webkit to check Safari.');
        const cdp = await page.context().newCDPSession(page), got = [];
        cdp.on('Page.screencastFrame', f => { got.push([f.metadata.timestamp * 1000, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
        await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: w, maxHeight: h }); await sleep(120);
        const t0 = Date.now(), ms = +(opt.ms || (load ? 4000 : 1500));
        if (load) await page.goto(url, { waitUntil: 'commit' }); else await act(page, opt.do || 'wheel:600');
        await sleep(Math.max(0, ms - (Date.now() - t0))); await cdp.send('Page.stopScreencast');
        const n = +(opt.frames || 12), from = +(opt.from || 0), cols = +(opt.cols || 4);
        await sheet(out, Array.from({ length: n }, (_, i) => { const at = from + i * (ms - from) / (n - 1); let f = got[0]; for (const g of got) if (g[0] - t0 <= at) f = g; return [`${Math.round(at)} ms`, f[1]]; }), cols, Math.min(w, Math.round(2000 / cols)));
        console.log(`${got.length} frames caught in ${ms} ms`);
      }
    }
    if (errors.length) console.log('Errors on the page:\n' + [...new Set(errors)].slice(0, 8).join('\n'));
  }
} finally { await b.close(); }
