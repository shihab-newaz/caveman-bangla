# caveman-bangla

A Claude Code skill: terse colloquial Dhaka Bangla replies, with full-length answers for destructive commands.

## Install

```sh
git clone https://github.com/shihab-newaz/caveman-bangla.git
npx ./caveman-bangla
```

`npx github:shihab-newaz/caveman-bangla` is the one-command form, but npm 12 blocks installs from git by default.

This does two things, in `~/.claude` (or `$CLAUDE_CONFIG_DIR` if set):

- copies the skill to `skills/caveman-bangla/SKILL.md` (an existing different copy is saved as `.bak` first)
- appends one line to `CLAUDE.md` telling Claude to load the skill when you write in Bangla or Banglish

Running it again changes nothing. To uninstall, delete the folder and the line.

## Benchmark

20 prompts, Claude Sonnet 5.5, one pass, single-turn, thinking and tools off.

| | Output tokens | Saved | Replies with everything needed |
|---|---:|---:|---:|
| No skill | 15,847 | | 19/20 |
| caveman-bangla | 4,374 | 72% | 19/20 |

Graded by Claude against a per-prompt checklist. The destructive-command rule was tuned on these same prompts, and savings in an agentic coding session will be smaller.

Bangla script renders badly in most terminals. It reads fine in the VS Code extension.
