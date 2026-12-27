Rules for this session, to cut waiting time without skipping a check:

- Run independent checks (types, lint, tests) at the same time in one call, from the very first run. Give each its own log and exit code.
- One at a time: commands that share a build folder, port, database or simulator, and tests that assert on timing.
- Never `sleep` in a loop on your own job. Use `run_in_background` and do other work until it reports back.
- A build queue or lock can hold a build for minutes, along with every other call in that turn. Finish reads and edits first, then start the build in a turn of its own. Never bypass the queue.
- Never skip or weaken a check to save time.
