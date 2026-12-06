# Skills delivered whole: observation of 2026-12-06

Criterion 7 of the plan: each skill, loaded through its adapter on Claude Code and on
Codex, is delivered whole.

## Claude Code: observed, 30 of 30 whole

Each of the 30 adapters under `.claude/skills/` was loaded in its own fresh Claude Code
session started in the lane worktree on branch `feat/start-right-one-skill`
(`claude -p … --output-format stream-json --allowedTools Skill`, model Haiku, one Skill
call). The session's event stream records the text the loader handed the session. For
every skill that text contains the adapter's body, from its first character to its last,
as one unbroken string. The comparison is `delivered_whole_check.py.txt` in this folder;
the event streams are not kept.

The largest body delivered was `oak-structured-inquiry` at 14,905 characters (an adapter
body is the canonical body plus the generated header and re-pointed links).

What this does not show: what remains of a skill's text after a compaction.

## Codex: not observed

The adapters under `.agents/skills/` carry the same text, and `pnpm skills:check`
recomputes them from the canonical files. One trial run (`codex exec --json`, codex-cli
0.174.0, asked to use `oak-gates`) ran commands and answered, and its event stream did not
contain the skill's text, so it does not show what Codex's loader hands a session. No
further method was tried.
