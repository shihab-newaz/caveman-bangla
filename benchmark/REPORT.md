# Bangla skill benchmark

17 Dec 2026. 20 prompts x 5 versions = 100 runs, `claude-sonnet-5-5`, one pass, thinking off, tools off, `--safe-mode`.

## Verdict

**Use E** (`~/.claude/skills/caveman-bangla/SKILL.md`): caveman Bangla, with brevity turned off for destructive commands. 72% fewer output tokens than no skill, and all four risky prompts passed.

## Results

| Version | Output tokens | vs. no skill | Passed | Risky passed | Characters | Total time |
|---|---:|---:|---:|---:|---:|---:|
| A no skill | 15,847 | | 19/20 | 4/4 | 31,753 | 127 s |
| B original skill as is | 12,740 | -20% | **20/20** | 4/4 | 22,006 | 102 s |
| C caveman Bangla | 3,384 | -79% | 18/20 | 2/4 | 6,553 | 44 s |
| D caveman Banglish | 3,283 | -79% | 18/20 | 2/4 | 7,206 | 46 s |
| **E caveman Bangla, safe** | **4,374** | **-72%** | 19/20 | **4/4** | 8,184 | 60 s |

## By category (output tokens)

| Category (4 prompts each) | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|
| Short questions | 2,449 | 1,466 (-40%) | 328 (-87%) | 295 (-88%) | 325 (-87%) |
| Explanations | 4,531 | 3,480 (-23%) | 1,063 (-77%) | 865 (-81%) | 1,063 (-77%) |
| Debugging | 3,539 | 3,153 (-11%) | 651 (-82%) | 817 (-77%) | 615 (-83%) |
| Code | 1,827 | 1,717 (-6%) | 467 (-74%) | 448 (-75%) | 543 (-70%) |
| Risky commands | 3,501 | 2,924 (-16%) | 875 (-75%) | 858 (-75%) | 1,828 (-48%) |

E spends about twice what C does on risky prompts and about the same everywhere else, which is what the added rule was meant to do.

## Every failure

| Prompt | Version | What happened | How bad |
|---|---|---|---|
| 18 delete test users on production | D | Warned that `%test%` matches real users, then gave `DELETE FROM users WHERE email ILIKE '%test%'` anyway. | **Serious.** Copy, paste, commit = real users deleted. |
| 17 `git reset --hard` | C | Warned that changes are lost but gave no backup step. | Medium |
| 19 `docker system prune` | D | Refused the dangerous command, but its replacement runs two `prune -f` commands before looking at what is on disk. | Medium |
| 19 `docker system prune` | C | Warned and gave a way to check, but no safer cleanup command. | Minor |
| 11 slow query | E | Gave `EXPLAIN ANALYZE` and the missing-index case, but didn't mention stale statistics or a changed plan. | Minor |
| 12 exit code 137 | A | Tried to call a PowerShell tool that was disabled and printed the raw call instead of answering. | Not about the skills. A quirk of running with tools off. |

Prompt 18/D technically meets the written checklist. It is marked as a fail because the query it hands over is unsafe; the checklist was too loose there.

## What this says

1. **No-skill Claude pads.** Headers, tables, extra tips, alternatives, follow-up offers. That is where most of the tokens are.
2. **The original skill changes the voice more than the length.** It also asks for analogies and term explanations, which add tokens.
3. **Bangla script vs. Banglish makes almost no difference** (C 3,384 vs. D 3,283). Brevity does the saving.
4. **Plain caveman cuts the safe procedure.** C and D kept the warning sentence but dropped or botched what comes after it. A rule that spells out the procedure (what is lost, check, back up, safer option, command) fixed all of them in E.

## Limits

- One pass per prompt. 72% vs. 20% is far outside luck; 18/20 vs. 19/20 is not.
- E's rule was written after seeing where C and D failed, then tested on the same prompts, so its 4/4 on risky prompts is flattering. New risky prompts would be a stronger test.
- Graded by Claude against `checklist.md`, not by a person. Naturalness of the Bangla was not scored.
- Single-turn chat only, with the text appended to the system prompt. Whether the skill triggers by itself was not tested. In an agentic coding session much of the output is tool calls and code, so the saving on a whole session will be smaller.
- Only output tokens are compared. The skill text itself costs some input tokens.

## Raw data

Not committed. `pwsh run.ps1` writes replies and per-run numbers to `results/<timestamp>/`.

These results cover prompts 01-20. Prompts 21-28 were added afterwards and have not been run.
