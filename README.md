# caveman-bangla

A skill for Claude Code, Codex, OpenCode, Antigravity and anything that reads `AGENTS.md`: terse colloquial Dhaka Bangla replies, with full-length answers for destructive commands.

## Install

```sh
npx caveman-bangla                  # Claude Code
npx caveman-bangla codex            # Codex
npx caveman-bangla opencode         # OpenCode
npx caveman-bangla agy              # Antigravity CLI
npx caveman-bangla all              # all four
npx caveman-bangla agents-md        # ./AGENTS.md in the current project
```

Each target gets a copy of `SKILL.md` and one line in its instructions file, telling it to use the skill when you write in Bangla or Banglish:

- `claude`: `~/.claude/skills/caveman-bangla/` + `~/.claude/CLAUDE.md`
- `codex`: `~/.codex/caveman-bangla/` + `~/.codex/AGENTS.md` (or `AGENTS.override.md` if you use one)
- `opencode`: `~/.config/opencode/caveman-bangla/` + `~/.config/opencode/AGENTS.md`. If you have no OpenCode `AGENTS.md`, OpenCode reads your `CLAUDE.md`, so nothing is created; install `claude` instead
- `agy`: `~/.gemini/caveman-bangla/` + `~/.gemini/GEMINI.md`
- `agents-md`: `./.agents/caveman-bangla/` + `./AGENTS.md`

Running it again changes nothing. An existing different `SKILL.md` is saved as `.bak` first.

## Uninstall

Same command with `--uninstall`:

```sh
npx caveman-bangla --uninstall
npx caveman-bangla all --uninstall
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
