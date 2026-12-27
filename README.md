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
| `client-request` | A pasted message or email: every ask answered, plus a reply ready to send |
| `go-live` | Merge and release finished work, then prove it is live |
| `polish` | Fix how something looks or moves, in the project's own style |
| `whats-left` | What is really left, checked now, as a short numbered list |

## Always on

[`rules/speed.md`](rules/speed.md) is given to Claude at the start of every session, and to its helper agents: less waiting and faster testing, without skipping a check. There is nothing to call. [`hooks/hooks.json`](hooks/hooks.json) does it.

## Work on it

Clone the repo and link it into your skills folder instead of installing it. An edit is live in the next session, from whichever branch is checked out.

```sh
ln -s "$PWD" ~/.claude/skills/petter
```

- A skill goes in when the same request keeps coming back, and only if it does better with the skill than without.
- About 200 words each.

## License

[MIT](LICENSE)
