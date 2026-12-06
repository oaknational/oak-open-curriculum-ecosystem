# Commit: the queue and window protocol on the shared primary

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this before staging, when the commit is made in the shared primary checkout.

## Commit Queue And Window Protocol

Staging and committing touch the shared git index and `HEAD`, even when file
edits do not overlap. The protocol below is **awareness, ordering, and
auditability** — not a mechanical lock. Default discipline is still one
commit owner at a time; the queue and claim make that ownership observable
to peers.

### Intent-Scoped End-to-End (2026-05-22 cure)

As of the commit-queue-intent-scope-discipline arc, every dep boundary that
touches scoped git state inside the workflow is compile-time-typed for a
non-empty pathspec, narrowed once at `runCommitWorkflow` entry from
`CommitIntent.files`. The inner `git commit` invocation appends
`-- <intent.files>` to its spawn argv; the two `verify-staged` reads pass
the same pathspec into `git diff --cached`. The structural consequence:

- **Disjoint multi-writer commits land via the queue ceremony.** When two
  agents' `intent.files` lists are disjoint, the queue's inner commit and
  staged-bundle reads only see their own intent's files; peer-staged
  content outside the intent's scope is invisible by construction. Path-B
  explicit-pathspec bypass is no longer the default workaround for the
  ff2-style multi-writer case.
- **`verifyStagedBundle` "extra files" semantics narrow.** The error
  signals files staged inside `intent.files` that the recorded bundle did
  not contain — a genuine intent integrity violation. Under the scoped
  read, the error cannot fire because of peer-staged drift outside the
  intent's scope; that case is no longer surfaced.
- **Empty `intent.files` short-circuits.** `runCommitWorkflow` refuses
  empty intents before any dep call, returning `{ok: false, stage:
  'git-commit'}` with a reason naming the empty list. The dep boundary is
  structurally incapable of being reached with an empty pathspec.

Path-B remains a documented fallback for emergency cases (queue
corruption, manual recovery) but is no longer the cure for the
multi-writer concurrency failure mode the queue ceremony exists to
support.

### Five invariants the protocol protects

| # | Invariant | Protected by |
|---|---|---|
| 1 | Authorial-bundle integrity | `enqueue` declares the intent; `record-staged` fingerprints the staged payload; `commit` re-verifies files / fingerprint / subject before AND after the advisory orchestrator runs |
| 2 | git:index/head coordination | The `git:index/head` active claim — read by peers, opened by you, closed by you |
| 3 | Commitlint conformance pre-`git commit` | Advisory orchestrator pre-screen (`check-commit-skill-advisories`) + the blocking `.husky/commit-msg` hook |
| 4 | Audit traceability | `claim_id` ↔ `intent_id` ↔ commit SHA ↔ `closure.summary` |
| 5 | Rollback discipline on abandon | Failed-attempt intents transition to `abandoned` with stage-named notes; claim closes with failure reason |

### Four operational moves

A clean commit is **four moves**, each backed by one CLI command. The
five invariants above are preserved by composition; the individual
primitives that compose into moves 2 and 3 (`enqueue`, `phase`, `guard`,
`record-staged`, `verify-staged`, `complete`) remain available as
direct CLI commands for inspection and recovery.

1. **Open the git:index/head active claim** via
   [`collaboration-state claims open`](../../../../../agent-tools/src/collaboration-state):

   ```bash
   pnpm agent-tools:collaboration-state -- claims open \
     --active .agent/state/collaboration/active-claims.json \
     --thread "<thread-slug>" \
     --area-kind git --area-pattern index/head \
     --intent "Stage and commit <summary>." \
     --ttl-seconds 900 \
     --platform <platform> --model <model> --now "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
   ```

   Before opening: list the advisory commit queue
   (`pnpm agent-tools:commit-queue -- list`) for fresh intents, and read
   `.agent/state/collaboration/active-claims.json`
   for any peer `git:index/head` claim.
   Inspect `git diff --staged --no-renames --name-only` and treat every
   reported path as a changed endpoint; if that endpoint set is non-empty
   and not wholly within your intended scope, pause and coordinate or ask
   the owner before opening the window. Active
   claims on `.agent/` paths are visibility signals, not commit
   blockers — `.agent` is shared Practice and coordination state, and
   it may be swept into commits when the bundle needs current
   handoff, plan, claim, queue, thread, or generated communication
   state to become durable.

