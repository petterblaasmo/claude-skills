---
name: audit
description: Find what makes a codebase slow, costly or cluttered, prove each finding, and report it ranked before changing anything. Use when the user asks to make an app, CI or tests faster in general, cut cost or waste, remove junk, dead code or useless tests, clean up old PRs and issues, or learn from past sessions. Not for one known bug or one known slow spot.
---

# Audit

Change nothing until the user has picked from the report. That includes deleting code or tests and closing PRs.

1. **One area at a time,** the one the user named:

   | Area | Look for |
   |---|---|
   | Speed | startup, rendering, network, database, memory, with large data and a slow network |
   | Cost | repeated queries, fetching more than is used, missing caches, polling, jobs nobody needs |
   | Junk | dead code, wrappers that do nothing, the same logic again, support for old versions nobody runs |
   | Tests and CI | tests that can't fail or repeat the types, chance failures, steps that could run at once. A test that caught a real mistake stays |
   | PRs and issues | done, duplicate, outdated. Leave anything touched in the last 7 days |
   | Past sessions | corrections and errors that keep coming back, each written as a test that fails today |

2. **Measure first.** No number, no finding. Say what is an estimate.
3. **Try to prove it wrong.** Give all findings to one fresh helper agent whose job is to show the code is needed or the number is wrong: config, entry points, build scripts, names put together at runtime, other repos, versions still installed. Drop what falls.
4. **Report** one table, best gain for least risk first: finding, gain, risk, proof. Then what you rejected and what you didn't measure. For PRs, list every one you'd close and mark those you're least sure of.
5. **Build only what the user picks,** one PR per win, measured the same way before and after.

At most four helpers at once, and fetch GitHub lists in one call: the Mac and the API limit are shared. Stop when two rounds in a row find nothing worth doing.
