---
name: dependency-currency
classification: active
description: "Run a whole-estate dependency pass, one proof-gated commit per major, to audit zero. Use when asked to bring dependencies to latest, clear audit or Dependabot findings, or reopen a currency lane. Not for a single bump (update-dependencies)."
---

# Dependency Currency

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/reference/operating-procedure-skills.md`.

## Applicability

Run a full dependency-currency pass — survey with pnpm -r outdated and pnpm audit, triage every bump by measured risk tier, execute one type-affecting major at a time with baseline-capture proof, drive pnpm audit to zero via annotated override floors, and refresh SHA-pinned GitHub Actions against verified stable tags. Use when the owner asks to bring dependencies to latest, clear audit or Dependabot findings, or reopen a dependency-currency lane. Do NOT use for a single dependency bump riding other work, a lockfile-only refresh, or one urgent advisory patch — those take the ordinary commit path, borrowing this skill's tier proofs only as reference. Right — a whole-estate pass of one proof-gated commit per type-affecting cycle ending at audit zero. Wrong — sweeping every major in one commit, or regenerating snapshots to green without reading the diff.

Bring the dependency estate to latest with the repository's core capability
**provably unchanged** across every bump. Currency is the outcome; zero
behaviour regression is the constraint. The method was proven on the
2026-06-21 dependency-currency lane (graduated as PDR-097) and its
2026-08-26 reopening; this skill is the reusable form.

## Ground rules

- **State where the pass ends before the first cycle, and agree it with the
  owner.** Once the triage is done, say which tiers and sign-off classes this
  pass takes and what state ends it: for example, every in-range update
  taken, the audit at zero, and each major raised on the pass's ticket. Work
  found on the way that is not a dependency update, or that lies past that
  end, goes to a ticket or to a question for the owner. It is not started
  inside the pass.
- **One type-affecting or behaviour-affecting major per commit.** Dev-only,
  type-neutral tooling may sweep in one commit; anything on an emission, IR,
  build-output, or product-runtime path gets its own cycle with its own
  proof.
- **Classify by actual call sites, never by reputation.** Before assigning a
  dependency to the low-risk tier, grep its imports and ask: does this touch
  emission, generated output, a data pipeline, or a product runtime? (Worked
  instance: prettier looked like dev tooling but formats emitted code at
  runtime.)
- **Respect the supply-chain cooldown.** `minimumReleaseAge` governs; a
  version held back by the cooldown is recorded and picked up next pass,
  never forced.
- **Read the pinned-version doctrine before bumping pinned surfaces.** Some
  pins are deliberate holds with their own decision records; a currency pass
  honours them (see Holds below).
- **Upgrade before working around.** When a framework or tool reports that a
  dependency is stale (a deprecation notice, a peer-range warning, a version
  check in its own output), the first move is the upgrade cycle, not a local
  workaround: a workaround written over a known-stale version is debt the next
  pass unwinds, and it hides the signal that priced the upgrade (2026-08-12).
  When a hold or the cooldown governs, the stale signal is recorded against the
  hold and a workaround, if any, names it; the upgrade cycle is otherwise the
  first move.

## Workflow

### 1. Survey

```bash
pnpm install --frozen-lockfile   # fresh container: also activates hooks
pnpm -r outdated                 # honours minimumReleaseAge
pnpm audit                       # security findings incl. transitives
```

Also enumerate the workspace `overrides` block (existing security floors and
their removal conditions) and the CI workflow's `uses:` pins. Verify the
survey actually covered the workspace ROOT: confirm a root-only dependency
appears in the outdated table (pnpm major/config differences can exclude the
root from recursive commands — where it is missing, add
`--include-workspace-root` or run a second survey from the root manifest).

### 2. Holds — resolve before triage

- **Node and @types/node**: read the supported Node major from the root
  `package.json` `engines.node` field — never hardcode it:

  ```bash
  node -p "require('./package.json').engines.node"
  ```

  `@types/node` stays on that same major even when newer majors exist: the
  type surface must describe the shipped runtime, never one ahead of it
  (castr: ADR-049). In-range refreshes within the major are fine. Raising
  the Node major is a deliberate, decision-record-amending act that bumps
  `engines`, `@types/node`, any `.nvmrc`, and CI together — out of scope
  for a currency pass.

- **Embedded-compiler alignment**: for any dependency that vendors its own
  compiler or parser (ts-morph vendors TypeScript inside
  `@ts-morph/common`), check what the latest release vendors before bumping
  the workspace counterpart. A workspace TypeScript major ahead of the
  vendored emission engine reintroduces dual-compiler skew on the emission
  path — hold the workspace tool at the vendored engine's major and record
  the hold with its reopen condition (a vendor release that aligns). A hold
  is only real if every surface that could admit the newer major is capped
  with it: audit the workspace `overrides` block (an open-ended floor there
  replaces the manifests' capped ranges and admits the held major on the
  next lockfile re-resolution) and cap it to the held major in the same
  step, raising the cap only with the deliberate major bump.

### 3. Triage into tiers

| Tier                        | Examples                                              | Proof                                                                 |
| --------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------- |
| Type-neutral dev tooling    | eslint core, typescript-eslint, vitest, turbo, knip   | one in-range sweep commit; lint + knip + type-check + tests firsthand |
| Typed / preset lint plugins | sonarjs, boundaries                                   | own micro-cycle; the empirical lint diff is the proof                 |
| Emission / output formatter | prettier (runtime formatter), codegen engines         | baseline-capture, then committed-fixture oracle byte-identical        |
| Data-pipeline vendors       | parser/bundler trios feeding the IR or data model     | pipeline + fixture + drift-test surfaces green; coupled deps together |
| Product runtime             | SDK/server deps, CLI parsing, TUI stacks              | that surface's own test suite, not another workspace's oracle         |
| Held pins                   | Node-major-coupled types, vendored-compiler alignment | documented hold with reopen condition                                 |

The tier sets the **proof**. A second classification, made in the same step,
sets the **sign-off**: the four classes of
[`production-change-sign-off`](../../rules/production-change-sign-off.md), by
what the bump does to the user-facing apps. The two are independent. A
type-neutral lint tool is class A and merges by the ordinary path. A
product-runtime patch is class B and names its proof in the pull request. A
dependency on an authentication, privacy or request-path boundary is class C
whatever its size: a specialist reviews it first, and then it waits for the
owner's go-ahead on its own pull request.
A major on a production path is class D: raise it on the pass's one ticket
with the evidence and do not start it. Split a sweep so that no class A bump
waits behind a class C one.

The triage ends with the end of the pass stated and agreed with the owner
(see Ground rules), before the first cycle starts.

### 4. Execute cycles

For each cycle: **capture the baseline → bump → prove against it → one
commit** with the proof stated in the body. The capture step comes BEFORE
`package.json` is touched or the install runs — a comparison whose baseline
is recorded after the mutation proves nothing (PDR-097's capture-before-
mutate ordering). What the baseline is depends on the surface: for
emission/output cycles with committed fixtures, the fixtures already ARE
the pre-bump baseline (the suites failing loud on drift is the
byte-identical proof — never regenerate-and-accept a fixture without
reading the diff); for surfaces with NO committed fixture (CLI `--help`
and parse output, generated artefacts outside the fixture tree), run the
pre-bump command and save its output to scratch first, then diff the
post-bump run against that capture firsthand.

Read the lockfile diff line by line, with the expected lines filtered out and
what is left counted. A comparison of the set of versions before and after
misses a consumer that moves between two versions both already present. When
a combined in-range update moves a transitive major or leaves two copies of
one package, split it: each package's diff is then the package and what is
keyed on it. For a build-tool bump the proof is the task input sets from
`turbo run <task> --dry=json` before and after, since a patch release can
change what every task hashes while the build stays green.

A change to what a production SDK collects or sends is classified under
[`production-change-sign-off`](../../rules/production-change-sign-off.md)
before its pull request is marked ready, however small the version step. A
privacy or redaction claim about such a change is tested on the emitted
payload with a real value in it; resolved options do not show what is sent.
Review of a bump also asks of the code around the diff: where does a trust
decision rest on the vendor's behaviour, and would a test catch a silent
change in it?

A new lint rule enabled by a plugin bump is adopted by fixing the sites
(precedent: adopt-now) **unless it contradicts a standing decision record**
— then resolve the conflict with the gate kept active, in this order:
(1) **compatible scoping** — confine the new rule's off to exactly the
surface the decision record's own enforcement governs (same files/ignores
globs as the enforcing block), so the rule stays live everywhere the
doctrine does not reach, with the decision record cited in the config
comment and the measured conflict stated; (2) where no scoping separates
them (the conflict is total across the rule's whole surface), **route a
doctrine-amendment decision to the owner** with the evidence — never
decide the amendment inside the lane, and never land a blanket off.
Never silence a rule merely to get green, and never author
`eslint-disable` lines in product code.

When a bump forces a config migration (renamed options), migrate to the new
vocabulary until the run is warning-free, then **prove the gate still
fires**: plant a violation the gate must catch, watch it go red, restore
byte-exact. If the probe reveals the gate was ALREADY dead before the bump,
the pass may not close on a quiet note — a dead gate behind a green
aggregate is the exact hole the never-disable-checks doctrine names. Either
fix the blindness in-lane when the cure is mechanical and introduces no new
decisions (wire it, re-probe red, keep it blocking), or escalate it as a
dedicated, owner-visible remediation item (a decision-register entry or
plan slice that OWNS restoring the signal, with the measured evidence, the
one-line cure, and the decision that gates it) plus the same record at the
gate's own config. Routing means that escalation shape — never just a
mention in the lane's notes.

### 5. Audit to zero

Bump direct dependencies first (their transitive refresh clears findings for
free), then floor the remaining transitives in the workspace `overrides`
block. Every floor carries an annotation naming the advisory family, the
path it arrives through, and its **removal condition** (the direct
dependency's own range clearing the floor). Keep a forced transitive on its
consumer's supported major (`^3.x` rather than `>=3.x`) when the latest
major would jump past what consumers declare. Re-run the consumers of every
forced transitive firsthand. Finish at `pnpm audit` reporting zero.

### 6. GitHub Actions pins

For every SHA-pinned `uses:` in workflows and composite actions:

```bash
git ls-remote --tags https://github.com/<owner>/<action>
```

Read the tag→SHA mapping firsthand: annotated tags dereference via the
`^{}` rows (pin the **commit** SHA, not the tag object); stable
semver-tagged releases only, no pre-releases. Verify the existing pin's SHA
actually matches its comment's claimed tag before touching it, update pin
and comment together, and read a major bump's release notes before taking
it.

### 7. Close the lane

- Update the controlling plan's progress section with per-cycle SHAs and
  proofs.
- Route findings surfaced but out of scope (a blind gate, a stale include,
  an architecture question) to the napkin and the plan — never widen the
  lane.
- Run the full aggregate gate (`pnpm check`), push, and
  land via PR. Work is not safe until pushed and on a PR.

## Failure handling

A bump that regresses its proof and cannot be fixed forward is abandoned,
never patched around to keep the version — and the recovery shape depends
on where the cycle died. An **in-flight cycle** (proof failed before its
commit landed) exists only as working-tree edits, so there is nothing for
`git revert` to target: restore the manifests to their pre-bump ranges by
explicit forward edits and re-run the install so the lockfile follows.
Never reach for history-editing or worktree-discarding git commands to do
this. An **already-committed bump** later found regressive is undone with
`git revert <commit>` — a new forward commit, roll-forward-compatible. A
cooldown-refused version is recorded, not forced. A finding that needs an
architecture or owner decision is routed with its evidence, not decided
inside the lane.

Two bumps that are one change are judged in their combined target state before
either half is diagnosed: two pull requests that together made one CodeQL
configuration change were each read alone, closed, and replaced by one
(2026-08-11).
