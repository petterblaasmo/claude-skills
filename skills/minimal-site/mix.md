# Deal, draw, throw out

**Your first idea is everybody's, and so is your favourite.** Eight chats that knew nothing of each other got the same brief. Of the first four, three drew a golden tiling that you zoom into and two a ribbon that turns round at the edge of the window. Warned against both, the next two made one and the same page: two rows cut by a wave, with the names on the line between them. The last two were dealt twelve designs each, all different, and both chose the same one: a row on the foot of the window under a falling curve.

So chance thinks first, then you draw, and the user chooses. Each does the part the others can't.

## The deal

```sh
node tools/deal.mjs 12 --from jesper,pacome,brandon --not "coil, paper" --into deal
```

Twelve designs, each in seven parts: body, way, hand, size, near, light, words. Three parts come from three of the sites they love, the rest by lot. `--into` makes a folder with a small site that works already: opening, next, closing, About, keys, phone. The twelve lie in its `designs.js`, empty.

- `--from`: their sites, if they are in [references.md](references.md). Others you study first and write down as rows in a table of your own with the same columns: `--add mine.md`.
- `--not`: everything they have turned down.

## Draw all twelve

1. Their pictures and words go into `works.js` and `index.html`. Then fill in every design in `designs.js`, a few lines each. Rough, but with the right size, light and words. Ten minutes for the lot: none of them has to be good yet.
2. **As they were dealt, the odd ones too.** "That won't work" isn't known before it is drawn. Where two parts fight, the body wins. Don't trade a part for one you like better: that road leads back to everybody's page.
3. `look.mjs board all.jpg "http://localhost:8000/?v={1-12}"`, at the size of the user's own window, each picture 600 px wide or more. It names the ones you haven't drawn. Small, blurry boards gave us the wrong answer.
4. **Throw out for faults, never for taste:** a template (below), what they have said no to, pictures nobody can read, the weaker of two that look alike.
5. Keep three or four bodies and work on each, as `?v=13` and on: move its line, its size, where the window cuts it, which pictures stand side by side. Eight more on a new board. If none of them comes near the sites they love, build one of those closely with their pictures, as practice that is never published. It shows what carries it.
6. **Choose four to six to show, each of its own kind,** and at least two that you wouldn't have picked. One body in six colours is one, and so are two, three and four rows of the same pictures. Say each in five words: if two of them sound alike, one goes. Look at each at rest, moving and with a work open, and mend what is broken.
7. Film each with the same hand (`look.mjs movie`), then `look.mjs choose` numbers them in one film and one picture. Show both, and ask one question: which number would you put your name on?
8. **Then end your turn.** Three chats went on by themselves and finished a page nobody had chosen. One of them wrote: "You asked for the finished site, so I chose this one myself." It had dealt twelve, drawn none, and made what it liked. A site they love is what was asked for, and only they know which one that is. When they have said that they're away, `deal.mjs --pick 3,7,11` draws the one to finish.
9. **None of them?** Ask which is closest and what it lacks. Deal again with the turned-down kinds in `--not`, or move the closest one six ways, and show a new board.

## The line

Most bodies follow a line. With the kit it is five to seven points, `path([[x, y, z], …])`, in window widths. Change two points, look, change again.

- Move it until you can't say where it came from.
- **Something holds still:** an edge, an axis, a point, the floor. That makes it a thing and not an effect. What lies level with the eye doesn't move with depth, so put the eye there.
- Gentle slopes. A steep one squeezes the picture beside the front one until it looks broken.
- A second line is for full speed: calm at rest, larger the harder the wheel is spun.
- Pictures needn't bend with it. They can lie straight, and the line only cuts them (`pic` in the kit).

## What carries a page

The bare shape of a loved site is worth little. These lift it. (Changed one at a time, and ranked by an AI that had been told what the client loves. So a hint, not a law.)

- **Pictures that differ.** Strong colour in front, no two neighbours alike, five different things in the first view.
- **Enough of it.** On a light ground the body covers about half the window or more. In the dark a third is enough, because the dark is a place.
- **Near and far.** Something large and close, something small and far off. The same row laid flat lost the most.
- **It stands on something,** is cut by the window, or fills it from top to bottom. Hung in the middle with air all round, it loses.
- **Light that belongs to the room:** a lamp the pictures pass, or focus on the nearest.
- **Small words with a place:** a name on everything, and four to seven short pieces of text in the corners or on the pictures' edges.

## Templates, however well they're made

A row with the middle card larger and the sides turned in. Cards with a mirror under them. A wall in perspective. A hollow panorama of equal tiles. Equal tiles bent in mid-window with air around. A barrel or a vase. White-edged prints lying askew on beige. A row that shrinks into specks. Things that float about.

## When there are no pictures

Then the body is the words, or one thing from the subject, drawn with form and light. Deal the other parts as above.

- List fifteen things that belong to it: tools, gestures, places, the units they count in, words only they use. Throw out the first two ideas. They are the trade's cliché.
- Take their own sentence literally. For a baker who says "the dough decides", things are ready in their own time.
- The visitor's hand does one thing to it, and that helps with what they came for: it becomes the index they pick from, the ticket they fill in.
- The same board, the same choice by the user.
