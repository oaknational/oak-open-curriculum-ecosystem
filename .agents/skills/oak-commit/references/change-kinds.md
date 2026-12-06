# Commit: kinds of change, and why this skill is built as it is

Part of [the `commit` skill](../SKILL.md). Read this when the change edits a canonical skill file, touches version-bearing files or is a generalisation move.

## Platform Adapters

This skill is **passive / always-active** — discovery, not invocation.
Adapters are generated skill-form thin pointers. PDR-051 is authoritative for
the current adapter topology; do not hand-maintain a platform inventory here.
For this owned skill the generated adapters currently live at:

- `.agents/skills/<prefix>-commit/SKILL.md` — cross-tool alias used by Codex
  and other standards-compliant `.agents/` consumers.
- `.claude/skills/<prefix>-commit/SKILL.md` — Claude Code adapter (the host's
  skill prefix).

The retired custom-command and per-platform skill directories are not valid
homes for this workflow. Regenerate adapters with `pnpm skills:generate`
(the root script — it builds first and pins the estate's required
`--prefix`) and verify with `pnpm skills:check` or
`pnpm portability:check` after canonical changes. The workspace-filtered
form now also works (its script anchors at the repo root and pins the
prefix; the 2026-07-02 wrong-cwd failure is cured at the script). Any edit to
a canonical skill needs a render, since the rendered adapters carry the
description, the path and the body: run `pnpm skills:generate` then
`pnpm skills:check` before the commit (a description change that skipped the
render failed the push in the sibling estate, 2026-10-02).

5. **Surface any repo-specific extra hooks** flagged by `.husky/commit-msg`. In
   this repo at the time of writing, `pnpm agent-tools:prevent-accidental-major-version`
   (`agent-tools/src/version-guard/prevent-accidental-major-version.ts`) runs
   **before** commitlint and blocks accidental major-version bumps in commit
   headers — factor that into the message draft if the change touches
   version-bearing files.

When the change is a generalisation move
([`record-generalisation-moves`](../../../../.agent/rules/record-generalisation-moves.md)),
add its `Practice-Generalisation:` trailer beside `Co-Authored-By`.

Create a well-formed commit for the current changes. This skill converts
commitlint from a post-hoc rejection surface (the `commit-msg` hook fires
*after* a full message has been drafted) into an **active, pre-draft tripwire**:
the constraints are enumerated inline before drafting, the message is
validated by `pnpm agent-tools:check-commit-message` before `git commit` is invoked,
and the shared git index/head window is claimed briefly before staging or
committing.

**Always-on** — every commit, every session, no trigger required.

**Motivating pattern**:
`passive-guidance-loses-to-artefact-gravity`
applied to commit authoring. Prior prose guidance said "lines under 99 chars"
without surfacing the preset's actual rules; every session hit rework
(subject-case violations, header-length overruns, missing footers). This skill
closes that exposure window.

Owner-ratified, three corrections in a fortnight (2026-08-17
"BATCH-CADENCE"; 2026-08-26; 2026-08-31, verbatim core: committing "takes
nearly 15 minutes, if you commit every change then we are limiting
ourselves to four or five changes per hour... a massive waste of
tokens"). The ruling sat in the field notes each time and did not fire at the
reach-for-commit moment; this section is its firing surface.

## Why This Skill is Active, Not Passive

Commitlint's `commit-msg` hook is a tripwire, but a **post-hoc** one — it fires
*after* the full message has been drafted. Every failure becomes rework. This
skill installs a **pre-draft** tripwire: constraints are enumerated inline
*before* the agent drafts, and `pnpm agent-tools:check-commit-message` runs the same
commitlint config *before* `git commit` is invoked. The live hook is still the
ground truth — this skill does not replace it — but the rework loop is closed
at draft time rather than commit-invocation time.

## Related Surfaces

- Pattern: `.agent/memory/active/patterns/passive-guidance-loses-to-artefact-gravity.md`
  — the failure mode this skill counters.
- PDR: [`.agent/practice-core/decision-records/PDR-029-perturbation-mechanism-bundle.md`](../../../../.agent/practice-core/decision-records/PDR-029-perturbation-mechanism-bundle.md)
  — design principles (firing cadence first; two complementary layers target:
  enumerate inline at draft time + format-check at invocation time).
- PDR: [`.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md`](../../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md)
  — `capture → distil → graduate → enforce`. The diagnostic log is a
  **diagnostic substrate** the pipeline reasons over; pending PDR-011
  amendment to name diagnostic substrates as a distinct surface class
  (see `repo-continuity.md § Pending-graduations register additions
  (2026-04-23 handoff)`).
- Diagnostics: `.agent/memory/operational/diagnostics/README.md`
  — convention for diagnostic logs when the owner explicitly enables them.
- Principles: [`.agent/directives/principles.md`](../../../../.agent/directives/principles.md)
  — the `--no-verify` fresh-authorisation invariant.
