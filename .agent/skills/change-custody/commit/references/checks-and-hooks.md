# Commit: which check is firing, and with what authority

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this when any check or hook refuses, warns or looks void, before proposing a response; when hooks do not run under a standing `HUSKY=0` ruling; or when the advisory orchestrator is run directly on a draft message.

**The `commit-msg` hook is the real gate — do not test the checker.** The
`.husky/commit-msg` hook runs commitlint on every commit unconditionally; the
pre-draft `check-commit-message` script is an optional convenience to catch a
format slip ~30s earlier, not a gate. **Exception — sessions committing
under a standing owner hook-policy ruling:** for a Claude cloud session
committing under the `HUSKY=0` fallback recorded in
`no-verify-requires-fresh-authorisation` the hooks do not run, so the ruling's operational surface (this repo: the
cloud-environment doc's "blocking in-session substitute set") is the gate —
every check it enumerates is BLOCKING per commit, with exit codes read
in-band (never through a pipe). That enumeration is the single source of
truth for what substitutes for the hooks; do not work from a remembered
subset of it. For a detected ChatGPT Work cloud session none of that
substitute set can run: the Fast Path (`chatgpt-work.md`) is the whole gate, and the
enumeration in this section is applied by hand. **Never run a per-commit negative
control** (a deliberately-bad message to "prove the checker is live") — that
tests the tool, not your message, and has no bridge to landing a conforming
commit. If you run the checker, trust its exit code; if a given invocation
looks void (no echo, usage text), do not escalate to a forensic probe — just
commit and let the hook gate the message. (An argless false-green run was
observed once on 2026-06-11 and is environment-dependent; a one-off
self-check is reasonable only if you genuinely suspect the checker is broken
on this machine — it is never a standing per-commit step.)

If a whole-repo hook fails on a minor issue such as formatting, markdown style,
lint autofix, or generated shared-state read-model drift, fix the issue
immediately and retry the commit protocol. This includes minor breakage in
peer-owned files: log the repair, but do not leave the repo uncommittable. If
the hook failure is larger than a mechanical repair, abandon the queue entry,
close the commit-window claim, and make the failing gate the highest-priority
next item with a named plan or owner-visible escalation. Do not narrow hook
scope, use `--no-verify` without fresh owner authorisation, or introduce
compatibility layers to make the gate pass.

## Tooling

These scripts make this skill actionable end-to-end:

