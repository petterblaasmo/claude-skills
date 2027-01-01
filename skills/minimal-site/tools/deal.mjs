#!/usr/bin/env node
// Draws the first designs by lot. Asked for an idea, every chat gets the same one. Chance doesn't.
//
//   node deal.mjs [12] --from jesper,pacome,brandon [--add mine.md] [--not "coil, paper"] [--into deal] [--seed 7]
//   node deal.mjs --pick 3,7,11      one of these, only when the user has said that they are away
//
// --from: sites in references.md, by a piece of their name. Without it: all of them.
// --add:  a table of your own with the same columns, for sites that aren't there.
// --not:  words. Nothing that holds one of them is dealt. Put everything the user has turned down here.
// --into: a folder. It gets a small working site, kit/start, with these designs as empty ones in designs.js, for you to draw.
// Every design gets three parts from three different sites, so that it is related to what they love and nobody can name it,
// and the rest from the lists below. Nothing in a list comes back before all of it has been used, and a site's body comes at most twice in twelve.
import fs from 'node:fs';
import path from 'node:path';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const lists = {
  body: ['one row', 'one column', 'two rows that pass each other', 'a ring, seen from outside', 'a ring, seen from inside', 'a coil', 'a stack that goes away from you, seen a little from above', 'a sheet of rows and columns, larger than the window', 'a fan with its point outside the window', 'two walls with a passage between them', 'a wheel with its hub outside the window', 'leaves on one spine', 'pictures of unlike size that share their edges', 'narrow slices, one of them opening to its full width', 'a turning column with a picture on each face', 'one wide band with no gaps, a single long picture'],
  way: ['dead straight, cut by both sides of the window', 'on a slope, from corner to corner', 'along a large arc with its centre far outside', 'along an S', 'comes from far off and passes close to you', 'starts close to you and runs away to a point', 'stands on the foot of the window', 'hangs from the top of the window', 'against one side, the rest of the window empty', 'round the edge of the window, the middle empty', 'fills everything, cut on all four sides', 'along a line taken from the subject itself'],
  hand: ['slides it past', 'turns it', 'brings it towards you, and past', 'lifts it', 'opens it at one place and closes it behind', 'tips it, from lying down to standing up', 'sends a push through it, each picture a little after the one before', 'moves your eye along it while it lies still'],
  size: ['the front one 20% of the width, a dozen in view', 'the front one 30%, six or seven in view', 'the front one 45%, three to five in view', 'the front one 60%, two more in view', 'the front one 85%, slivers of the others', 'the front one as tall as the window'],
  near: ['it is larger', 'it is in the light', 'it is the only sharp one', 'it faces you, the others stand at an angle', 'it steps out of the line', 'the others make room for it', 'nothing, they are all alike'],
  light: ['bare paper', 'black, lit by the pictures alone', 'a dark room with one lamp that stands still', 'a floor it stands on', 'the colour of the nearest picture, everywhere', 'light at one end and dark at the other', 'daylight from one side, and a soft shadow'],
  words: ['on the pictures', 'along an edge that stays straight', 'one list in a corner, which is also the index', 'in the four corners', 'in columns across the top', 'one name at a time, in a place that never moves', 'in the gaps between the pictures'],
};

