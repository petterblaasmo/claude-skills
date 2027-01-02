# Skills

Short Claude Code skills, built from the work that keeps coming back.

## Install

```sh
claude plugin install petter --marketplace petterblaasmo/claude-skills
```

Inside a session it's the same with a slash: `/plugin install petter --marketplace petterblaasmo/claude-skills`. It works from the next session.

## Skills

Write as you normally do and Claude picks the skill, or type its name, like `/go-live`.

| Skill | Use |
|---|---|
| `audit` | What makes a project slow, costly or cluttered, proven and ranked. Asks before it deletes |
| `client-request` | A pasted message or email: every ask answered, plus a reply ready to send |
| `go-live` | Merge and release finished work, then prove it is live |
| `minimal-site` | A new site or homepage mixed from the sites you love: a board of real pages to choose from, then the chosen one finished, phone and all |
| `polish` | Fix how something looks or moves, in the project's own style |
| `pr-images` | Before and after images in a PR, without opening a window |
| `whats-left` | What is really left, checked now, as a short numbered list |

## Always on

Claude and its helper agents get these at the start of every session. There is nothing to call: [`hooks/hooks.json`](hooks/hooks.json) does it.

- [`rules/speed.md`](rules/speed.md): less waiting and faster testing, without skipping a check
- [`rules/work.md`](rules/work.md): stay on the task, check before saying done, find the cause, and a fresh pair of eyes on bigger visible work

## Work on it

Clone the repo and link it into your skills folder instead of installing it. An edit is live in the next session, from whichever branch is checked out.

```sh
ln -s "$PWD" ~/.claude/skills/petter
```

- [`AGENTS.md`](AGENTS.md) is how to work here, for people and agents. [`docs/decisions.md`](docs/decisions.md) is what was tried, and why most of it was left out.
- A skill goes in when the same request keeps coming back, and only if it does better with the skill than without.
- Aim for 200 words each. The longest today is 490.

## License

[MIT](LICENSE)