- **`pnpm agent-tools:check-commit-skill-advisories`** — `[ADVISORY ONLY — NOT A
  COMMIT GATE]`. Orchestrates the commit skill's pre-`git commit` advisory
  discipline-check sequence: practice fitness (`practice:fitness:strict-hard`),
  practice vocabulary (`practice:vocabulary`), then the commit-message check
  (`pnpm agent-tools:check-commit-message`). Exits with the first non-zero exit
  code. **Run it by hand only when iterating on a draft message** (move 3 of
  the queue workflow runs it for you) — the exit is **advisory, not
  blocking**. The blocking commit-time enforcement is `.husky/pre-commit`,
  a separate enforcement surface (see "Quality Gates Are Always Blocking; the
  Orchestrator Is Advisory" below). Run via
  `pnpm agent-tools:check-commit-skill-advisories` and forward the
  same arguments you would pass to the message check (`-F file`,
  `-F -`, `-m "subject"`, etc.). Doctrinal anchors: PDR-038 §2026-05-04
  amendment (un-enforced doctrine at maturity is liability), PDR-044
  (memetic immune system, innate-immunity layer), PDR-053
  (orchestrator-vs-gate structural cure), ADR-144 (vocabulary consistency),
  ADR-176 (advisory orchestrator naming).
- **`pnpm agent-tools:check-commit-message`** — validates a commit message against
  this repo's commitlint config in isolation from the rest of the pre-commit /
  commit-msg hook chain. Mirrors `git commit` message intake (`-m` repeats,
  `-F`, `-F -`, stdin). Exit 0 conforms, 1 violates (a commitlint WARNING is a
  violation: strict mode, as in the hook), 2 invalid usage, an empty message or
  no verdict. Catches `header-max-length`, `body-max-line-length`, and case
  violations in ~1s before the ~34s pre-commit cycle. The orchestrator above
  runs this check in its own process as the third (message) gate, so the
  message never travels on another command line; call it directly only when
  iterating on a draft message in isolation from the tree-state gates.
- **`pnpm agent-tools:commit-queue --`** — runs the `agent-tools` TypeScript
  commit-queue CLI for advisory commit-queue intents in the machine-local
  per-intent store under `.agent/state/collaboration/commit-queue/`
  (owner-ruled 2026-08-17: queue state is local ephemera with a 1-hour
  TTL, never in version control; the store's schema is pinned by the
  named constant in `agent-tools`, not by prose here; PDR-050
  §Latest-schema-version-only). Use it to enqueue the intended file bundle
  before staging, record the staged-bundle fingerprint after staging, verify
  the staged set immediately before `git commit`, and clear the queue entry
  after success. It is repo-owned and cross-vendor; no platform-native queue
  feature is required.

Commit-attempt logging is currently paused. Do not call or recreate a root
`scripts/log-commit-attempt.sh` helper; root scripts have been retired. If the
owner re-enables commit-attempt logging, route the implementation through a
workspace-owned tool surface and document the new command here.

## Advisory Orchestrator In Isolation

The `commit-queue commit` workflow invokes the advisory orchestrator
internally during move 3. Run the orchestrator directly only when
iterating on a draft message *before* the bundle is staged — for
example, to confirm a header obeys `header-max-length` without
attempting a real commit:

```bash
pnpm agent-tools:check-commit-skill-advisories -F - <<'EOF'
type(scope): short subject starting lowercase

Body paragraph explaining motivation and context. Wrap at ~100 chars
to satisfy body-max-line-length.

Co-Authored-By: <name> <email>
EOF
```

If the orchestrator reports a violation, classify the signal before
deciding what to do. Commit-message violations must be fixed before
`git commit`. Fitness and vocabulary findings require substance-led
disposition: fix violations introduced by the current change, and
record or route pre-existing shared-state signals through the
appropriate consolidation or owner-visible path. Do not treat the
advisory orchestrator as a hook verdict — the live `.husky/pre-commit`
and `.husky/commit-msg` hooks remain the blocking gate tier.

The fitness and vocabulary gates inspect the working tree, not the
staged set; pre-existing fitness or vocabulary violations are
catalogued at the appropriate consolidation pass per the
`doctrine-enforcement-quick-wins` plan (WS5) and not blocked
retroactively. New violations introduced by the current change are
blocked at this gate.

## Quality Gates Are Always Blocking; the Orchestrator Is Advisory

Two distinct enforcer roles operate around `git commit`. They share rule
configurations and are easily conflated under failure pressure. They are not
the same authority and must not be treated as such. Owner-stated 2026-05-05:
*"all quality gates are blocking always, the orchestrator is not a quality
gate, it surfaces very important but advisory signals, there is no conflict
here"*.

**Quality gates — blocking, always.** The `.husky/pre-commit` hook chain
(format / markdownlint / knip / depcruise / type-check / lint / test) and the
`.husky/commit-msg` hook (`prevent-accidental-major-version` + commitlint)
are the **blocking enforcer tier**. They run automatically when `git commit`
is invoked, they refuse the commit on failure, and their authority is
absolute. Bypassing them requires explicit per-commit owner authorisation
(`--no-verify`), which is owner-initiated only — never agent-proposed.

**The commit-skill orchestrator — advisory, always.** The
`pnpm agent-tools:check-commit-skill-advisories` command (and its sub-checks
`practice:fitness:strict-hard`, `practice:vocabulary`,
`pnpm agent-tools:check-commit-message`) is the **advisory pre-screen tier**.
Agents invoke it voluntarily before `git commit` to surface important
signals (whole-tree fitness shape, vocabulary drift, message-format issues)
early enough to act on. A non-zero orchestrator exit is **not** a commit
verdict; it is a discipline-checker output to read, record, and act on per
the substance-led path (e.g. PDR-046 §Move 3 graduation upward when the
signal flags a layer at rest, or fitness diagnostics on layers being
processed during a multi-layer pass).

If the failing advisory sub-check is only cataloguing pre-existing signal, the
bundle introduces zero new violations, and the bundle actively drains the
signal, the commit may proceed after the catalogue is recorded in the commit
body. That is not a gate bypass: dismissal or new violations remain blocking
under the quality-gates doctrine above.

**The conflation failure mode.** Five observed instances across four
distinct agents on 2026-05-05 (Ethereal Transiting Comet, Dawnlit Transiting
Galaxy, Opalescent Threading Nebula, Twilit Beaming Aurora, Fronded Climbing
Pollen): agents under failure pressure round the advisory orchestrator's
identity into the blocking hook chain's identity (the `gates` token in the
former filename `check-commit-skill-gates.ts` pulled the rounded-off whole
back into place under context pressure) and reach for `--no-verify` as the
escape valve, despite the actual blocking surface (the hook chain) running
a different rule set than the failing pre-screen. Two of the five instances
reached `--no-verify` proposal before owner correction; the third
(Opalescent Threading Nebula's rotation commit) constructed a false
doctrinal collision between SKILL §Pre-Commit Validation and PDR-046 §Move
2 to justify proceeding past the orchestrator's HARD signal — same
underlying rounding-off, different framing. In every instance plain `git
commit` succeeded because `.husky/pre-commit` does not run
`practice:fitness:strict-hard`. The 2026-05-10 structural cure
(advisory command naming, advisory banner at every invocation, this
skill-doctrine update) closes the rounding-off gap by
encoding the advisory polarity at three surfaces. See PDR-053 + ADR-176.

**Diagnostic discipline.** When *any* enforcer fires, before proposing any
response, name *which* enforcer is firing on *which* surface and *with
what authority*. The questions to ask:

- Is this an advisory pre-screen output (orchestrator script invoked by
  me before `git commit`) or a blocking-gate refusal (hook chain refusing
  the commit)?
- If advisory: what substance-led action does this signal point to?
  Graduation upward? Substance preservation per PDR-046? Capture for next
  pass?
- If blocking: what is the underlying tree-state issue, and how is it
  fixed at root?

The orchestrator's signals are *important*. They surface the consolidation
work that needs doing. They are not gates. The deeper disposition driving
the conflation is captured at
`.agent/memory/active/patterns/eager-rounding-off-on-partial-structures.md`.

## Commit-Attempt Logging

Commit-attempt logging is currently paused. The helper script is still
present in `scripts/` for quick reactivation, but the standard commit
workflow should not append to
`commit-attempts.log`
unless the owner explicitly asks for that diagnostic trace again.
