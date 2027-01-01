#!/usr/bin/env node
// Serves a folder while you work on it, to this computer only.   node serve.mjs <folder> [port]
// It can send a part of a file. Without that a film on the page stands still when look.mjs films it, and an iPhone doesn't play it at all.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.'), types = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', txt: 'text/plain', md: 'text/plain', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', ico: 'image/x-icon', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mp3: 'audio/mpeg', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', wasm: 'application/wasm', glb: 'model/gltf-binary' };
if (!fs.existsSync(root)) { console.error('No such folder: ' + root); process.exit(1); }

http.createServer((req, res) => {
  const no = (code, head) => { res.writeHead(code, head); res.end(String(code)); };
  let file; const at = new URL(req.url, 'http://x').pathname; try { file = path.join(root, decodeURIComponent(at)); } catch { return no(400); }
  if (file !== root && !file.startsWith(root.endsWith(path.sep) ? root : root + path.sep)) return no(403);
  let s = fs.statSync(file, { throwIfNoEntry: false });
  if (s?.isDirectory()) { if (!at.endsWith('/')) return no(301, { Location: at + '/' }); s = fs.statSync(file = path.join(file, 'index.html'), { throwIfNoEntry: false }); }
  if (!s?.isFile()) return no(404);
  const type = types[path.extname(file).slice(1).toLowerCase()] ?? 'application/octet-stream', part = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? ''), asked = part && (part[1] || part[2]);
  const from = !asked ? 0 : part[1] ? +part[1] : Math.max(0, s.size - part[2]), to = asked && part[1] && part[2] ? Math.min(+part[2], s.size - 1) : s.size - 1;
  if (asked && from > to) return no(416, { 'Content-Range': `bytes */${s.size}` });
  res.writeHead(asked ? 206 : 200, { 'Content-Type': type + (/^text|json/.test(type) ? '; charset=utf-8' : ''), 'Content-Length': to - from + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store', ...(asked && { 'Content-Range': `bytes ${from}-${to}/${s.size}` }) });
  if (req.method === 'HEAD' || !s.size) return res.end();
  fs.createReadStream(file, { start: from, end: to }).on('error', () => res.destroy()).pipe(res);
}).on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${process.argv[3]} is taken. Give another one.` : e.message); process.exit(1); })
  .listen(+(process.argv[3] || 0), '127.0.0.1', function () { console.log(`${root} is at http://localhost:${this.address().port}/`); });