2. **Stage the bundle.** Enqueue the intended file list, run the
   pre-stage guard, `git add` the exact pathspecs, and record the
   staged-bundle fingerprint. The file list is a contract, not a hint:
   if a hook failure, formatter, generated artefact, or claim /
   lifecycle write introduces an extra path, abandon the old intent
   and enqueue a widened one before staging or verifying the new set.
   A move or rename has two changed tree endpoints: include both the
   deleted source and the added destination in the enqueue, guard, and
   `git add` pathspecs. Git's inferred rename display is a compact diff
   presentation, not a commit pathspec and not the queue's file identity.
   When reconciling an already-staged or recovery bundle, derive the endpoint
   set with `git diff --cached --no-renames --name-only`; never populate
   `--file` from default rename-folded output. Normal work still enqueues
   before staging.
   When the bundle creates or renames a module, run a formatting proof
   before the final record-staged step (`pnpm agent-tools:repo-check --
   prettier-staged` or a targeted Prettier command). If formatting mutates a
   file, re-read the diff, re-stage the exact pathspecs, and record a fresh
   fingerprint.

   ```bash
   # Open the commit-window claim FIRST with the pattern spelled bare:
   #   claims open --area-kind git --area-pattern "index/head" ...
   # The composed label "git:index/head" is kind + pattern; guard's
   # matcher wants the bare pattern and rejects the composed spelling
   # (frictions F-116).
   #
   # Resolve the session's UUID v5 id once (PDR-076a). Suppress stderr
   # rather than tail-skipping lines: the pnpm banner goes to stderr on
   # some harnesses, so `tail -n +2` can eat the JSON's first line.
   AGENT_ID=$(pnpm --silent agent-tools:collaboration-state -- identity preflight \
     --platform "<platform>" --model "<model>" \
     2>/dev/null | jq -r '.agent_id.id')

   # Note: enqueue prints a bare intent UUID (not JSON) — capture it
   # directly, do not pipe it to jq, and keep stderr VISIBLE: a
   # `2>/dev/null | tail -1` swallowed an exit-2 refusal and fed a pnpm
   # lifecycle line to the commit step as the intent id (2026-09-03).
   # A guard refusal leaves the intent fresh, and the next enqueue's
   # guard then refuses on "multiple fresh matching commit-queue
   # intents": every failure branch after enqueue moves the intent to
   # `phase --phase abandoned` before the window claim closes (F-172).
   pnpm agent-tools:commit-queue -- enqueue \
     --claim-id "<claim-id>" \
     --agent-name "<name>" --platform "<platform>" --model "<model>" \
     --session-id-prefix "<prefix>" --id "$AGENT_ID" \
     --commit-subject "<draft subject>" \
     --file path/one --file path/two
   pnpm agent-tools:commit-queue -- phase --intent-id "<intent-id>" --phase staging
   pnpm agent-tools:commit-queue -- guard \
     --agent-name "<name>" --platform "<platform>" --model "<model>" \
     --session-id-prefix "<prefix>" --id "$AGENT_ID" \
     --file path/one --file path/two
   git add -- path/one path/two
   pnpm agent-tools:commit-queue -- record-staged --intent-id "<intent-id>"
   ```

   `--id` is required on `enqueue` and `guard` as of PDR-076a; the value
   is the deterministic UUID v5 derived from the session seed. Resolve it
   once via `identity preflight` and reuse it across the queue ceremony.

   If `.agent/state/collaboration/active-claims.json` is in the staged
   bundle, do not re-stage it after `record-staged`. The command
   writes the fingerprint into the working tree so `verify-staged` can
   compare that fingerprint with the already-staged payload —
   re-staging the registry changes the payload being verified and
   creates a fingerprint-recursion loop.

