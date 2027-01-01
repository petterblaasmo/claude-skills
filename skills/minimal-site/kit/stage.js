// stage.js: pictures and films as ONE body, drawn in one canvas. WebGL2, no dependencies.
// A scene says where every point of every card stands. The front page, an open project, About and the loader are scenes,
// and going from page to page is the same body taking another shape.
//
//   const s = await stage({
//     works: [{ src, film, at: [.5, .5], zoom: 1, ...yours }],   // film plays over src once it has loaded. at: what the crop keeps in the middle
//     scenes: { home: {
//       size:  s => [815, 466],            // one card, px
//       place: (c, u, v, s) => [x, y, z],  // px in the window, z towards you. c.k: cards from the front one (0), with decimals. u, v: 0 to 1 on the card
//       eye:   s => [x, y, distance],      // where you look from. Without it: flat
//       light: (c, u, v, s, p) => 1,       // 0 black, 1 as it is, above 1 brighter. p is the point from place
//       haze:  (c, u, v, s, p) => 0,       // 1: gone. The page's own background shows through, or ground if you gave one
//       pic:   (c, u, v, s) => [u, v],     // which part of the picture stands there. Lets a curve cut a card while its picture stays straight
//       blur:  (c, s) => 0,                // 0 sharp, 1 far out of focus
//       round: 16, reach: [4, 4],          // corners in px; how many cards to draw before and after the front one
//       floor: s => 700, gloss: .3,        // a floor at that height (in the same space as place) that mirrors what stands over it
//       shadow: (c, u, v, s) => [x, y, z], shade: .3,   // a soft dark card, drawn first
//       travel: s => 824, axis: 'x',       // px of wheel or drag for one card; which way the body runs. A finger can drag across it too
//       hold:  (s, x, y) => 824,           // px of drag for one card where the finger took hold, if that differs. Negative where the body runs the other way
//       with: 'home',                      // shares its place along the body with that scene, so nothing runs past on the way there
//       weight: 6, drift: 0, still: false, // spring of the scroll (4 heavy, 10 light); cards per second by itself; true: the wheel is the page's, a swipe sideways is step
//     }, open: { still: true, … }, about: {…}, start: {…} },
//     first: 'home', front: 0,           // the scene and the card it comes in with
//     caption: { html: w => w.name, at: [0, 1], off: [0, 10], show: (c, s) => 1, least: 120, side: 16 },   // one element per card, class "cap". at and off can be (c, s) => [x, y] too. Gone by itself when its card is turned away (back: true keeps it), covered or narrower than least
//     fonts: ['500 18px Inter'],                                                     // loaded before anything is drawn on the cards
//     mark: { size: [815, 466], draw: (ctx, work, w, h) => {} },                     // drawn on the card itself, bends with it. How light the picture is there, 0 to 1: work.bright at the foot to the left, work.brightEnd to the right, work.brightTop
//     ground: '#efefec', lean: .04,                                                  // what haze fades to, so nothing shines through a fading card; how far the eye follows the pointer
//     loaded: part => {},                                                            // 0 to 1, for a loader
//     ends: false, press: c => s.to('open', c.i), change: name => {}, frame: (cards, s) => {},   // ends: true stops at the first and the last
//     step: d => s.go(d), close: () => s.back(),                                     // what the arrow keys and Escape do. Enter presses the one in front
//   });
//   s.to('open', i, { weight, lag })  s.back()  s.go(1)  s.at()  s.find(n)  s.spot(c, u, v)  s.wake()
//   s.W  s.H  s.phone  s.t  s.speed (-1 to 1: how fast the body moves)  s.over  s.scene  s.front  s.picked (the card that was pressed)
//   s.strip: the cards you have gone through with next and previous since one was opened. Let those move as one strip, so that they never cross
//   c.i  c.k  c.work  c.near (0 to 1: pointed at)  c.m (0 to 1: how far it has come into the scene it is going to)

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const mod = (a, n) => ((a % n) + n) % n;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const bell = x => Math.exp(-x * x);
// Critically damped spring, exact for any frame length: never overshoots, can turn round at any moment.
export const spring = (o, to, w, dt) => { const a = o.x - to, b = o.v + w * a, e = Math.exp(-w * dt); o.x = to + (a + b * dt) * e; o.v = (o.v - w * b * dt) * e; };
// A smooth line through points, [[x, y], …]. Good for a shape read off a film.
export const curve = ks => {
  const n = ks.length - 1, d = ks.slice(1).map((k, i) => (k[1] - ks[i][1]) / (k[0] - ks[i][0]));
  const m = ks.map((_, i) => i === 0 ? d[0] : i === n ? d[n - 1] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  return x => {
    if (x <= ks[0][0]) return ks[0][1] + m[0] * (x - ks[0][0]);
    if (x >= ks[n][0]) return ks[n][1] + m[n] * (x - ks[n][0]);
    let i = 0; while (x > ks[i + 1][0]) i++;
    const h = ks[i + 1][0] - ks[i][0], t = (x - ks[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ks[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * ks[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
};

// A line you draw, and cards that follow it. Points are [x, y, z] in window widths, 0 0 0 is where the front card stands,
// z towards you. Draw it as seen from above (x and z) for a row, from the side (y and z) for a column, or climb with y.
export const path = pts => {
  const at = t => { const n = pts.length - 1, i = clamp(Math.floor(t), 0, n - 1), f = t - i, g = j => pts[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    return [0, 1, 2].map(k => { const m = i === 0 ? c[k] - b[k] : (c[k] - a[k]) / 2, w = i === n - 1 ? c[k] - b[k] : (d[k] - b[k]) / 2, e = f * f, h = e * f; return (2 * h - 3 * e + 1) * b[k] + (h - 2 * e + f) * m + (3 * e - 2 * h) * c[k] + (h - e) * w; }); };
  const S = 64 * (pts.length - 1), P = Array.from({ length: S + 1 }, (_, i) => at(i / 64)), D = [0];
  for (let i = 1; i <= S; i++) D[i] = D[i - 1] + Math.hypot(...P[i].map((x, k) => x - P[i - 1][k]));
  let o = 0, near = 1e9; P.forEach((p, i) => { const d = Math.hypot(...p); if (d < near) { near = d; o = D[i]; } });
  return d => { d += o; let a = 0, b = S; if (d <= 0) b = 1; else if (d >= D[S]) a = S - 1; else while (b - a > 1) { const m = (a + b) >> 1; if (D[m] > d) b = m; else a = m; } const f = (d - D[a]) / (D[b] - D[a]); return P[a].map((x, k) => x + (P[b][k] - x) * f); };
};
// The scene for cards on a line: body({ rest: path([…]), fast: path([…]), w: .3, h: .2, gap: .006, at: [.5, .5] })
// w, h and gap in window widths, at: where in the window the front card stands. fast: the line at full speed. column: true for a line from top to bottom
export const body = ({ rest, fast = rest, w, h, gap = .006, at = [.5, .5], column = false }) => ({
  axis: column ? 'y' : 'x', size: s => [s.W * w, s.W * h], travel: s => s.W * ((column ? h : w) + gap),
  place: (c, u, v, s) => {
    const d = column ? c.k * (h + gap) + (v - .5) * h : c.k * (w + gap) + (u - .5) * w, a = rest(d), e = fast === rest ? 0 : Math.abs(s.speed), b = e > .001 ? fast(d) : a, p = i => mix(a[i], b[i], e) * s.W;
    return [s.W * at[0] + p(0) + (column ? (u - .5) * w * s.W : 0), s.H * at[1] + p(1) + (column ? 0 : (v - .5) * h * s.W), p(2)];
  },
});

const VERT = `#version 300 es
in vec3 p; in vec2 uv; in vec2 lh; in vec2 pv; uniform vec4 view; uniform float near; out vec2 t; out vec2 l; out vec2 pt;
void main() { t = uv; l = lh; pt = pv; float q = 1. - p.z * near; vec2 e = view.zw / view.xy * 2. - 1., a = (p.xy - view.zw) / view.xy * 2. + e * q; gl_Position = vec4(a.x, -a.y, q - .1, q); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 t; in vec2 l; in vec2 pt; uniform sampler2D pic, mark; uniform vec4 crop, ground; uniform vec2 size; uniform float r, blur, marked, soft; out vec4 o;
void main() {
  if (soft > 0.) { vec2 d = abs(t - .5) * 2.; o = vec4(0., 0., 0., soft * smoothstep(1., .5, d.x) * smoothstep(1., .5, d.y)); return; }
  vec2 a = pt; if (!gl_FrontFacing) a.x = 1. - a.x; vec2 m = a; a = crop.xy + a * crop.zw; vec4 c = vec4(0.);
  if (blur > .02) { for (int i = 0; i < 18; i++) { float k = sqrt((float(i) + .5) / 18.), g = float(i) * 2.39996; vec2 d = vec2(cos(g), sin(g)) * k * blur * .045 * crop.zw; d.y *= size.x / size.y; c += textureLod(pic, a + d, blur * 3.2) / 18.; } } else c = texture(pic, a, -.35);
  c.rgb *= l.x;
  if (marked > 0.) { vec4 w = texture(mark, m, -.35) * marked; w.rgb *= min(l.x + .25, 1.); c = w + c * (1. - w.a); }
  vec2 q = abs(t - .5) * size - size * .5 + r; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r, e = clamp(.5 - d / max(fwidth(d), .0001), 0., 1.); o = ground.a > 0. ? vec4(mix(c.rgb, ground.rgb, clamp(l.y, 0., 1.)), 1.) * e : c * e * (1. - l.y); if (o.a < .01 || l.y > .995) discard;
}`;

export async function stage(o) {
  const cv = o.canvas ?? document.body.appendChild(Object.assign(document.createElement('canvas'), { className: 'stage' }));
  const gl = cv.getContext('webgl2', { antialias: true }); if (!gl) return null; // show the plain list instead
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, works = o.works, n = works.length, NX = 28, NY = 16, N = (NX + 1) * (NY + 1);
  const s = { W: 1, H: 1, phone: false, t: 0, speed: 0, over: null, scene: o.first ?? 'home', works, cards: [], front: o.front ?? 0 };
  let W2 = 0; const size = () => { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; if (w === s.W && h === s.H && d === W2) return; W2 = d; s.W = w; s.H = h; s.phone = w < 700; cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); };

  // ---- drawing
  const make = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const P = gl.createProgram(); gl.attachShader(P, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(P, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(P); gl.useProgram(P);
  const U = Object.fromEntries(['view', 'near', 'pic', 'mark', 'crop', 'size', 'r', 'blur', 'marked', 'soft', 'ground'].map(k => [k, gl.getUniformLocation(P, k)]));
  const data = new Float32Array(N * 9), X = new Float32Array(N), Y = new Float32Array(N), idx = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; idx.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  [['p', 3, 0], ['uv', 2, 12], ['lh', 2, 20], ['pv', 2, 28]].forEach(([k, c, at]) => { const a = gl.getAttribLocation(P, k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, c, gl.FLOAT, false, 36, at); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); // far to near, and a card can pass behind itself
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.uniform1i(U.pic, 0); gl.uniform1i(U.mark, 1);
  if (o.ground) { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = o.ground; x.fillRect(0, 0, 1, 1); const q = x.getImageData(0, 0, 1, 1).data; gl.uniform4f(U.ground, q[0] / 255, q[1] / 255, q[2] / 255, 1); }

  // ---- pictures and films
  const ani = gl.getExtension('EXT_texture_filter_anisotropic'), blank = gl.createTexture();
  const put = (t, el) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el); gl.generateMipmap(gl.TEXTURE_2D); };
  const tex = el => { const t = gl.createTexture(); put(t, el); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, ...a)); if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
  gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return c; };
  const cut = (w, a, b) => { const z = 1 / (w.zoom ?? 1), cw = z * Math.min(1, a / b), ch = z * Math.min(1, b / a), [x, y] = w.at ?? [.5, .5]; return [clamp(x - cw / 2, 0, 1 - cw), clamp(y - ch / 2, 0, 1 - ch), cw, ch]; }; // the part of a picture that fills a card: x, y, width, height
  await Promise.all((o.fonts ?? []).map(f => document.fonts.load(f))); size();
  const home = o.home ?? 'home', card = o.mark?.size ?? o.scenes[home].size(s, { i: 0, k: 0, work: works[0] });
  let ready = 0; const pics = await Promise.all(works.map(async w => {
    const i = new Image(); i.crossOrigin = 'anonymous'; i.src = w.src; await i.decode(); o.loaded?.(++ready / n);
    const k = Math.min(1, (s.phone ? 1200 : 2000) / i.naturalWidth), el = k < 1 ? canvas(Math.round(i.naturalWidth * k), Math.round(i.naturalHeight * k), x => x.drawImage(i, 0, 0, i.naturalWidth * k, i.naturalHeight * k)) : i;
    const m = { t: tex(el), a: i.naturalWidth / i.naturalHeight, seen: -9 };
    { const [cx, cy, cw, ch] = cut(w, card[0] / card[1], m.a), x = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), W = i.naturalWidth, H = i.naturalHeight; // how light it is where a name may stand
      const lit = (u, v) => { x.drawImage(i, (cx + cw * u) * W, (cy + ch * v) * H, cw * W * .45, ch * H * .16, 0, 0, 8, 2); const q = x.getImageData(0, 0, 8, 2).data; let n = 0; for (let j = 0; j < 64; j += 4) n += (.3 * q[j] + .6 * q[j + 1] + .1 * q[j + 2]) / 4080; return n; };
      w.bright = lit(0, .82); w.brightEnd = lit(.55, .82); w.brightTop = lit(0, .02); }
    if (o.mark) { const [a, b] = o.mark.size, d = 2; m.mark = tex(canvas(a * d, b * d, x => { x.scale(d, d); o.mark.draw(x, w, a, b); })); }
    if (w.film && !calm) {
      const v = m.v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous', src: w.film });
      v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; v.setAttribute('aria-hidden', 'true'); document.body.append(v);
      const tick = () => { m.fresh = true; if (m.seen > s.t - .5) wake(); v.requestVideoFrameCallback?.(tick); };
      v.addEventListener('loadeddata', () => { m.a = v.videoWidth / v.videoHeight; m.on = true; tick(); }, { once: true });
    }
    return m;
  }));

  // ---- scenes. Each keeps its own place along the body; a change lies as a layer on the one before it
  const run = {}, leaf = k => { const sc = o.scenes[k], r = sc.with ?? k; return { k, sc, run: run[r] ??= { x: o.front ?? 0, v: 0, aim: o.front ?? 0 } }; }, tail = L => L.b ?? L, each = (L, f) => { if (L.b) each(L.a, f); f(tail(L)); };
  let L = leaf(s.scene), from = null;
  const share = (L, c) => { const t = s.t - L.t0 - L.lag * Math.abs(c.i - L.hub); if (t <= 0) return 0; const e = L.w * t; return 1 - (1 + e) * Math.exp(-e); };
  const point = (L, c, u, v, out) => {
    if (!L.b) { c.k = c.i - L.run.x; const p = L.sc.place(c, u, v, s); out[0] = p[0]; out[1] = p[1]; out[2] = p[2] || 0; out[3] = L.sc.light?.(c, u, v, s, p) ?? 1; out[4] = L.sc.haze?.(c, u, v, s, p) ?? 0; const q = L.sc.pic?.(c, u, v, s); out[5] = q ? q[0] : u; out[6] = q ? q[1] : v; return out; }
    point(L.b, c, u, v, out); const e = share(L, c); if (e > .9995) return out; point(L.a, c, u, v, L.tmp); for (let i = 0; i < 7; i++) out[i] = mix(L.tmp[i], out[i], e); return out;
  };
  const value = (L, c, f) => { if (!L.b) { c.k = c.i - L.run.x; return f(L.sc, c); } const b = value(L.b, c, f), e = share(L, c); if (e > .9995) return b; const a = value(L.a, c, f); return Array.isArray(b) ? b.map((x, i) => mix(a[i], x, e)) : mix(a, b, e); };
  const eyes = L => { if (!L.b) { const e = L.sc.eye?.(s); return e ? [e[0], e[1], 1 / e[2]] : [s.W / 2, s.H / 2, 0]; } const e = 1 - (1 + L.w * (s.t - L.t0)) * Math.exp(-L.w * (s.t - L.t0)), a = eyes(L.a); return eyes(L.b).map((x, i) => mix(a[i], x, e)); };
  const range = L => { if (L.b) { const a = range(L.a), b = range(L.b); return [Math.min(a[0], b[0]), Math.max(a[1], b[1])]; } const [a, b] = L.sc.reach ?? [4, 4], c = Math.round(L.run.x); return [c - a, c + b]; };
  // go to another scene, with card i in front there. weight: 11 is a brisk opening, 4 a slow entrance. lag: seconds later for each card further off
  s.to = (k, i, { weight = 11, lag = 0 } = {}) => {
    const now = tail(L); if (k === now.k) { if (i != null) { s.strip = [...s.strip ?? [], Math.round(now.run.aim), i]; now.run.aim = s.picked = i; } return wake(); }
    const b = leaf(k), r = b.run, at = Math.round(now.run.aim), still = !L.b || share(L, { i: L.hub }) > .985; s.picked = i ?? (now.sc.still ? at : null); s.strip = now.sc.still ? s.strip?.filter(i => Math.abs(i - now.run.x) < .98) : null;
    if (r === now.run) { if (i != null) r.aim = i; } else if (i != null) { r.x = r.aim = i; r.v = 0; }
    else if (now.sc.still) { r.aim = at; if (still) { r.x = at; r.v = 0; } } // the one you close is the one in front, also when you went on to others. In the middle of a change the body slides there
    from = k === home ? null : now.k; L = { a: L, b, t0: s.t, w: calm ? 40 : weight, lag: calm ? 0 : lag, hub: s.picked ?? Math.round(r.x), tmp: new Float64Array(7) };
    s.scene = k; cv.style.touchAction = b.sc.still ? 'pan-y' : 'none'; o.change?.(k, s); wake();
  };
  s.back = () => s.to(from ?? home);
  s.go = d => { const r = tail(L).run; r.aim = Math.round(r.aim) + d; wake(); };
  s.at = () => Math.round(tail(L).run.aim); // the card that is, or is about to be, in front
  s.find = k => { const x = Math.round(tail(L).run.aim); return x + mod(k - x + Math.floor(n / 2), n) - Math.floor(n / 2); }; // the nearest card that shows work k
  const tmp = new Float64Array(7); let E = [0, 0, 0];
  const project = p => { const q = 1 - p[2] * E[2]; return [E[0] + (p[0] - E[0]) / q, E[1] + (p[1] - E[1]) / q, 1 / q]; };
  s.spot = (c, u, v) => project(point(L, c, u, v, tmp));

  // ---- captions: one element per card in sight, held to a place on it
  const caps = new Map(), free = [];
  const within = (q, x, y) => { let a = 0; for (let i = 0; i < q.length; i++) { const [x0, y0] = q[i], [x1, y1] = q[(i + 1) % q.length]; if ((y0 > y) !== (y1 > y) && x < x0 + (y - y0) / (y1 - y0) * (x1 - x0)) a++; } return a % 2; };
  const label = (c, on, over = []) => {
    let e = caps.get(c.i); if (!on) { if (e) { e.style.visibility = 'hidden'; caps.delete(c.i); free.push(e); } return; }
    if (!e) { e = free.pop() ?? document.body.appendChild(Object.assign(document.createElement('div'), { className: 'cap' })); caps.set(c.i, e); if (e.n !== c.n) { e.n = c.n; e.innerHTML = o.caption.html(c.work); } e.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;will-change:transform'; }
    const k = c.k, own = (x, d) => (typeof x === 'function' ? x(c, s) : x) ?? d, [a, b] = own(o.caption.at, [0, 1]), [x, y] = own(o.caption.off, [0, 10]), turned = o.caption.back && s.spot(c, 0, b)[0] > s.spot(c, 1, b)[0], z = turned ? 0 : 1, q = s.spot(c, z, b), least = o.caption.least ?? 120, side = o.caption.side ?? 16; let g = turned ? 1 - a : a, p = s.spot(c, g, b); if (a === 0 && p[0] + x < side && q[0] > side) for (let i = 0; i < 3; i++) p = s.spot(c, g = clamp(g + (side - x - p[0]) / (q[0] - p[0]) * (z - g)), b); // stays in the window while its picture does
    const w = q[0] - p[0], r = s.spot(c, clamp(g + (z - g) * Math.min(1, least * 1.6 / Math.max(w, 1))), b), X = p[0] + x, Y = (y < 0 ? Math.min : Math.max)(p[1], r[1]) + y; // clear of an edge that slopes, for the length of a name
    const show = clamp(o.caption.show?.(c, s) ?? 1) * smooth(least * .8, least, w) * (over.some(q => within(q, X + 4, Y + 8) || within(q, X + least * .7, Y + 8)) ? 0 : 1); e.style.transform = `translate(${X.toFixed(2)}px,${Y.toFixed(2)}px)`; e.style.width = Math.max(w, 0).toFixed(1) + 'px'; e.style.opacity = show; e.style.visibility = show > .004 ? '' : 'hidden';
  };

  // ---- one frame
  const nears = new Map(); let mouse = null, last = 0, raf = 0;
  const inside = (a, b, c, x, y) => { const f = (i, j) => (X[j] - X[i]) * (y - Y[i]) - (Y[j] - Y[i]) * (x - X[i]), p = f(a, b), q = f(b, c), r = f(c, a); return (p >= 0 && q >= 0 && r >= 0) || (p <= 0 && q <= 0 && r <= 0); };
  const lean = [0, 0], want = [0, 0]; if (o.lean && !calm) addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; want[0] = (e.clientX / s.W - .5) * o.lean; want[1] = (e.clientY / s.H - .5) * o.lean * .6; wake(); });
  const draw = now => {
    const dt = clamp((now - last) / 1000, 0, .05); last = now; s.t += dt; size();
    while (L.b && s.t - L.t0 > 13 / L.w + L.lag * 8) L = L.b; // landed
    const T = tail(L), R = T.run; if (T.sc.drift && s.over == null && !calm) R.aim += T.sc.drift * dt;
    if (o.ends) R.aim = clamp(R.aim, 0, n - 1);
    const moved = new Set(); each(L, l => { if (moved.has(l.run)) return; moved.add(l.run); spring(l.run, l.run.aim, (l.sc.weight ?? 6) * (calm ? 4 : 1), dt); });
    const px = T.sc.travel?.(s) ?? T.sc.size(s)[0], f = R.v * px / s.W, goal = calm ? 0 : Math.sign(f) * (1 - Math.exp(-Math.abs(f) / 1.4));
    s.speed += (goal - s.speed) * (1 - Math.exp(-dt * (Math.abs(goal) > Math.abs(s.speed) ? 11 : 4.5))); s.front = Math.round(R.x); E = eyes(L); for (let i = 0; i < 2; i++) { lean[i] += (want[i] - lean[i]) * (1 - Math.exp(-dt * 5)); E[i] += lean[i] * s.W; }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform4f(U.view, s.W, s.H, E[0], E[1]); gl.uniform1f(U.near, E[2]);
    let [i0, i1] = range(L); if (o.ends) { i0 = Math.max(i0, 0); i1 = Math.min(i1, n - 1); } const list = []; let busy = Math.abs(R.aim - R.x) > .0004 || Math.abs(R.v) > .002 || Math.abs(s.speed) > .002 || !!L.b || Math.hypot(want[0] - lean[0], want[1] - lean[1]) > .0003 || (T.sc.drift && !calm), hit = null;
    for (let i = i0; i <= i1; i++) { const a = nears.get(i) ?? 0, b = a + ((s.over === i ? 1 : 0) - a) * (1 - Math.exp(-dt * 13)); if (b > .003) nears.set(i, b); else nears.delete(i); if (Math.abs(b - a) > .0005) busy = true; const k = mod(i, n), lead = i === (T.sc.still ? Math.round(R.aim) : L.b ? s.picked : null), c = { i, n: k, work: works[k], pic: pics[k], near: b, m: L.b ? share(L, { i }) : 1, k: 0 }; const q = point(L, c, .5, .5, tmp); c.z = q[2] + (lead ? 1e6 : 0); c.gone = q[4] > .85; list.push(c); }
    list.sort((a, b) => a.z - b.z || Math.abs(b.i - R.aim) - Math.abs(a.i - R.aim)); s.cards = [];
    const send = () => gl.bufferSubData(gl.ARRAY_BUFFER, 0, data), paint = () => gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    if (T.sc.shadow && !L.b) for (const c of list) { c.k = c.i - R.x; let q = 0; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const a = T.sc.shadow(c, i / NX, j / NY, s); data[q++] = a[0]; data[q++] = a[1]; data[q++] = a[2] || 0; data[q++] = i / NX; data[q++] = j / NY; q += 4; } send(); gl.depthMask(false); gl.uniform1f(U.soft, T.sc.shade ?? .3); paint(); gl.depthMask(true); }
    gl.uniform1f(U.soft, 0);
    for (const c of list) {
      let q = 0, e = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, behind = false;
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const u = i / NX, v = j / NY, p = point(L, c, u, v, tmp), w = 1 - p[2] * E[2]; if (w < .02) behind = true; data[q++] = p[0]; data[q++] = p[1]; data[q++] = p[2]; data[q++] = u; data[q++] = v; data[q++] = p[3]; data[q++] = p[4]; data[q++] = p[5]; data[q++] = p[6]; const x = X[e] = E[0] + (p[0] - E[0]) / w, y = Y[e] = E[1] + (p[1] - E[1]) / w; e++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const gloss = value(L, c, sc => sc.floor ? sc.gloss ?? .3 : 0), floor = gloss > .004 ? value(L, c, sc => sc.floor?.(s) ?? s.H * 1.5) : 0;
      const on = !behind && x1 > 0 && x0 < s.W && y1 > 0 && y0 < s.H; c.k = c.i - R.x; if (!on) { label(c, false); continue; }
      if (mouse && mouse[0] >= x0 && mouse[0] <= x1 && mouse[1] >= y0 && mouse[1] <= y1) for (let j = 0; j < NY; j += 4) for (let i = 0; i < NX; i += 4) { const a = j * (NX + 1) + i, b = a + 4, d = a + 4 * (NX + 1); if (data[a * 9 + 6] < .85 && inside(a, d, b, ...mouse) || inside(b, d, d + 4, ...mouse)) hit = c.i; }
      const m = c.pic; m.seen = s.t; if (m.v?.paused && !m.no) m.v.play().catch(() => { m.no = true; }); if (m.on && (m.fresh || !m.v.requestVideoFrameCallback)) { put(m.t, m.v); m.fresh = false; } // an iPhone loads nothing of a film before it is asked to play
      const [w, h] = value(L, c, (sc, c) => sc.size(s, c)), crop = cut(c.work, w / h, m.a);
      send(); gl.uniform4f(U.crop, ...crop); gl.uniform2f(U.size, w, h); gl.uniform1f(U.r, value(L, c, sc => sc.round ?? 0)); gl.uniform1f(U.blur, value(L, c, (sc, c) => sc.blur?.(c, s) ?? 0));
      const mk = m.mark ? value(L, c, (sc, c) => sc.mark?.(c, s) ?? 1) : 0; gl.uniform1f(U.marked, mk); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m.mark ?? blank); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.t); if (c.z > 5e5) gl.clear(gl.DEPTH_BUFFER_BIT); // the pressed card, and the one that is open, lies over the others
      if (gloss > .004) { const q = data.slice(), fall = s.H * .2; for (let i = 0; i < N * 9; i += 9) { const d = Math.max(0, floor - q[i + 1]); q[i + 1] = 2 * floor - q[i + 1]; q[i + 6] = 1 - (1 - q[i + 6]) * gloss * Math.exp(-d / fall); } gl.bufferSubData(gl.ARRAY_BUFFER, 0, q); gl.uniform1f(U.blur, .3); paint(); gl.uniform1f(U.blur, value(L, c, (sc, c) => sc.blur?.(c, s) ?? 0)); send(); }
      paint(); s.cards.push(c); if (o.caption) { const a = (i, j) => { const e = j * (NX + 1) + i; return [X[e], Y[e]]; }; c.edge = [a(0, 0), a(NX / 4, 0), a(NX / 2, 0), a(NX * .75, 0), a(NX, 0), a(NX, NY / 2), a(NX, NY), a(NX * .75, NY), a(NX / 2, NY), a(NX / 4, NY), a(0, NY), a(0, NY / 2)]; }
    }
    if (o.caption) s.cards.forEach((c, i) => label(c, true, s.cards.slice(i + 1).filter(c => !c.gone).map(c => c.edge)));
    for (const i of caps.keys()) if (i < i0 || i > i1) label({ i }, false);
    for (const m of pics) if (m.v && !m.v.paused && m.seen < s.t - .6) m.v.pause();
    const over = mouse && Math.abs(s.speed) < .35 ? hit : null; if (over !== s.over) { s.over = over; busy = true; cv.style.cursor = over == null ? '' : 'pointer'; }
    o.frame?.(s.cards, s); if (busy) next();
  };
  const next = () => { raf ||= requestAnimationFrame(t => { raf = 0; draw(t); }); }, wake = s.wake = () => { if (!raf) { last = performance.now(); next(); } };

  // ---- the visitor's hand: wheel, drag, finger, keys
  const live = () => tail(L), press = o.press ?? (c => s.scene !== 'open' && o.scenes.open && s.to('open', c.i)), px = () => live().sc.travel?.(s) ?? live().sc.size(s)[0];
  addEventListener('wheel', e => { if (live().sc.still) return; e.preventDefault(); const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 18 : 1); live().run.aim += clamp(d, -400, 400) / px(); wake(); }, { passive: false });
  let grip = null; Object.assign(cv.style, { touchAction: live().sc.still ? 'pan-y' : 'none', userSelect: 'none', webkitUserSelect: 'none', webkitTapHighlightColor: 'transparent' });
  cv.addEventListener('pointerdown', e => { const { clientX: x, clientY: y } = e, l = live(); mouse = [x, y]; grip = { x, y, at: l.run.x, px: l.sc.hold?.(s, x, y) ?? px(), across: null, side: 0, far: 0, v: 0, l: 0, t: e.timeStamp }; cv.setPointerCapture(e.pointerId); wake(); });
  cv.addEventListener('pointermove', e => {
    mouse = e.pointerType === 'touch' && !grip ? null : [e.clientX, e.clientY]; const g = grip, l = live(); if (!g) return wake();
    const x = e.clientX - g.x, y = e.clientY - g.y; g.far = Math.max(g.far, Math.hypot(x, y)); if (l.sc.still) { g.side = Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.4 ? -Math.sign(x) : 0; return wake(); }
    if (g.across == null && g.far > 6) g.across = Math.abs(l.sc.axis === 'y' ? x : y) > Math.abs(l.sc.axis === 'y' ? y : x); // the way the finger set out is the way it drags
    if (g.across != null) { const d = (l.sc.axis === 'y') !== g.across ? y : x, one = g.across ? px() : g.px, dt = Math.max(1, e.timeStamp - g.t) / 1000; g.v = mix(g.v, -(d - g.l) / one / dt, .4); g.l = d; g.t = e.timeStamp; l.run.aim = g.at - d / one; l.run.x = mix(l.run.x, l.run.aim, .6); } wake();
  });
  const drop = e => {
    const g = grip, r = live().run, up = e.type === 'pointerup'; grip = null; if (!g) return;
    if (g.across != null) { r.v = clamp(g.v, -14, 14); r.aim += r.v * .22; } else if (up && g.side) (o.step ?? s.go)(g.side);
    else if (up && g.far < 8) { mouse = [e.clientX, e.clientY]; draw(performance.now()); const c = s.over == null ? null : s.cards.find(c => c.i === s.over); if (c) press(c, e); else o.miss?.(e); }
    if (e.pointerType === 'touch') mouse = null; wake();
  };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.addEventListener('pointerleave', () => { if (!grip) { mouse = null; wake(); } });
  addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d && !(live().sc.still && /Up|Down/.test(e.key))) { e.preventDefault(); if (!live().sc.still) document.activeElement?.blur(); (o.step ?? s.go)(d); } if (e.key === 'Escape' && s.scene !== home) (o.close ?? s.back)(); if (e.key === 'Enter' && !live().sc.still && document.activeElement === document.body) { const c = s.cards.find(c => c.i === s.at()); if (c) press(c, e); } });
  cv.addEventListener('webglcontextlost', () => { if (s.t > 5) document.hidden ? addEventListener('visibilitychange', () => location.reload(), { once: true }) : location.reload(); }); // a phone takes the graphics back from a page that has been away
  new ResizeObserver(wake).observe(cv); addEventListener('resize', wake);
  size(); wake(); return s;
}
