// A whole small site on stage.js: front page, open work, next, previous, close, About, Back, keys, phone.
// The works are in works.js and the front pages in designs.js. This file is the wiring between them.
import { stage, path, body, mix, clamp } from '../stage.js';
import { works } from './works.js';
import designs from './designs.js';

const v = new URLSearchParams(location.search).get('v') ?? Object.keys(designs)[0], d = designs[v];
if (!d?.place) { document.body.innerHTML = `<h1 style="position:fixed;inset:0;display:grid;place-items:center">${v} is not drawn yet</h1>`; throw new Error(v + ' is not drawn yet'); }
const $ = q => document.querySelector(q), page = document.body.dataset, at = i => works[((i % works.length) + works.length) % works.length];
$('#index').innerHTML = works.map(w => `<li><a href="#/${w.id}"><img src="${w.src}" alt="">${w.name}</a></li>`).join('');

// The front page: the design, or on a phone its own version of it. [x, y, z] in window widths, 0 0 0 is where the front picture stands, z towards you.
// On a phone the row fills what the words leave: 72 px at the top, the names at the foot however many they are, and 34 px for the name under the picture.
const fit = () => { const foot = $('#index').getBoundingClientRect().top - 34; return body({ rest: path([[-3, 0, 0], [0, 0, 0], [3, 0, 0]]), w: .78, h: Math.min(.98, (foot - 72) / innerWidth), gap: .03, at: [.5, (72 + foot) / 2 / innerHeight] }); };
let tall = d.tall ?? fit(); if (!d.tall) addEventListener('resize', () => { tall = fit(); });
const now = () => innerWidth < 700 ? tall : d;
// What a design leaves out.
const none = { travel: s => now().size(s)[0], eye: s => [s.W / 2, s.H / 2, s.W], light: () => 1, haze: () => 0, blur: () => 0, pic: (c, u, v) => [u, v], floor: s => s.H * 3, shadow: () => [0, 1e5, 0], hold: s => home.travel(s) };
const home = { reach: [3, 4], weight: 6, ...d };
for (const k of ['size', 'place', ...Object.keys(none)]) if (k === 'eye' || d[k] || tall[k]) home[k] = (...a) => (now()[k] ?? none[k])(...a);
Object.defineProperty(home, 'axis', { get: () => now().axis });
const paint = w => { for (const k of ['ground', 'ink']) if (d[k]) document.body.style.setProperty('--' + k, typeof d[k] === 'function' ? d[k](w) : d[k]); };
page.words = d.words ?? 'columns'; paint(works[0]);

// An open work: the same body, where the front picture has become a large flat one and the others stand aside.
// Going to the next, the one that leaves and the one that comes move as one strip, so they never cross.
const large = s => s.phone ? [16, 56, s.W - 32, s.H * .5] : [s.W * .32, 20, s.W * .68 - 20, s.H - 40];
const open = {
  size: (s, c) => { const b = large(s), a = home.size(s), t = c && s.strip?.includes(c.i) ? 0 : clamp(Math.abs(c?.k ?? 0)); return [mix(b[2], a[0], t), mix(b[3], a[1], t)]; },
  place: (c, u, v, s) => { const b = large(s), q = home.place(c, u, v, s), t = clamp(Math.abs(c.k)); if (s.strip?.includes(c.i)) return [b[0] + u * b[2], b[1] + v * b[3] + c.k * (s.H + 20), 0]; return [mix(b[0] + u * b[2], q[0] + Math.sign(c.k) * s.W, t), mix(b[1] + v * b[3], q[1], t), 0]; },
  still: true, reach: [1, 1], weight: 9,
};
const moved = (x, y) => { // the whole front page a bit to the side, with its floor and its shadow
  const slid = f => (c, u, v, s) => { const p = f(c, u, v, s); return [p[0] + x * s.W, p[1] + y * s.H, p[2]]; };
  return { ...home, with: 'home', place: slid(home.place), ...(home.shadow && { shadow: slid(home.shadow) }), ...(home.floor && { floor: s => home.floor(s) + y * s.H }) };
};

// A reload, or Back from another site, comes in at the work you left.
const kept = performance.getEntriesByType('navigation')[0]?.type === 'navigate' ? 0 : +sessionStorage.at || 0; addEventListener('pagehide', () => { if (s) sessionStorage.at = s.at(); });
let front = null;
const s = await stage({
  works, first: 'start', front: kept, scenes: { start: d.start ?? moved(1, 0), home, open, about: d.about ?? moved(0, .55) },
  caption: d.caption === false ? undefined : { html: w => w.name, at: [0, 1], off: [0, 10], show: (c, s) => s.scene === 'home' ? c.m : 1 - c.m, ...d.caption },
  press: c => { s.picked = c.i; location.hash = '#/' + c.work.id; }, step: n => step(n), close: () => { location.hash = '#/'; },
  frame: (cards, s) => { const id = at(s.front).id; if (page.page === 'home' && id !== front) { front = id; paint(at(s.front)); document.querySelectorAll('#index a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#/' + id)); } },
});
if (!s) page.flat = '';

// Addresses decide what is shown, so links, Back and a reload all work. On a real site: one address per work, with the same text in its HTML.
const fill = w => { $('h1').textContent = w.name; $('.kind').textContent = w.kind; $('#open .text').textContent = w.text; };
const step = d => { if (s.scene !== 'open') return s.go(d); const i = s.at() + d; s.picked = i; location.hash = '#/' + at(i).id; };
let keys = false, last; // opened from the list of names: that is where the focus goes back to
const route = () => {
  const id = location.hash.slice(2), n = works.findIndex(w => w.id === id), was = page.page;
  if (n >= 0) {
    if (was !== 'open') keys = !!document.activeElement?.closest('#index'); last = id;
    if (was === 'open') { page.turn = ''; setTimeout(() => { fill(works[n]); delete page.turn; }, 200); } else fill(works[n]);
    page.page = 'open'; s?.to('open', s.picked != null && at(s.picked).id === id ? s.picked : s.find(n), { weight: 9, lag: .02 }); $('h1').focus({ preventScroll: true });
  } else if (id === 'about') { page.page = 'about'; s?.to('about', undefined, { weight: 6, lag: .03 }); }
  else { page.page = 'home'; delete page.turn; s?.to('home', undefined, was === 'start' ? { weight: 3.5, lag: .07 } : { weight: 8 }); }
  if (was === 'open' && n < 0 && keys) setTimeout(() => $(`#index a[href="#/${last}"]`)?.focus({ preventScroll: true }), 60);
  document.title = n >= 0 ? works[n].name + ', Name' : 'Name';
};
addEventListener('hashchange', route);
document.querySelectorAll('[data-step]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); step(+a.dataset.step); }));
route(); Object.assign(window, { s, ready: true }); // for the console and for tests
