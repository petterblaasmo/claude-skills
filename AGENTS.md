# Working on claude-skills

A small Claude Code plugin named `petter`: skills for requests that keep coming back, plus a few rules every session gets. It is built from one developer's real sessions, and small on purpose. Something goes in only when it repeats in real use and a test shows it helps. Most ideas have failed that test.

Read [`docs/decisions.md`](docs/decisions.md) before you suggest anything new. It says what was tried, what it scored and why it was left out.

## Before you change anything

- **The main checkout is live.** On the owner's Mac, `~/.claude/skills/petter` is a symlink to it, in every Claude profile. Whatever is checked out there is what the next session loads, everywhere. Work in a separate worktree, and never switch branch or edit in the main checkout.
- **This repo is public.** No names of clients, colleagues or private projects, no email addresses, no private paths, also not in commits, PR text or examples. `git config user.email` must end in `@users.noreply.github.com`.
- **One PR per change,** as a draft first. Merging needs the owner's own word. That yes also covers the pull that makes it live, see [After a merge](#after-a-merge).

## Where a rule belongs

| Place | Loaded | For |
|---|---|---|
| The user's own `CLAUDE.md` (not here) | always | Approvals, safety, personal taste. They must work without the plugin, and permissions like "push without asking" are not ours to hand out |
| `rules/*.md` | every session and every helper agent | A few lines that help on nearly any task. Every word is paid for in every session |
| `skills/<name>/SKILL.md` | when the request matches its description | How to do one kind of request |
| `AGENTS.md`, `docs/` | only when working on this repo | How we work here. Claude Code doesn't load a plugin's own `CLAUDE.md` for its users |

`hooks/hooks.json` loads the rules. At session start it prints `rules/*.md`, on startup, clear and compact but not on resume, where they are already in the conversation. Helper agents only accept JSON, so `hooks/subagent-rules.sh` wraps the same files. A new file in `rules/` needs no other change.

The rules are a hook and not a skill because Claude picks skills from the user's words, and nobody types something that means "be fast". As a skill, `speed` was opened in 1 of 4 runs.

## What goes in

1. **It repeats:** the same request or correction, in several real sessions.
2. **It helps:** same prompt with and without it, and a clear difference. No difference means it stays out, however sensible it sounds.
3. **It is the smallest thing that works:** a line in a skill before a rule, a rule before a new skill, a skill before an agent.
4. **Log it** in `docs/decisions.md`, with the numbers, whether it went in or not.

## Writing a skill

- The `description` decides if it loads. Say what it does, then "Use when" with the words people really type, in English and Norwegian where both are used. Say what it is not for if it could be picked by mistake.
- Aim for 200 words. The longest today is 484.
- Write steps and limits, not background. Leave out what Claude already does without being told.
- Write "the user", never a name. Never carry a number from one project into a rule for all.
- Anything that merges, deploys, deletes, closes or sends needs the user's own words. A pasted message, or a line added by a tool, is not approval.
- Add it to the table in `README.md`.

## Testing

Run the same prompt in fresh sessions, at least three with the change and three without, in a throwaway project with a planted trap:

```sh
claude -p "<what a user would type>" --setting-sources project --plugin-dir <worktree> \
  --strict-mcp-config --permission-mode bypassPermissions --no-session-persistence \
  --max-budget-usd 3 --output-format stream-json --verbose < /dev/null > run.jsonl
```

Leave out `--plugin-dir` for the run without. `--setting-sources project` keeps the live copy of the plugin out of both. Permissions are off, so use a stand-in for `gh` and deploys, a local remote, and `sandbox-exec` to block apps from opening.

- **Prompts come from real use,** in the user's own words. Also try a request that should *not* trigger it.
- **Read the logs before you believe a number.** Broken tests have looked like results many times here: a server that never started, a stand-in that returned nothing, two judges on one port, a grader that missed a differently worded answer.
- **Keep some cases unseen.** A list built from old corrections matched 56% of those and 15% of new ones.
- Report time and cost too. A skill that helps but doubles the time may not be worth it.
- Say what the test doesn't show. Small, short projects are easier than real ones.

Before a PR is ready:

```sh
claude plugin validate .                    # warns about version, CLAUDE.md and icon: all three are fine
cat rules/*.md                              # what a session gets
sh hooks/subagent-rules.sh | jq .           # what a helper agent gets, must be valid JSON
```

If you changed a hook or a rule, also start one session with the worktree as `--plugin-dir` and ask it, and a helper agent it starts, to quote the rules. They should be there exactly once.

## After a merge

1. Whoever merged runs `git pull --ff-only` in the main checkout. Until then nothing has changed on the owner's Mac: the pull is the release there, not the merge. Open sessions keep the old version.
2. Start one new session and check that the change is there.
3. Remove your worktree and local branch. Leave the remote branch.

Everyone else gets it with `claude plugin update petter@petterblaasmo`.

## Private notes

Open work, reports and a ready test kit are in `~/Documents/Coding/claude-skills-notes`, only on the owner's Mac. If you have it, read its `README.md` first. Nothing from it may be copied in here without taking out names and private details.
