---
name: oak-commit
description: Create a conventional commit that meets this repository's commit checks, staged by explicit path. Use for every commit, in any checkout. Not for pushing or opening a pull request (pr-lifecycle).
---

<!-- Generated from `.agent/skills/change-custody/commit/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Commit

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Create a well-formed conventional commit. Always active. Classify the host first: standard profiles use repo tooling and hook coordination; detected ChatGPT Work cloud uses manual static/message checks, HUSKY=0, the configured default credential and draft-PR CI without local execution.

## Cadence Gate — Is This Parcel's Sitting Over?

Before drafting a message, answer one question: **is this parcel's
sitting over?** Parcels accumulate in the working tree across a sitting;
ONE commit ceremony lands at the safety boundary (a session close, a
handoff or freeze, a merge-readiness point, a review round's settlement
push); push once per boundary. Small commits stay small — the cure is
cadence, never squashed scope — and adjacent small parcels batch into one
cycle. The stop-hook's uncommitted-changes nag is not a commit trigger; a
review round is not a safety boundary; freezes and handoffs are never left
unpushed. Under relocated gates the same ruling covers PUSHES: the minimum
spacing is a genuine required-check conclusion on the previous head, and a
rollup on a superseded head is never reported. See the
[ChatGPT Work route](../../../.agent/skills/references/cloud-environment-routing.md#chatgpt-work-cloud-profile)
or the
[Claude cloud route](../../../.agent/claude-harness-integrations/cloud-environment.md#git-hook-policy-for-claude-cloud-sessions-husky0),
whichever the environment classification selected (Claude cloud: only
under its recorded fallback).

## Before You Draft — Load the Live Constraints

Run these steps **before** formulating the commit message.

1. **Locate the commitlint config.** Check these locations in order and read
   whichever is present:

   ```bash
   ls commitlint.config.{mjs,js,cjs,ts} 2>/dev/null || \
     ls .commitlintrc.{json,yaml,yml} 2>/dev/null || \
     grep -n '"commitlint"' package.json 2>/dev/null
   ```

2. **Read the located config file** to discover which preset governs commits
   (typically an `extends:` array) and whether the repo layers on any `rules:`
   overrides.

3. **Read `.husky/commit-msg`** (if present) to see which hooks run at
   commit-msg time — any hook other than `commitlint --edit` is an additional
   gate whose checks must also pass.

4. **Enumerate the active constraints** based on the preset in use. The active
   constraints are whatever the commitlint preset declares; the rules below are
   the defaults for `@commitlint/config-conventional`, the most common preset
   (currently in use in this repo). If the config `extends` a different preset,
   or layers on `rules:` overrides, surface those instead.

   **`@commitlint/config-conventional` defaults**:

   | Rule | Effective constraint |
   | --- | --- |
   | `header-max-length` | Header ≤ **100 chars** (the whole first line: `type(scope): subject`) |
   | `body-max-line-length` | Each body line ≤ **100 chars** (wrap manually) |
   | `type-empty` | Type is **required** |
   | `type-case` | Type must be **lower-case** |
   | `type-enum` | Type ∈ \{`build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`\} |
   | `scope-case` | Scope (if present) must be **lower-case** |
   | `subject-empty` | Subject is **required** |
   | `subject-case` | Subject must NOT be `sentence-case`, `start-case`, `pascal-case`, or `upper-case` — effectively start **lower-case** |
   | `subject-full-stop` | Subject must NOT end with `.` |
   | `body-leading-blank` | Body must be preceded by a blank line |
   | `footer-leading-blank` | Footer must be preceded by a blank line |

   **`footer-leading-blank` trap (bisected 2026-06-11):** a BODY line of
   the shape `token #ref` (e.g. `PR #170`) parses as a conventional-commits
   footer missing its leading blank and fires this rule. Write
   `pull request 170` or move the reference to the real footer. Em-dashes
   and bullet shapes are innocent.

## Where the rest is

Every commit reads one of the first two files, by checkout. Read the file for the point you are at, in full, before acting at that point.

