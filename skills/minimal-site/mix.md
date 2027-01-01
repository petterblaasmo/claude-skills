# Deal, draw, throw out

**Your first idea is everybody's, and so is your favourite.** Eight chats that knew nothing of each other got the same brief. Of the first four, three drew a golden tiling that you zoom into and two a ribbon that turns round at the edge of the window. Warned against both, the next two made one and the same page: two rows cut by a wave, with the names on the line between them. The last two were dealt twelve designs each, all different, and both chose the same one: a row on the foot of the window under a falling curve.

So chance thinks first, then you draw, and the user chooses. Each does the part the others can't.

## The deal

```sh
node tools/deal.mjs 12 --from jesper,pacome,brandon --not "coil, paper"
```

Twelve designs, each in seven parts: body, way, hand, size, near, light, words. Three parts come from three of the sites they love, the rest by lot.

- `--from`: their sites, if they are in [references.md](references.md). Others you study first and write down as rows in a table of your own with the same columns: `--add mine.md`.
- `--not`: everything they have turned down.

## Draw all twelve

1. One page, `?v=1` to `?v=12`, with the same pictures and words. Each is a `place` of a few lines in the kit. Rough, but with the right size, light and words, and it moves.
2. **As they were dealt, the odd ones too.** "That won't work" isn't known before it is drawn. Where two parts fight, the body wins. Don't trade a part for one you like better: that road leads back to everybody's page.
3. `look.mjs board`, at the size of the user's own window, at rest and moving, each picture 600 px wide or more. Small, blurry boards gave us the wrong answer.
4. **Throw out for faults, never for taste:** a template (below), what they have said no to, pictures nobody can read, the weaker of two that look alike.
5. Keep three or four bodies and work on each: move its line, its size, where the window cuts it, which pictures stand side by side. Eight more on a new board.
6. **Show the user four to six, each of its own kind,** and at least two that you wouldn't have picked. One body in six colours is one, and so are two, three and four rows of the same pictures. Say each in five words: if two of them sound alike, one goes. Film each with the same hand (`look.mjs movie`), then `look.mjs choose` numbers them in one film and one picture. Ask one question: which number would you put your name on?
7. **Then end your turn.** Two chats that had the user there went on by themselves, because nothing stopped them, and finished a page nobody had chosen. Only when the user has said that they are away does `deal.mjs --pick 3,7,11` draw the one to finish.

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
