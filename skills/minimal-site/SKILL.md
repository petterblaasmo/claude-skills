---
name: minimal-site
description: Design and build a minimal website that can stand beside the sites the user loves, without being a copy of any of them. Use when the user wants a new site, homepage, landing page, portfolio, About page or case study, a redesign, sends sites they like, or says "awwwards", "minimal", "unique", "creative", "less boring" or "looks AI-made" about a site, or in Norwegian (nettside, hjemmeside, forside, portefølje, nytt design). Not for app screens, dashboards, or fixing one thing in a page that is otherwise fine.
---

# Minimal site

You can't make up what this user finds beautiful, or know which page they will love. Shapes invented from nothing were turned down one after the other. Close builds of loved sites were not. So mix those by lot, draw many, and let the user choose early. Your own favourite is what every other chat makes.

**A site takes two turns, also when they write "make the website".** The first ends with four to six front pages in one numbered film, and one question. That isn't a pause in the job. It is how the job gets done: pages nobody had chosen were turned down, however finished they were. Only if the user has said that they're away do you draw one by lot and go on.

## First turn: something to choose from

1. **What do they love?** Ask for two or three sites. None: take three from [references.md](references.md). Use each one live. Write down every yes and no they have given, in their words.
2. **Pictures first:** [pictures.md](pictures.md). They are most of what anyone sees.
3. **Deal and draw:** [mix.md](mix.md). Your first idea is everybody's, so `tools/deal.mjs --into` deals twelve, mixed from the sites they love, as empty designs in a small working site. Fill in every one.
4. **Film four to six,** faultless, each of its own kind (`tools/look.mjs`). Show them, ask "which number?", and end your turn.

## Second turn: the one they chose

5. **Finish it:** [screen.md](screen.md), [motion.md](motion.md).
6. **The rest from the same body:** [pages.md](pages.md). Loader, opening, About, phone, and above all what the visitor came to do.
7. **Hunt for faults** in every state: [check.md](check.md).

**Limits**
- As good as the loved ones, but nobody can name the site it came from.
- A "no" is to the kind, not the colour. After two, go back to what they loved.
- One body, one movement, led by the visitor's hand.
- The first screen says who, what and where. Everything on it has its name in sight, and can be reached.
- What must be read is plain, sharp text. Invent no facts.
- The user's own taste, brand and design system win over all of this.

**The kit:** [`kit/stage.js`](kit/stage.js) draws pictures and films as one bending, lit body, with wheel, drag, keys, opening and phone. [`kit/start/`](kit/start/start.js) is the small site on it. Its line is flat on purpose: that is yours to draw. A page that lies still is better as plain HTML. `tools/serve.mjs` serves a folder, films too. `look.mjs` takes stills, boards, sheets of frames and real films, with no window on the screen.