3. **Land the commit** via the workflow primitive. Write the drafted
   message to an **intent-scoped scratch file** — never the shared
   `.git/COMMIT_EDITMSG`, which is single-writer state: under
   concurrent commits a peer's message overwrites yours and a
   wrong-attribution commit lands (the proven multi-agent failure the
   intent-scoped path cures). Then invoke a single command that
   composes verify-staged → advisory orchestrator → phase
   `pre_commit` → verify-staged-again → `git commit` → `complete`
   intent:

   ```bash
   MSGFILE="$(mktemp -t "commit-msg-<intent-id>")"
   # Under a standing hook-policy ruling (hooks skipped), use instead:
   #   MSGFILE="$(git rev-parse --absolute-git-dir)/COMMIT_MSG_<intent-id>"
   # — the major-version guard in the blocking substitute set only accepts
   # files under the real git directory, and the SAME file must feed both
   # substitute checks and this commit command.
   # write the drafted message to "$MSGFILE", then:
   pnpm agent-tools:commit-queue -- commit \
     --intent-id "<intent-id>" \
     --message-file "$MSGFILE"
   ```

   The queue's `commit` command passes no `--author`, so a commit made through
   it is bot-authored, against the author-and-committer split the
   bot-identity rule requires (F-199, 2026-09-25: one such commit by the
   documented ceremony). Until the command carries the flag, on the shared
   primary run the same bookends by hand: `verify-staged --intent-id <id>
   --commit-subject "<subject>"`, then
   `git commit --author="<owner name> <owner noreply email>" -F "$MSGFILE" -- <paths>`,
   then `complete --intent-id <id>`; the hooks stay the gate.

   The two verify-staged checks book-end the advisory orchestrator so
   tree-widening during the advisory pass is caught before history is
   written. Any failure between intent-load and successful `git
   commit` transitions the intent to `abandoned` with stage-named
   notes; on success the workflow prints the new SHA.

   **Advisory polarity preserved**: the orchestrator's stdout/stderr
   stream through to the caller, but its non-zero exit code does NOT
   abort the commit attempt or alter the workflow path. Blocking
   authority remains `.husky/pre-commit` + `.husky/commit-msg`. See
   PDR-053 and ADR-176; the §"Quality Gates Are Always Blocking; the
   Orchestrator Is Advisory" section of `checks-and-hooks.md` states the doctrine in
   full.

   Since the F-138 two-root split, the workflow's git operations AND
   the advisory orchestrator run against the INVOKING worktree (the
   registry stays at the coordination home). From a linked worktree
   that has not run `pnpm install`, the advisory pass therefore fails
   non-blockingly (no runnable scripts) rather than producing a real
   advisory verdict — install dependencies in the worktree when the
   advisory signal is wanted.

   The verify-staged checks protect the authorial bundle — they do
   not replace the repository's whole-tree quality gates. Full-tree
   gating is intentional and correct (owner-settled 2026-05-22): the
   worst bugs are emergent outside the changed files, so never propose
   staged-only gating or `lint-staged`-style scope-narrowing as a cure
   for multi-writer coordination pain — that pain is cured at the
   queue/ordering/comms layer (sequential commit windows, the commit
   queue), never by narrowing what the gate sees.

4. **Close the commit-window claim** after every exit once opened:
   success, staging failure, message-validation failure, hook
   failure, or deliberate abort. The closure summary records the SHA,
   failure reason, or abort reason and names the next action.

   ```bash
   pnpm agent-tools:collaboration-state -- claims close \
     --active .agent/state/collaboration/active-claims.json \
     --closed .agent/state/collaboration/closed-claims.archive.json \
     --claim-id "<claim-id>" \
     --summary "commit <SHA>: <subject>" \
     --platform <platform> --model <model> \
     --now "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
   ```

### Collaboration-state commit residue exception

The normal order above writes a clean audit trail for ordinary source commits,
but it is a poor fit when the intended bundle itself includes
`.agent/state/collaboration/active-claims.json`,
`.agent/state/collaboration/closed-claims.archive.json`, or the rendered
shared comms log. In that case, completing the queue and closing the
`git:index/head` claim after `git commit` necessarily creates a follow-up
working-tree diff: the commit made the old lifecycle state durable, then the
post-commit cleanup changed the lifecycle state again.

For commits whose purpose is to persist collaboration state, prefer a
**self-contained lifecycle commit**:

1. Open the short-lived `git:index/head` claim and enqueue the bundle as usual.
2. Run the message, staging, and validation checks while the claim is live.
3. Once the bundle is ready and no further staging-owner decision remains,
   close the commit-window claim and mark the queue entry complete or
   abandoned with a summary such as `closed in same collaboration-state commit`.
4. Re-stage only the intended pathspecs, including the updated
   `active-claims.json`, `closed-claims.archive.json`, comms event(s), and
   `shared-comms-log.md`.
5. Re-check the changed-endpoint set from
   `git diff --staged --no-renames --name-only` against the intended bundle.
6. Commit immediately with explicit pathspec discipline.

This exception is only for commits that intentionally persist collaboration
state. It trades the last few seconds of a live `git:index/head` claim for a
single durable commit that includes its own lifecycle closure. Do not use it
to dodge coordination on ordinary source commits, and do not use it while a
fresh peer commit-window claim or staged foreign bundle exists.

If the queue attempt is abandoned, move the entry to `abandoned` rather than
leaving a fresh active phase:

```bash
pnpm agent-tools:commit-queue -- phase \
  --intent-id "<intent-id>" \
  --phase abandoned \
  --notes "<why the commit attempt stopped>"
```
