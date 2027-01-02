// The front pages to choose between. index.html?v=2 shows number 2. deal.mjs --into writes this file with twelve empty ones.
// Each is a scene for stage.js (size, travel, place, eye, light, blur, reach, axis …), and with it:
//   ground, ink  two colours. ground: w => w.colour, ink: w => w.ink takes them from the front work
//   words        'columns' across the top, 'corners', 'list' (every name in one corner) or 'one' (the front one's name, large, in a place that never moves)
//   caption      the name on each picture, as in stage.js. Under it if you say nothing, false for none
//   tall         the scene on a phone. Without it: one straight row
import { path, body, mix, clamp, smooth, bell } from '../stage.js';

export default {
  // Flat and straight ON PURPOSE. It is wiring: draw your own line (mix.md), and choose your own ground, light and words.
  1: { ground: '#ddd', ink: '#111', words: 'columns', ...body({ rest: path([[-2, 0, 0], [0, 0, 0], [2, 0, 0]]), w: .3, h: .24, gap: .01, at: [.35, .6] }) },
};