| Read | When |
| --- | --- |
| [`references/worktree.md`](../../../.agent/skills/change-custody/commit/references/worktree.md) | Before staging, when the commit is made in a lane worktree: any checkout other than the shared primary. A plain pathspec commit with no queue intent and no window claim, so the moves Process names are not used there |
| [`references/primary-queue.md`](../../../.agent/skills/change-custody/commit/references/primary-queue.md) | Before staging, when the commit is made in the shared primary checkout: this is the four-move protocol Process names. Also when an attempt is abandoned there, and for a commit that persists collaboration state |
| [`references/merge.md`](../../../.agent/skills/change-custody/commit/references/merge.md) | Before recording a merge commit, in any checkout. On the shared primary it also uses moves 1 and 4 of `primary-queue.md` |
| [`references/index-lock.md`](../../../.agent/skills/change-custody/commit/references/index-lock.md) | When git reports an index lock, before any other act: never delete, poll or wait on the lock file. Also when a commit lands with content or parents you did not stage |
| [`references/chatgpt-work.md`](../../../.agent/skills/change-custody/commit/references/chatgpt-work.md) | When the host classifies as ChatGPT Work cloud, before any package-manager, queue, hook, identity or gate work. It replaces the first two files. Its hand check also needs the second trap in `footer-trap-amend.md` and step 5 in `change-kinds.md` |
| [`references/footer-trap-amend.md`](../../../.agent/skills/change-custody/commit/references/footer-trap-amend.md) | When a wrapped body line starts with one word and a colon, when `footer-leading-blank` refuses a message, and before any `git commit --amend`, an unpushed commit included |
| [`references/checks-and-hooks.md`](../../../.agent/skills/change-custody/commit/references/checks-and-hooks.md) | When any check or hook refuses, warns or looks void, in any checkout, before proposing a response: advisory or blocking, repair or escalate. Also when hooks do not run under a standing `HUSKY=0` ruling (the substitute set is blocking per commit), when the advisory orchestrator is run directly on a draft message, and when a commit command's exit code needs reading |
| [`references/launch-forms.md`](../../../.agent/skills/change-custody/commit/references/launch-forms.md) | When `git commit` output is cut off mid-hook, or `commit-queue -- commit` fails: no other route lands that commit. Also when the message goes on stdin (the HEREDOC form), and when a chain script opens a push window |
| [`references/change-kinds.md`](../../../.agent/skills/change-custody/commit/references/change-kinds.md) | When the change edits a canonical skill file (render the adapters before the commit), touches version-bearing files (step 5 of Before You Draft is here) or is a generalisation move (its trailer). Also why this skill is built as it is, and its related records |

## Process

Before opening the four-move protocol (`primary-queue.md`):

1. `git status` — see all changes; `git diff --staged && git diff` —
   understand what will be committed.
2. Do not run the quality gates before or beside the commit: the
   commit's own hook is the gate (owner, 2026-09-14, verbatim: "the
   commit triggers the gates, there is no point and a fair amount of
   cost running the gates separately as well, never, ever do that").
   Do NOT pre-prime the turbo cache by running `bash .husky/pre-commit`
   either, and never pre-run one of the hook's instruments (Prettier,
   markdownlint) on the staged files. When the hook refuses, fix what
   the refusal names and commit again. After an interrupted or refused
   ceremony, read `git log -1` before the next act: a commit that an
   interrupt appeared to stop had landed, and the re-run ceremony was
   refused by the queue for an empty bundle (2026-09-20). The commit tool read
   an empty staged set seconds after `git add` had filled it on three dates
   (2026-09-20, 2026-09-21, 2026-09-23; cause unread, a concurrent writer to
   the shared index the untested candidate; F-200): a refusal "staged files do
   not match" reports what the tool READ, which the queue's own record keeps
   (`staged_name_status`), so read that record before touching the index. A
   gate-bearing commit or push runs under an event-driven watch that reports
   progress on a cadence and the exit code at the end; its captured log can
   stay empty while the pre-push runs (`merge-bot push` under redirection,
   2026-09-23 and 2026-09-24; F-202), so progress is read from the process
   tree (CPU per child) and the outcome from the remote tip.
3. Stage selectively — never blindly `git add .`. Skip `.env`,
   credentials, `bulk-downloads/`. The `commit-queue` enqueue +
   guard chain in move 2 enforces explicit pathspecs by design.
4. Draft the message against the enumerated constraints above. The
   `commit-queue commit` workflow in move 3 invokes the advisory
   orchestrator (which runs the message check) as part of its
   composition; no separate manual format-check pass is required.
