---
name: polish
description: Make an interface look and move right. Use when something flickers, lags, jumps, feels rough, unsmooth or buggy, looks weird, boring or off-brand, should feel like another app, or when the user asks for better animation, hover, design or UI/UX.
---

# Polish

1. **See it first**, at the size the user has the problem. Motion needs frames through the whole movement, opening and closing; one screenshot can't show it.
2. **Use the project's own system:** its tokens for length, curve and colour, and the best similar thing it already has. Speed differs between projects on purpose, so never carry a number over from another one.
3. **Change only what was named.** If the animation is off, it still looks the same at rest.

**Motion**
- It starts from what was clicked and goes back there. Nothing just appears or disappears, so closing gets the same care as opening.
- One thing leads: the surface, then its content. Size changes and whatever gets pushed aside move along.
- "Not smooth" usually means too fast, or too much at once. Slow down and separate before adding anything.

**Look**
- Hover, focus, pressed and selected are each clear at a glance, and don't share a colour or border with each other.
- A reference app shows how it should work and feel. Keep the project's own look.
- "Boring" needs one clear idea, not more decoration. If the direction is open, show two or three different ones and let the user pick before you build.

**Prove it once.** One script captures before and after in the same run, at phone and desktop width. Look at one strip of frames per width, not every file, and show the user before and after. Then suggest at most two further ideas, without building them.
