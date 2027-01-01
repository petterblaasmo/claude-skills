// A whole small site on stage.js: front page, open work, next, previous, close, About, Back, keys, phone.
// The body is a flat, straight row ON PURPOSE. It is wiring. Draw your own line (mix.md), and choose your own ground, light and words.
import { stage, path, body, mix, clamp } from '../stage.js';

// 1. The works. Yours: { id, name, kind, text, src: 'pictures/x.jpg', film: 'pictures/x.mp4', at: [.5, .4], zoom: 1 }
//    These pictures are drawn here only so that the folder holds no images.
const draw = (ground, ink, shape) => { const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 900 }), x = c.getContext('2d'); x.fillStyle = ground; x.fillRect(0, 0, 1200, 900); x.fillStyle = ink; x.beginPath(); shape(x); x.fill('evenodd'); return c.toDataURL('image/jpeg', .9); };
const works = [
  ['one', '#c8472b', '#f3d9b1', x => x.arc(600, 450, 250, 0, 7)], ['two', '#d9d9d4', '#1b1b1b', x => x.rect(430, 210, 340, 480)], ['three', '#1f3fd1', '#cfe0ff', x => { x.arc(600, 450, 270, 0, 7); x.arc(600, 450, 150, 0, 7); }],
  ['four', '#16211c', '#e5b84b', x => { x.moveTo(600, 190); x.lineTo(880, 690); x.lineTo(320, 690); }], ['five', '#efe6d8', '#a8324a', x => { x.arc(470, 450, 190, 0, 7); x.rect(660, 260, 200, 380); }], ['six', '#5a3a66', '#f1c6d6', x => x.ellipse(600, 450, 330, 170, -.5, 0, 7)],
].map(([id, a, b, shape]) => ({ id, name: 'Work ' + id, kind: 'What it is', text: 'One to three sentences about it.', src: draw(a, b, shape) }));

const $ = q => document.querySelector(q), page = document.body.dataset, at = i => works[((i % works.length) + works.length) % works.length];
$('#index').innerHTML = works.map(w => `<li><a href="#/${w.id}"><img src="${w.src}" alt="">${w.name}</a></li>`).join('');

// 2. The body. One line for a computer, one for a phone. [x, y, z] in window widths, 0 0 0 is where the front picture stands, z towards you.
const wide = body({ rest: path([[-2, 0, 0], [0, 0, 0], [2, 0, 0]]), w: .3, h: .24, gap: .01, at: [.35, .6] });
const tall = body({ rest: path([[-3, 0, 0], [0, 0, 0], [3, 0, 0]]), w: .78, h: .98, gap: .03, at: [.5, .6] });
const now = s => s.phone ? tall : wide;
const home = { size: s => now(s).size(s), travel: s => now(s).travel(s), place: (c, u, v, s) => now(s).place(c, u, v, s), eye: s => [s.W / 2, s.H / 2, s.W], reach: [3, 4], weight: 6 };

// 3. An open work: the same body, where the front picture has become a large flat one and the others stand aside.
//    Going to the next, the one that leaves and the one that comes move as one strip, so they never cross.
const large = s => s.phone ? [16, 56, s.W - 32, s.H * .5] : [s.W * .32, 20, s.W * .68 - 20, s.H - 40];
const open = {
  size: (s, c) => { const b = large(s), a = home.size(s), t = c && s.strip?.includes(c.i) ? 0 : clamp(Math.abs(c?.k ?? 0)); return [mix(b[2], a[0], t), mix(b[3], a[1], t)]; },
  place: (c, u, v, s) => { const b = large(s), q = home.place(c, u, v, s), t = clamp(Math.abs(c.k)); if (s.strip?.includes(c.i)) return [b[0] + u * b[2], b[1] + v * b[3] + c.k * (s.H + 20), 0]; return [mix(b[0] + u * b[2], q[0] + Math.sign(c.k) * s.W, t), mix(b[1] + v * b[3], q[1], t), 0]; },
  still: true, reach: [1, 1], weight: 9,
};
const moved = (x, y) => ({ ...home, with: 'home', place: (c, u, v, s) => { const p = home.place(c, u, v, s); return [p[0] + x * s.W, p[1] + y * s.H, p[2]]; } });

// A reload, or Back from another site, comes in at the work you left.
const kept = performance.getEntriesByType('navigation')[0]?.type === 'navigate' ? 0 : +sessionStorage.at || 0; addEventListener('pagehide', () => { if (s) sessionStorage.at = s.at(); });
let front = null;
const s = await stage({
  works, first: 'start', front: kept, scenes: { start: moved(1, 0), home, open, about: moved(0, .55) },
  caption: { html: w => w.name, at: [0, 1], off: [0, 10], show: (c, s) => s.scene === 'home' ? c.m : 1 - c.m },
  press: c => { s.picked = c.i; location.hash = '#/' + c.work.id; }, step: d => step(d), close: () => { location.hash = '#/'; },
  frame: (cards, s) => { const id = at(s.front).id; if (page.page === 'home' && id !== front) { front = id; document.querySelectorAll('#index a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#/' + id)); } },
});
if (!s) page.flat = '';

// 4. Addresses decide what is shown, so links, Back and a reload all work. On a real site: one address per work, with the same text in its HTML.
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
