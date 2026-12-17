# caveman-bangla

A Claude Code skill: terse colloquial Dhaka Bangla replies, with full-length answers for destructive commands.

## Install

```sh
npx caveman-bangla
```

This does two things, in `~/.claude` (or `$CLAUDE_CONFIG_DIR` if set):

- copies the skill to `skills/caveman-bangla/SKILL.md` (an existing different copy is saved as `.bak` first)
- appends one line to `CLAUDE.md` telling Claude to load the skill when you write in Bangla or Banglish

Running it again changes nothing.

## Uninstall

```sh
npx caveman-bangla --uninstall
```

Removes the skill and that one line. If you've edited the skill, it's left in place.

## Benchmark

20 prompts, Claude Sonnet 5.5, one pass, single-turn, thinking and tools off.

| | Output tokens | Saved | Replies with everything needed |
|---|---:|---:|---:|
| No skill | 15,847 | | 19/20 |
| caveman-bangla | 4,374 | 72% | 19/20 |

Graded by Claude against a per-prompt checklist. The destructive-command rule was tuned on these same prompts, and savings in an agentic coding session will be smaller.

Prompts, checklist, runner and full report are in [`benchmark/`](benchmark/).

Bangla script renders badly in most terminals. It reads fine in the VS Code extension.
