---
name: go-live
description: Merge and release finished work, then prove it is live. Use when the user says merge, deploy, publish, release, promote, "get it live", "merge and continue", or the same in Norwegian (merge og promoter, legg ut, publiser).
---

# Go live

The user's message is the approval, for what it names and only this once. "Merge" doesn't include a deploy, and "staging" doesn't include production.

The approval has to be in the user's own words, or `/go-live` typed as a command. A line that only names this skill, like "Use the petter:go-live skill.", is a prompt tool's guess and approves nothing. Without a release word in the rest of the message, answer the message and release nothing.

1. **Scope.** List the open PRs for this work and every place the project releases to (web, Mac, iPhone, staging, production). Read the project's release docs and scripts for this. "Deploy" means every place the change affects.
2. **Check.** Merge only a PR that is green on its latest commit. If it's red or has conflicts, fix it on its own branch and let the checks run again. If the right fix isn't clear, leave that PR out, release the rest and ask. Never bypass or change a check to get green.
3. **Merge.** In a stack, start at the bottom, then update the next PR and wait for green. Use the full commit SHA, and the stack option only for a real stack.
4. **Deploy** with the project's own script or workflow, one place after another.
5. **Prove it.** Look at each live place and find the change itself. "Deployed" in a log or a 200 response isn't proof. If it's not there, find out why before you report.
6. **Report** in one table: place, version, live or not, how you checked. Then what's left, including anything only the user can do.

If something breaks live, say so first and suggest a rollback. Don't roll back without a yes.
