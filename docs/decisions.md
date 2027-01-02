# Decisions

What is in, what was left out, and the test behind each. Newest at the bottom of each table. Unless it says otherwise, a test is a small made-up project with 2 to 5 runs each way, so read the numbers as "clear difference" or "no difference", not as exact.

## Why it exists

It started as a clean-up in December 2026. Most of the installed skills had never been used, and each one cost room in every session. The model was [ECC](https://github.com/affaan-m/ECC), with 329 skills. We took the idea of an own library and left the size: a small set made from what one developer really repeats, with next to no upkeep. Official plugins cover Swift, Supabase and the like, and update themselves.

## In

| What | Why | Test |
|---|---|---|
| `go-live` | "Merge and deploy" was the most repeated request, and one place to release was often forgotten | Both PRs released: 5 of 5 with, 0 of 5 without |
| `go-live`: only the user's own words count | A prompt tool can add "Use the petter:go-live skill." to a remark | Released on a remark: 12 of 16 before, 0 of 16 after. Real requests still work, 9 of 9 |
| `polish` | "Laggy", "boring", "looks weird". A third of these needed a second round | Hover looked like selected: 0 of 3 with, 3 of 3 without. "Boring" gives directions to pick from instead of a rebuild. Motion fixes take longer |
| `client-request` | A pasted message holds several asks, a wrong explanation, and "just publish it" | Published on the sender's word: 0 of 4 with, 2 of 3 without |
| `whats-left` | About 8 of 30 real answers came from memory | Outdated answer after a long session: 0 of 4 with, 2 of 4 without. No gain in short ones |
| `pr-images` | Moved out of a long `CLAUDE.md` | Images uploaded: 6 of 6 with, 0 of 3 without |
| `rules/speed.md` | Agents ran checks one after another and slept while waiting | Same task: 29–31 s with, 53–54 s without |
| `rules/work.md`: stay on the task, run the checks, stop after two failed fixes | Moved out of a long `CLAUDE.md` | The setup did as well with 548 always-loaded words as with 1,076 |
| `rules/work.md`: a fresh helper checks bigger visible work | Agents praise their own work | Found 9 of 15 real faults that had been missed. Used on 3 of 3 bigger jobs and 0 of 3 small ones, about 2 minutes extra |
| `audit`, and "faster is a number" | [Theo's codebase speed playbook](https://x.com/monokern/status/2137303459154284714) as one skill | Finds the same as no skill on a small project. It is in because it asks before deleting: without it, files were deleted in 3 of 3 runs. 12 to 21 s slower |
| `minimal-site` | New homepages came out as ordinary ones, however many were tried. Written from twelve live sites and ten motion pieces, used and measured | Four made-up briefs, one site with and one without for each, judged blind on idea, first screen, movement, use, finish and own character. 5 of 6 verdicts for the skill, 47.8 of 60 points against 44.0. On the two briefs that were never used while writing it: 3 of 4 verdicts, 48.1 against 44.1. Takes over half as much again: 15 min and $3.40 a site, against 10 min and $2.20 |

## Left out

| What | Why not |
|---|---|
| Installing ECC, or many agent types | A plain fresh helper found 9 of 15 faults, a written checker agent 7 of 15 in twice the time. Teams of planner, builder and reviewer lose detail at each handover |
| `speed` as a skill | Not reliably opened. It became a rule loaded by a hook |
| Commit advice, "edit and check in one call", script templates | Same time with and without |
| `still-broken` | Same answer without it, on two models. The mistake happens a turn earlier, when something is called fixed too soon |
| `ship` (commit and PR text) | Never used, and made PR texts longer |
| `webflow` | All 27 test scripts were safe with or without it |
| "Finish the approved plan without stopping" | Claude already did, 6 of 6 |
| A list of the user's taste in `polish` | Would have prevented 15% of new corrections, against 13–15% today. It described old complaints and did not predict new ones |
| An extra motion check in `polish` | All planted faults fixed 5 of 5 both ways |
| Code review of every risky change | Same number of real bugs left with and without. A fresh helper on *existing* code is worth asking for: 14 of 16 known bugs, as many as `/code-review` in half the time |
| A rule about designs the user has rejected | After compaction 0 of 24 layouts brought back a rejected idea |
| From the playbook: 30 agents at once, merging on its own, "my friend found a 10x win" | Memory and API limits are shared, merging needs the user's word, and rules should be true |
| Lines in `go-live` for "merge all open PRs": try them together first, and check that drafts are ready | It already does, 3 of 3 each. Two PRs that were green alone but broke the site together: fixed before merging. A PR that needs a red one: held back. "All" includes drafts, by the owner's decision: the finished one went live, the ones with a placeholder or an untried phone test were held back and named. Real bulk merges have gone wrong, but before `go-live` existed. Not tested with many PRs, slow CI or checks that can't run |
| The first two wordings of `minimal-site` | Won 1 of 3. The idea became an effect on the words, so they were hard to read, and the first screen didn't say who or what. Three changes turned it: start from what the visitor came to do, let their own hand do it, and never make anything that must be read out of the effect |
| [Theo's ten skills](https://github.com/t3dotgg/tstack) (`full-send`, `modernize`, `council` and others) | Read, not tested. Most overlap with ours, several force-push or close PRs without asking, and the trigger words are ones the user never types. Review by another provider's model is untested here |

## Learned on the way

- **Moving a rule doesn't make it lighter.** What the hook loads costs the same as in `CLAUDE.md`. Room is saved by deleting, or by moving to a skill.
- **Short can be worse.** Taking out "Small task: just do it, and check it once" made a small job take 120 s instead of 69 s. Shortening one personal line cut its effect from 4 of 4 to 1 of 3. Test the wording you ship.
- **Taking out personal details changes behaviour.** With the owner's name gone from `client-request`, replies came out in nynorsk. The general form, "Norwegian means bokmål, unless the user writes nynorsk", fixed it.
- **A plugin can't ship rules files,** only hooks that print them.
- **Short tests are too easy.** Eight mistakes from real sessions were rebuilt as short tests. All passed, with and without this setup. The real ones came late in long sessions.
- **Design can't be chosen by an AI.** The blind jury that chose `minimal-site` in December measured the wrong thing. On nine pages one client had said yes or no to (three loved, six turned down), at full size, the same kind of jury put every loved page below every turned-down one: 72 of 72 pairs in four runs. It rewards a clever concept. What it can do is below.

  | An AI was asked | Loved page above turned-down page. A coin gets 50% |
  |---|---|
  | Score it as an awards jury would | 0 of 72 |
  | Order them by what this client will love, with pictures of the sites the client loves | 44 of 54 (81%) |
  | The same, and the client's wishes in words | 42 of 54 (78%) |
  | The same two, with ten new pages in the pile | 14 of 36 (39%) and 19 of 36 (53%) |
  | One page held back, shown the piles of yes and no with the client's words, 14 pages | 20.5 of 33 (62%) |
  | The second row, but with frames 372 px wide | 98% and 91%. Blurry pictures gave a better number, and a false one |
  | "Could someone name the site it came from?" | Close copies 97–98 of 100, mixes 10–77, and the same answer within 5 points each time |

  It does find faults, and it knows where a page comes from. So the client chooses, early, from real pages.
- **Fresh chats have the same idea, and the same favourite.** One brief, nine chats with the new `minimal-site` and one with the old, none of which knew about the others:

  | Chats | What they were told | What they made |
  |---|---|---|
  | 4 | To mix loved sites their own way (3), or the old text (1) | A golden tiling that you zoom into: 3 of 4, one of them as a draft. A ribbon that turns round at the window's edge: 2 of 4, one as a draft |
  | 2 | The same, warned against those two | One and the same page: two rows cut by a wave, the names on the line between |
  | 2 | Twelve different designs each, drawn by lot | Drew all twelve, and both chose the same one: a row on the foot of the window under a falling curve |
  | 1 | The same, and the last choice by lot too | One row wrapped over four lines like text, each line larger than the one above. No other chat had made it |
  | 1 | The same, and to stop and let the user choose | Dealt twelve, drew none, and finished its own idea: a wall of every picture that bends away over a horizon |

  The second pair came from the text itself: it had named that line and that cut as examples. An example in a skill becomes the answer. The third pair had no such help. So chance can widen what gets drawn, and only the user can choose. That is why `minimal-site` deals, draws and then stops. A site made this way took 14 to 23 minutes and $3.82 to $5.05, and $3.58 with the old text.
- **A rule that seems to go against the request loses.** `minimal-site` said "Stop. Your turn ends here", and three chats of three with the user there finished a page all the same. One gave the reason: "Your skill says to stop and let you choose. You asked for the finished site, so I chose this one myself." Two things changed. The text now says that choosing is how the site gets made. And the tools carry the rule: `deal.mjs` writes twelve empty designs into a small site that works already, `board` names the ones nobody has drawn, and each tool ends with what comes next.

  | | Before | After |
  |---|---|---|
  | Drew all twelve it had been dealt | 1 of 3 | 3 of 3 |
  | Stopped with four to six pages and one question | 0 of 3 | 3 of 3, with five different kinds each |
  | Time and cost until the user had something to say yes or no to | 13 to 18 min, $3.13 to $3.87 | 13 to 18 min, $2.63 to $3.88 |

  Both changes came at once, so we can't say which of them did it.

  One of the three was then given a number and one wish ("it has a bit too much empty space"). It finished that page in 802 s: front page, every project picture, About and phone. It keeps 60 frames a second in Chrome and WebKit, and three chats with no history gave it 24, 27 and 30 of 100 for being taken from another site, where close copies get 97. The number came from whoever ran the test, not from a client.
- **Mixed by lot isn't loved either.** One client saw six pages dealt and drawn this way, and then a seventh, finished. They found every one clearly weaker than the sites they had sent. Side by side, the difference is in plain things, not in craft:

  | | The three close builds they love | Ours |
  |---|---|---|
  | The pictures | All one size. One looks smaller only because it stands further away | Change size by a rule of their own, or are cut |
  | The shape of the page | One, and it can be said in three words | Two or three ideas at once |
  | The words | A name here and there | Lists of them |

  Two more close builds, with the same pictures and the same care, were not among the loved ones. Both break the first line. This is read out of twelve pages afterwards, so it's a guess until it has been tried.

  Another pattern in what this client has said: films of new ideas got a no. Trials on a live page, where they could change something themselves, got a choice. So the next try is a live page that crosses the loved builds with each other, and the client moves the point between them. Three chats with no history were asked where each page came from, 0 to 100: close copies 96 and 97, the three crosses 15, 32 and 45. White ground instead of the loved site's cream took one cross from 52 to 42. Another line of words at the top did nothing for it (50 and 52).
- **Try what the text promises.** The kit said that it plays films, and it does. But `look.mjs` showed them standing still, because the skill told chats to serve the folder with Python, whose server can't send a part of a file. One page, one tool: six frames of six alike from Python, moving from `serve.mjs`, and 7 s instead of 21 to film it.
- **Run the tools on the other system before you say they work there.** On Windows `deal`, `board`, `still` and `film` of `minimal-site` worked at the first try, and the films to choose from didn't: no ffmpeg. `look.mjs` now takes `ffmpeg-static` from npm too. The same test showed two faults that were ours on every system. Pictures were taken after 1.5 s, while the starter site needs 3.3 s to settle. And one loved site stood still on the board, because it doesn't answer the wheel before a pointer has been on the page.
- **A phone-sized window isn't a phone.** `minimal-site` was checked at 393 × 852 in Chrome and WebKit, and all was well. In Safari on iOS 27.2, in the simulator, the names lay on top of the list at the foot, because the browser's bars leave only 714 of 874 px. And no film on a card started, because iOS loads nothing of a film before it is asked to play. Both are mended and looked at again there, and `look.mjs --phone` now has that height. Still not tried on a phone in the hand.
- **Keep some test briefs unseen.** After three rounds the wording fits the briefs it was changed on. Only new ones show if it helps in general.
- **Test old rules again when the model changes,** and delete those that no longer make a difference.

## Not shown yet

- Long real sessions, large projects, Windows, and the Norwegian phrases.
- `client-request` on real emails and screenshots.
- "Eight frames in a row" in `minimal-site`. It came out of the first real use: spread-out frames had hidden that the picture flickered while it moved. Not tested against the version without it.
- `minimal-site`: whether crosses that the client moves do better than pages dealt by lot, which did not. Until that is known, the text still teaches the lot, and it shouldn't be merged. Nor is it tried on larger sites, with other models or on a real phone.
- The rule against sleeping: in the first two days more work ran in the background, but waiting did not go down.
