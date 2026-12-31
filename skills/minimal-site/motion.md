# Movement

At rest it is calm and complete. One thing may live there, slowly: the hand of a watch, light on a surface. The rest of the wonder is in the move, and it ends.

## Rules

1. **One number drives it.** `speed` from the scroll, `open` from 0 to 1, `near` from the pointer. Everything on the screen is a function of those. No separate tween per element.
2. **The hand leads.** The page follows the wheel, finger or keys directly. Nothing scrolls, snaps or plays on by itself. The effect grows with speed and is gone at rest. What looks as if it can be held can be held: it follows a drag one to one, keeps the speed it had when let go, is easy to stop at the right place, and answers a plain click and the arrow keys too.
3. **One thing leads:** surface, then picture, then title, then words. Words don't move while the surface does. They come when it has landed.
4. **What was pressed becomes the page,** and its title travels with it. The others step aside. Leave a sliver of the neighbours, so it's clear where you are.
5. **Shape lags size.** A bend, a tilt or a blur goes last (use `1 - e³` where size uses `e`). That makes it look like a material.
6. **Closing goes back the same way,** to the same place, a little quicker.
7. **It can turn round halfway.** Springs start from where things are now.
8. **The pace is part of the idea.** A courier and a watchmaker don't move alike, however hard the wheel is spun. Decide how fast things may go by, and hold it.

## Measured

Ten sites, filmed at 60 frames a second. Start here, then look at your own film.

| Move | Time | How |
|---|---|---|
| Scroll comes to rest | 90% in 0.45–0.8 s, still by 0.7–1.3 s | critically damped spring, 5 (heavy) to 10 (light) per second. It fits seven sites to within 3%. Never overshoots |
| Pointed at | 150–250 ms | light, lift of 8 px, or the others down to 20–50% |
| Thing becomes page | 90% in 400–650 ms, all still by 1.0 s | spring 10–13 per second |
| Its words | start at 400–500 ms, 500–600 ms each, 50–60 ms apart | rise from behind their own line, `cubic-bezier(.16,1,.3,1)` |
| Picture fades to page | from 1/3 of the growth to the end | earlier looks like a flash |
| Close | 20–30% quicker than open | same spring, 13–15 |
| Next, previous | 600–700 ms | |
| Page to page | out 200–300 ms, in 400–600 ms | |
| Facts while things move | out of focus in 200 ms, sharp 400 ms after the stop | |
| Loader | 1.5–4 s, once | |

Slow is allowed when every step says one thing (2.4 s in one of them). Fast and everything at once is what feels cheap.

## Code to start from

```js
// Critically damped spring, exact for any frame length. w = 5..15 per second.
const spring = (x, v, to, w, dt) => {
  const a = x - to, b = v + w * a, e = Math.exp(-w * dt);
  return [to + (a + b * dt) * e, (v - w * b * dt) * e];
};

// The browser scrolls, a spring follows, and its speed is the one number. Asleep at rest.
let y = scrollY, v = 0, last = 0, awake = false;
const frame = now => {
  const dt = Math.min(0.034, (now - last) / 1000); last = now;
  [y, v] = spring(y, v, scrollY, 8, dt);
  const still = Math.abs(scrollY - y) < 0.1 && Math.abs(v) < 1;
  draw(still ? scrollY : y, still ? 0 : v / innerHeight); // screens per second
  if (still) awake = false; else requestAnimationFrame(frame);
};
const wake = () => { if (!awake) { awake = true; last = performance.now(); requestAnimationFrame(frame); } };
addEventListener('scroll', wake, { passive: true });

// One lamp, fixed in the window: a card is lit as it passes.
const lamp = x => 0.35 + 0.65 * Math.exp(-(((x - innerWidth * 0.4) / (innerWidth * 0.38)) ** 2));

// Opening: one number from the card's place to the page's place.
const mix = (a, b, t) => a + (b - a) * t;
const place = (card, page, e) => ({ x: mix(card.x, page.x, e), y: mix(card.y, page.y, e), w: mix(card.w, page.w, e), h: mix(card.h, page.h, e), bend: 1 - e ** 3 });
```

## Craft

- Move `transform` and `opacity`, or draw everything in one canvas. Never width, height or top. Bends, light on a surface and depth need WebGL: one canvas, a small mesh per picture, text kept as HTML.
- Pixel ratio 2 at most. The loop sleeps when nothing moves. Pictures are decoded before they fly.
- Real links, real buttons, real addresses. Back, Escape, arrow keys and Tab work, and focus is visible.
- `prefers-reduced-motion`: the same states with a 150 ms fade.
- Test in Safari's engine too. It drags links and pictures by itself (`draggable="false"`), and is slow with filters on large things.
