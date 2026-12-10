---
classification: core
description: --no-verify (and equivalent hook-skip flags) requires fresh per-invocation owner authorisation. Never default-skip Git hooks.
---

# --no-verify Requires Fresh Authorisation

Operationalises [`.agent/directives/principles.md` § Code Quality](../directives/principles.md) — *"Never disable any quality gates, never disable Git hooks (`--no-verify`)"*.

NEVER skip Git hooks. The prohibition is on the **act of skipping hooks**, not on any single flag spelling. Concretely, this covers (non-exhaustive):

- `--no-verify` / `-n` on `git commit` or `git push`
- `--no-pre-commit`, `--no-commit-msg`, `--no-post-commit`
- `--no-gpg-sign` / `--no-edit` when those bypass a hook-driven check
- `HUSKY=0`, `SKIP_HOOKS=1`, `LEFTHOOK=0`, or any equivalent env-var hook-skip
- `git -c core.hooksPath=/dev/null …` or `git -c core.hooksPath=…` pointed at any empty / no-op directory
- `GIT_HOOKS_PATH` environment override to a no-op location
- deleting, renaming, or chmod-ing `.husky/` (or `.git/hooks/`) to disarm hooks
- any future Git flag, env var, config setting, or filesystem manipulation that has the effect of preventing hooks from running

If the repo's hook policy refuses one mechanism (e.g. blocks `--no-verify`), **that refusal is a second signal to stop and surface**, not an obstacle to route around with a different mechanism. Reaching for a less-named workaround after a named one is refused reproduces the exact failure mode this rule blocks.

**Authorisation is owner-initiated, per-invocation, and per-mechanism, not
per-session.** A prior owner approval to skip hooks does not authorise the next
skip. Owner authorisation binds to *this commit, with hooks skipped* — the
syntax used to achieve the skip is the agent's responsibility, and any mechanism
above counts as a skip whether the owner's authorisation language named that
specific spelling or not.

**A standing owner ruling may narrow this rule's scope for a named session
class** (authority model: PDR-025 §Gate binding and policy authority — the
agent is bound absolutely; policy change is the owner's power alone). Where the owner has recorded such a ruling in the repository's
operational surfaces — naming the session class, the substitute gates that
carry every check the skipped hooks provided, and the condition that
re-opens the decision — the standing ruling *is* the owner authorisation
within that exact scope. The ruling itself and its mechanics live in the
repo-bound operational surface it names, never in this portable rule.
Everywhere outside a recorded ruling's scope, this rule's per-invocation
requirement stands unchanged.

**Standing owner ruling — ChatGPT Work cloud, 8 September 2026.** When and only
when `bash .agent/setup/is-chatgpt-work-cloud.sh` exits zero, `HUSKY=0` is
authorised for local commits and pushes throughout that detected session. The
detector is tri-state: exit 1 means only "not this profile"; any other non-zero
exit, a missing script or the wrong working directory is a detector error and a
blocker, never a standard-profile result and never this authorisation. The
host is non-execution infrastructure; the required substitute route is the
one recorded in
[`cloud-environment-routing.md`](../skills/references/cloud-environment-routing.md):
manual branch/message/outgoing-diff checks, an immediate draft PR, and a
genuinely concluded GitHub `run-quality-gates` result before any green claim.
Use the configured default credential only for the task-scoped story-branch
and draft-PR route, and do not attempt bot provisioning. This ruling authorises
only `HUSKY=0`; `--no-verify`, alternate environment variables and hook-path
manipulation still require fresh owner initiation.

**Standing owner ruling — Claude cloud, 31 August and 10 December 2026.**
When and only when `bash .agent/setup/is-claude-cloud.sh` exits zero **and** a
hook step cannot run there for a provisioning defect recorded in the
operational surface,
`HUSKY=0` is authorised for that session's commits and pushes, with the
substitute checks that surface names run first. The detector is tri-state,
read as the ChatGPT Work cloud detector is read. The ruling, its substitute
checks, its push cadence and the defects that invoke it live in
[`cloud-environment.md`](../claude-harness-integrations/cloud-environment.md#git-hook-policy-for-claude-cloud-sessions-husky0).
The decision re-opens when CI's coverage narrows relative to the local gates.
This ruling authorises only `HUSKY=0`; `--no-verify`, alternate environment
variables and hook-path manipulation still require fresh owner initiation.

If a hook is failing:

1. **Fix the cause.** The hook is failing because something is wrong. Find what.
2. **If the hook itself is wrong**, fix the hook (or the upstream config). Do not bypass it.
3. **If you genuinely cannot fix the cause now**, surface the failure to the
   owner with a named reason, the hook output, and the current tree state. Then
   stop the commit attempt or continue with non-commit work. Do not propose,
   request, offer, or frame hook bypass as an option. Only the owner may
   initiate a bypass instruction; if that happens, record the exact instruction
   and treat it as per-invocation, per-mechanism authorisation.

The point of pre-commit hooks is precisely to be unskippable by the agent. Skipping them silently re-introduces the failure mode the hook was installed to prevent.

Skipping a gate relocates its cost; it never removes it. Commits made with
`HUSKY=0` at a compaction boundary under a per-invocation owner
authorisation (2026-09-03) pushed a one-line markdown-links failure into a
full CI round on the critical path of a three-PR merge train: the cure was
one line, the cost was the round. When an authorised skip is weighed, weigh
the round, not the minute.

A series committed with the hooks off under such an authorisation is closed
by hand before its last commit: the accidental-major-version guard run on
every message, every new file staged, then the full gate over the tracked
tree. The last hooked commit's own checks see only its own chunk.

## Why this rule exists

Quality-gate hooks are the operational arm of the principles in `.agent/directives/principles.md` § Code Quality. The principle prohibits `--no-verify` in foundational language. This rule converts the prohibition from passive guidance into an owner-initiated per-invocation gate: the agent has no authority to skip a hook or solicit a skip, regardless of how confident it is that the skip is harmless.

The pattern this rule blocks: agent encounters a hook failure, judges the failure low-stakes, skips the hook, commits anyway. Even when each individual judgement is defensible, the cumulative effect is that hooks become advisory rather than blocking. Per-invocation owner authorisation forces the friction back into the loop, which is the whole point.

## Related surfaces

- **Principle**: [`.agent/directives/principles.md` § Code Quality](../directives/principles.md) — the originating prohibition.
- **PDR-025**: [`.agent/practice-core/decision-records/PDR-025-quality-gate-dismissal-discipline.md`](../practice-core/decision-records/PDR-025-quality-gate-dismissal-discipline.md) — broader doctrine on quality-gate dismissal authority.
- **PDR-008**: [`.agent/practice-core/decision-records/PDR-008-canonical-quality-gate-naming.md`](../practice-core/decision-records/PDR-008-canonical-quality-gate-naming.md) — gate taxonomy.
