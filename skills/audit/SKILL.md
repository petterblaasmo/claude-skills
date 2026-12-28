---
name: audit
description: Go through a whole project for what makes it slow, costly or cluttered, prove each finding, and rank them. Use when the user asks to make an app, CI or tests faster in general, cut cost or waste, remove junk, dead code or useless tests, clean up old PRs and issues, or learn from past sessions. Not for one known bug or one known slow spot.
---

# Audit

1. **One area,** the one the user named:

   | Area | Look for |
   |---|---|
   | Speed | startup, rendering, network, database, memory, also with large data and a slow network |
   | Cost | repeated queries, fetching more than is used, missing caches, polling, jobs nobody needs |
   | Junk | dead code, wrappers that do nothing, the same logic again, support for old versions nobody runs |
   | Tests and CI | tests that can't fail or repeat the types, chance failures, steps that could run at once. A test that caught a real mistake stays |
   | PRs and issues | done, duplicate, outdated. Leave anything touched in the last 7 days |
   | Past sessions | corrections and errors that keep coming back, each written as a test that fails today |

2. **Measure first.** No number, no finding. Say what is an estimate.
3. **Try to prove it wrong:** config, entry points, build scripts, names put together at runtime, other repos, versions still installed. With more than five findings, give them all to one fresh helper agent with only that job.
4. **Build the safe ones** right away, one draft PR per win, measured the same way before and after. If the user only asked what you can find, build nothing.
5. **Ask before** deleting files or tests, closing PRs, or touching billing, sign-in or data. List every one and mark those you're least sure of.
6. **Report** one table, best gain for least risk first: finding, gain, risk, proof, done or waiting. Then what you rejected and didn't measure.

At most four helpers at once, and fetch GitHub lists in one call: the Mac and the API limit are shared. Stop when two rounds in a row find nothing worth doing.