5. On harness platforms, run long `git commit` invocations via the
   platform's background-task mechanism (`run_in_background`), never a
   shell-level detach — `& disown` inside a foreground call severs the
   hook chain from all tracking so no completion notification ever
   arrives (F-131 class, re-observed 2026-07-07). Backgrounding
   properly is the rule; an until-loop wake on HEAD movement is only
   the recovery shape after a detach has already happened.
6. **One gated commit per invocation — read the gate result before the
   next commit's `add`.** Never chain two gated commits in one shell
   invocation: if the first fails its gate, its bundle stays staged and
   the chained second commit SWEEPS it (worked instance 2026-07-22: a
   commitlint subject-case failure left cycle 1 staged; the chained
   cycle-2 commit swept both bundles into one). Layered gates also mask
   serially (prettier, then whole-tree lint, then commit-msg each
   surface only after the previous is cured) — the pre-draft message
   check in step 4 collapses the commit-msg layer out of that ladder
   for ~1s of cost.

## Commit Message Template

```text
type(scope): short subject starting lowercase

Optional body paragraphs explaining WHY this change exists,
not what it does. Wrap at ≤100 chars (body-max-line-length).
Use imperative voice.

Co-Authored-By: <name> <email>
```

When the message goes through a file, write the file in its own command and
check it (`pnpm agent-tools:check-commit-message -F <file>`) before the
`git add`; never write it after a guarded command in the same `&&` chain,
because a refused `git add` aborts the chain and the later `git commit -F`
runs on a missing file (`stage-by-explicit-pathspec` §What to Do Instead,
2026-09-12). The commit-msg hook runs after the whole pre-commit gate, so a
refused subject or a body line that opens `word:` (read as a footer under strict
commitlint) costs a full gate run (five refusals across two seats, 2026-09-23 to
2026-09-25); check the message file before the gate, never after.

Check the header before the commit is launched: it is at most 100 characters
(`header-max-length`) and its subject starts lower-case (`subject-case`). Write the
message file, run the checker on it, and chain the launch after the checker with
`&&` (`pnpm agent-tools:check-commit-message -F <file> && …`), so the launch is
gated on the checker's exit code and never on the file existing: a file that
exists can still hold a message the hook refuses.

**A message says what the change does, all of it.** A commit that restores text and also
strengthens it says so; "verbatim" is written only when every restored line is unchanged.

## Safety Rules

**Do NOT modify git history or discard changes** without explicit owner
consent. Prohibited operations without prior discussion:

- `git stash` — can lose uncommitted work
- `git reset` — can discard commits or changes
- `git checkout -- <file>` — discards uncommitted changes
- `git clean` — deletes untracked files
- `git rebase` — rewrites history
- `--no-verify` — bypasses git hooks; **requires fresh per-commit owner
  authorisation** (no carry-forward, per the repo-wide invariant)
- `--force` / `-f` on push — overwrites remote history

If any of these would be helpful, **MUST discuss with the user first**.

Additional prohibitions:

- **Never** commit on `main` locally — `main` advances only via pull requests
  ([`never-commit-to-main`](../../../.agent/rules/never-commit-to-main.md); the shared
  `.husky` branch guard refuses it mechanically — the rule enumerates the
  hooks).
  Branch first; if commits are already stranded on local `main`, fetch,
  preserve them on a branch, and re-home `main` to `origin/main`.
- **Never** force-push to `main` / `master`.
- **Never** amend commits already pushed to remote. The precondition needs one
  extra clause, because the plain form does not hold under backgrounding: the
  question is not "has this been pushed?" but **"has this been pushed — as of
  now, with nothing in flight that could change the answer?"** Read the remote
  ref at the instant of the amend, not before the reasoning that leads to it,
  AND confirm no push, background task, or other seat's operation is running
  against that ref. Worked instance 2026-08-05: a seat read the remote ref, got
  a correct "not pushed" answer, and amended — while its own backgrounded
  commit-and-push task was still in flight and landed in between. The push was
  then correctly refused as non-fast-forward, so nothing was lost, and the
  reconciliation was cheap only because the amend had changed the message alone;
  an amend that also touched content would have left divergent content with no
  clean pointer move available. The general shape is the pattern
  `observation-that-does-not-bear-on-the-claim` § the race; the operative
  discipline is that an in-flight task's partial log is never a completed result.
- If a pre-commit or commit-msg hook fails, **fix the underlying issue** — no
  shortcuts, no hook bypassing.