const args = process.argv.slice(2), opt = {}; let count = 12;
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? opt[args[i].slice(2)] = args[++i] : count = +args[i];
const words = t => (t || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
let state = +opt.seed || 0; // with a seed the same deal comes again
const roll = n => { if (!opt.seed) return randomInt(n); state = (state + 0x6d2b79f5) | 0; let t = Math.imul(state ^ state >>> 15, 1 | state); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; };
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = roll(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

if (opt.pick) { const a = words(opt.pick); console.log(a[roll(a.length)]); process.exit(); }

const table = file => { // rows of a markdown table, as { site, body, way, … }
  const rows = fs.readFileSync(file, 'utf8').split('\n').filter(l => l.startsWith('|')).map(l => l.split('|').slice(1, -1).map(x => x.trim())), head = rows[0]?.map(x => x.toLowerCase()) ?? [];
  return rows.slice(2).map(r => ({ url: r[0].match(/\((https?:[^)]+)\)/)?.[1] ?? 'https://' + r[0], ...Object.fromEntries(r.map((x, i) => [head[i], x.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')])) }));
};
const from = words(opt.from), no = words(opt.not), fine = x => x && x !== '—' && x[0] !== '(' && !no.some(n => x.toLowerCase().includes(n));
const sites = [...table(new URL('../references.md', import.meta.url)).filter(s => !from.length || from.some(f => s.site.includes(f))), ...(opt.add ? table(opt.add) : [])];
if (!sites.length) { console.error('No such site in references.md: ' + opt.from); process.exit(1); }

const keys = Object.keys(lists), decks = {}, dealt = [], used = {}, often = (k, s) => (used[k + s.site] ?? 0) >= Math.ceil(count / (k === 'body' ? 6 : 4)), draw = (k, all) => { const d = decks[k]?.length ? decks[k] : decks[k] = shuffle(all); return d.pop(); };
for (let n = 1; n <= count; n++) {
  const out = {}, free = shuffle(keys); // the body comes from a loved site every other time
  if (n % 2) free.sort((a, b) => (b === 'body') - (a === 'body')); else free.sort((a, b) => (a === 'body') - (b === 'body'));
  for (const s of shuffle(sites).slice(0, 3)) { const k = free.find(k => !out[k] && fine(s[k]) && !often(k, s)); if (k) { out[k] = `${s[k]}  (${s.site})`; used[k + s.site] = (used[k + s.site] ?? 0) + 1; } }
  for (const k of keys) out[k] ??= draw(k, lists[k].filter(fine)) ?? '—';
  dealt.push(out); console.log(`\n${n}`); for (const k of keys) console.log(`   ${k.padEnd(6)} ${out[k]}`);
}

if (opt.into) {
  const to = path.resolve(opt.into), kit = new URL('../kit/', import.meta.url), here = f => path.join(to, f); fs.mkdirSync(to, { recursive: true });
  if (fs.existsSync(here('designs.js'))) { console.error(`\n${here('designs.js')} is there already. Nothing is written.`); process.exit(1); }
  for (const f of ['stage.js', 'start/index.html', 'start/start.js', 'start/start.css', 'start/works.js']) fs.writeFileSync(here(path.basename(f)), fs.readFileSync(new URL(f, kit), 'utf8').replace("'../stage.js'", "'./stage.js'"));
  // What is settled by the words alone is filled in. The drawing isn't.
  const has = (x, ...a) => a.some(w => x.includes(w)), parts = ({ light: l, words: w }) => [has(l, 'black', 'dark', 'cinema') ? "ground: '#080808', ink: '#f4f3f0'" : l.startsWith('the colour') ? "ground: w => w.colour, ink: w => w.ink" : `ground: '${has(l, 'white') ? '#fff' : has(l, 'grey') ? '#dcdcda' : '#f1f0ec'}', ink: '#111'`, `words: '${has(w, 'list') ? 'list' : has(w, 'one name', 'huge') ? 'one' : has(w, 'column', 'capitals', 'edge') ? 'columns' : 'corners'}'`, ...(has(w, 'one name', 'huge') ? ['caption: false'] : w === 'on the pictures' || has(w, 'on the card') ? ['caption: { off: [14, -30] }'] : [])].join(', ');
  const top = fs.readFileSync(new URL('start/designs.js', kit), 'utf8').split('export default')[0].replace("'../stage.js'", "'./stage.js'");
  fs.writeFileSync(here('designs.js'), top + 'export default {\n' + dealt.map((o, i) => `${keys.map(k => `  // ${k.padEnd(6)} ${o[k]}`).join('\n')}\n  ${i + 1}: { ${parts(o)},\n    // not drawn yet: size, travel, place, eye, light …\n  },\n`).join('\n') + '};\n');
  const tool = f => `node "${fileURLToPath(new URL(f, import.meta.url))}"`, look = tool('look.mjs'), size = '--size <the user\'s window, 1440x900>', port = 8001 + randomInt(900);
  console.log(`
${count} empty designs are in ${here('designs.js')}. The rest of the site there works already: opening, next, close, About, keys, phone.
Now: 1. See what you are up against, and use them yourself. One that waits behind a button needs a picture of its own (look.mjs still, with --do "click:… wait:5000"):
        ${look} board loved.jpg ${sites.slice(0, 4).map(s => s.url).join(' ')} --wait 8000 --cols 2 ${size}
     2. The user's pictures and words into works.js and index.html. Draw all ${count} in designs.js, as they were dealt, a few lines each. Serve the folder, and look at them all. An empty one says so on the board:
        ${tool('serve.mjs')} "${to}" ${port}
        ${look} board all.jpg "http://localhost:${port}/?v={1-${count}}" ${size}
     3. Work on the best bodies, and mend what is broken in four to six of different kinds. Film them (look.mjs movie), number them (look.mjs choose), and show the user.
     4. Ask which number, and end your turn. Finish none of them before they have answered.`);
}
