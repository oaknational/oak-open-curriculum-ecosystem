# ADR-161: Network-Free PR-Check CI Boundary

**Status**: Accepted (2026-04-17). Amended 2026-05-10 to clarify that live
schema drift checks and dependency audits that reach the network are covered by
the same PR-check boundary. Amended 2026-06-26 to state the boundary's scope
precisely — it concerns **third-party-vendor** networks — so a call to GitHub's
own dependency-graph API via the run's own `GITHUB_TOKEN`, on the same instance
the workflow already depends on, is permitted (see §Third-party-vendor scope:
GitHub's own APIs). Amended 2026-09-19 for the testing taxonomy's IO invariant
(owner, 2026-09-14: tests never use or create IO): wherever this ADR says "E2E
tests" or "smoke tests", read E2E and smoke **checks**, which are validation
surfaces outside the test suites
([`testing-strategy.md`](../../../.agent/directives/testing-strategy.md)
§Out-of-process checks); the sentence "E2E tests CAN trigger STDIO IO" it quotes
from that directive no longer stands there. Three sentences below read
differently under it: an E2E check drives a separately running system over its
protocol channel (stdio, or HTTP on the local host), so "in-process" no longer
describes it, and "never network" means never a third-party network; consequence
2's "test that would need to reach the network" is a check, never a test; and
the "smoke tests" this ADR keeps off the PR-check path are the network-reaching
ones, while the artefact-viability smoke checks of the directive's §Smoke Checks
reach no third-party network (process and filesystem IO and a server's local
protocol or health channel are theirs to use) and run from CI-gated tasks. The
§Decision sentence, its table and consequences 2 and 3 are re-worded below to
match. The PR-check pipeline runs unit and
integration tests (no IO) and the validation checks it is configured to run; its
network-free boundary is unchanged. Amended 2026-09-28, in lockstep with
ADR-121, to record that provisioning the tools the checks run is outside the
boundary when the tool is pinned by content (see §Provisioning is not a check).
Amended 2026-12-11 for the owner's ruling on smoke checks: a smoke check is a test of broad user behaviour, proving the shipped form's behaviour as broad user-interface interactions, run as a CI-run script under plain `node`, never by the test runner ([`testing-strategy.md`](../../../.agent/directives/testing-strategy.md) §Smoke Checks); where this ADR calls smoke checks validation surfaces outside the test suites, read that they sit outside the in-process test suites.
**Date**: 2026-04-17
**Related**: [ADR-078](078-dependency-injection-for-testability.md) — the DI
discipline that makes in-process tests deterministic;
[ADR-143](143-coherent-structured-fan-out-for-observability.md) —
coherent structured fan-out for observability, including the redaction
barrier that vendor-network CLIs would bypass if invoked in PR checks;
[ADR-159](159-per-workspace-vendor-cli-ownership.md) — per-workspace
vendor CLI ownership and repo-tracked configuration;
[ADR-121](121-quality-gate-surfaces.md) — quality-gate surfaces, amended in
lockstep with the 2026-06-26 third-party-vendor scope refinement;
[ADR-174](174-dependency-vulnerability-scanning-quality-gate.md) — the
dependency-vulnerability policy whose Implementation Notes anticipated this
amendment;
[ADR-204](204-merge-gate-strategy-require-up-to-date-not-merge-queue.md) — the
merge-gate strategy whose third-party-vendor reasoning this amendment preserves;
[`.agent/directives/testing-strategy.md`](../../../.agent/directives/testing-strategy.md) — the testing taxonomy this
ADR operationalises at the pipeline level.

## Context

Oak runs several distinct pipelines that each have different side-effect
tolerances. The current testing taxonomy names the tests (unit,
integration, E2E, smoke) but does not explicitly name which **pipelines**
may produce which side effects. As a result, when a new capability is
added (for example, `sentry-cli releases set-commits` for the Sentry
maximisation work, or an analogous `clerk` CLI invocation for the
planned Clerk CLI adoption), the natural question "where does this
run?" is answered ad-hoc each time.

Concretely, the outgoing `sentry-observability-maximisation-mcp.plan.md`
proposed adding `sentry-cli releases set-commits` and
`sentry-cli releases deploys new` into the scope. The first draft
implicitly assumed these might run as part of CI. The owner corrected:
GitHub Actions PR checks must not make real network calls. That
correction is correct and generalises beyond Sentry, but the
generalisation has no recorded home.

Without an ADR, the rule can drift:

- A new vendor CLI adoption can introduce a PR-check network call under
  the rationale "it's just a one-off API call, it's fine."
- A test may be placed at the wrong level (E2E vs smoke) for the IO it
  actually does.
- CI reliability can degrade silently — a vendor outage breaks PR
  gating for reasons unrelated to code quality.

Vendor CLIs on the current and near-term horizon:

- `sentry-cli` (source-map upload, release linkage, deploy
  registration, event send).
- `clerk` CLI (per `future/clerk-cli-adoption.plan.md`).
- Future Elasticsearch management CLIs (per `search-observability.plan.md`).

Each one will re-raise the same question unless the rule is captured.

## Decision

**PR-check CI is network-free. Deploy-pipeline CI is network-capable.
Smoke checks that reach a third-party network are on-demand. E2E checks
drive a separately running system over its own protocol channel, never a
third-party network.**

In pipeline terms:

| Pipeline                                              | What runs                                                                                                      | Network calls permitted?                                                                                                 |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| GitHub Actions PR / push checks                       | `pnpm check` → unit + integration tests + type-check + lint + format + knip + depcruise + build + fitness gate | **No.** Unit + integration tests are in-process, no IO. No vendor CLI invocations.                                       |
| GitHub Actions PR / push checks                       | E2E checks (files still named `*.e2e.test.ts`) when run by the PR-check workflow                               | **No** third-party network (the system's own protocol channel only, per testing-strategy.md).                            |
| Vercel deploy pipeline (predeploy / postdeploy hooks) | Source-map upload, release-commit linkage, deploy registration, any operational vendor-CLI invocation          | **Yes.** This is the correct home for deploy-time network side effects. Secrets supplied via Vercel project environment. |
| Network-reaching smoke checks (`smoke:*` scripts)     | A fully running local or deployed system, all IO types                                                         | **Yes**, explicitly triggered by a human or a scheduled workflow that is NOT the PR-check path.                          |
| Local operator-initiated scripts                      | Evidence generation, debugging, one-off vendor-CLI invocations                                                 | **Yes**, operator context.                                                                                               |

Consequences:

1. Any `sentry-cli`, `clerk`, or analogous vendor CLI invocation that
   reaches the network MUST run in the Vercel deploy pipeline, a smoke
   check, or a local operator context — **never** in a PR-check
   GitHub Actions workflow.
2. Any check that would need to reach a third-party network to prove
   its claim MUST be named `*.smoke.*` (or similar on-demand
   discriminant) and MUST NOT be wired into the PR-check workflow's
   runs. No test reaches any network.
3. An E2E check (a file still named `*.e2e.test.ts`) that reaches a
   third-party network is a category error: it is a network-reaching
   smoke check wearing the wrong name, and either it moves to smoke or
   the network reach is faked at the E2E seam. (As first written this
   consequence read `testing-strategy.md`'s "E2E tests CAN trigger
   STDIO IO but NOT filesystem or network IO" clause, which the
   2026-09-19 amendment records as withdrawn.)
4. CI workflow files (`.github/workflows/*.yml`) are themselves
   subject to this rule. A code review or a lint rule that greps for
   vendor-CLI invocations in those files is a future enforcement
   mechanism (see §Enforcement).
5. Schema drift checks, dependency vulnerability audits, and marketplace
   metadata checks are also subject to this rule when they reach the network.
   They may run in local operator context, deploy/scheduled workflows, or a
   pre-fetched/offline mode; they must not make live network calls from the
   PR/push check path without an explicit amendment to ADR-121 and this ADR.

### Third-party-vendor scope: GitHub's own APIs (amended 2026-06-26)

This ADR's rationale is the decoupling of CI reliability from **third-party
vendor uptime** — a Sentry, Clerk, SonarCloud, or Elasticsearch outage must not
break PR gating. Read precisely, the boundary therefore concerns _third-party_
networks. A call to GitHub's own API, made via the run's own `GITHUB_TOKEN` on
the same instance the workflow already executes on, is not a third-party-vendor
call: if GitHub is unavailable the Actions run cannot start at all, so the call
introduces no additional availability dependency, no new secret, and no new
rate-limit surface beyond the one CI inherently has. The cost this ADR exists to
prevent is not paid.

On that basis, one PR-check network call is permitted: the **GitHub
dependency-graph comparison API** (e.g. the dependency-graph `compare`
endpoint), as invoked by `actions/dependency-review-action` on `pull_request`.
This is the explicit
amendment that both consequence #5 above and
[ADR-174](174-dependency-vulnerability-scanning-quality-gate.md) §Implementation
Notes require before such a call may run in the PR-check path.

The permission is bounded precisely:

1. **GitHub-first-party only.** It reaches GitHub's own APIs via the run's
   `GITHUB_TOKEN`, and nothing else. Third-party-vendor calls from the PR-check
   path — a CI SonarCloud scanner, a `sentry-cli` release call, a Clerk or
   Elasticsearch management call — remain forbidden. This is why
   [ADR-204](204-merge-gate-strategy-require-up-to-date-not-merge-queue.md) still
   correctly rules out the merge-queue-compatible CI SonarCloud scanner: that
   route uploads to a third-party vendor and is not within this scope.
2. **Advisory, not required.** The implementing workflow
   (`.github/workflows/dependency-review.yml`) is not a required status check in
   the `main` ruleset (ADR-204), so its availability cannot block a merge. The
   reasoning above does not rest on this — the call is sound because it adds no
   vendor dependency — but it removes the question entirely.
3. **PR-event-scoped.** The action runs only on `pull_request` (it compares the
   PR base to its head); it adds no call to the `push` or `merge_group` paths.

ADR-121's coverage matrix and §Network-free PR-check boundary are amended in
lockstep, as consequence #5 requires.

### Provisioning is not a check (amended 2026-09-28)

This boundary governs what a PR check reaches to prove its claim, and vendor
side-effect calls. It does not govern provisioning: installing the dependencies
and tools the checks run, before any check runs. The pnpm dependency install
(`pnpm install --frozen-lockfile`), and the gitleaks and shellcheck binaries
fetched at a pinned version and checked against a pinned sha256
([ADR-121](121-quality-gate-surfaces.md) §Pinned system binaries), are
provisioning. The pin fixes what arrives, so no check's verdict depends on the
network, and the tool then runs without it. A download that is not pinned by
content, or a tool that reaches a third-party network while it checks, stays
inside this boundary.

## Consequences

### Positive

- **CI reliability is decoupled from vendor uptime.** A Sentry,
  Clerk, or Elasticsearch outage does not break PR gating.
- **PR checks remain reproducible.** A passing `pnpm check` locally
  implies a passing `pnpm check` in CI, because neither depends on
  external network state.
- **Cost and rate-limit exposure is bounded.** Vendor API calls
  happen at well-known points (deploy + smoke), not on every commit.
- **The rule generalises to every future vendor CLI adoption**, not
  just the current Sentry and planned Clerk work.

### Negative / trade-offs

- **No in-PR signal for deploy-only failures.** If a CI-level
  regression would only manifest through a deploy-pipeline vendor
  call, it will only be caught at deploy time. Mitigation: deploy
  to preview environments is still gated by successful deploy-pipeline
  execution, and smoke tests can be run against preview before
  production promotion.
- **E2E coverage is narrower than an "integration-against-a-live-service"
  approach would give.** Oak accepts this trade-off per
  `testing-strategy.md`: E2E tests prove the system's contract
  against itself; smoke tests prove the system's contract against
  its real dependencies.
- **Naming discipline is required**. `*.e2e.test.ts` that touches
  network is a violation, not an escape hatch. Teams must consciously
  choose smoke over E2E when a network reach is needed.

## Alternatives Considered

1. **Permit vendor-CLI calls in PR checks with a circuit breaker.**
   Rejected: adds complexity (the breaker itself becomes a source of
   flakes) and still couples CI reliability to vendor uptime during
   the "healthy" path.
2. **Permit vendor-CLI calls in PR checks but only against a
   staging/sandbox vendor account.** Rejected: staging sandboxes
   don't exist uniformly across vendors; the rule cannot be applied
   consistently; and the PR-check latency cost is real regardless of
   which account is hit.
3. **Keep the rule as an operational note in `testing-strategy.md`
   rather than an ADR.** Rejected: the rule applies to multiple
   vendor CLIs (Sentry, Clerk, Elasticsearch) and intersects with
   multiple ADRs (078 test discipline, 143 redaction barrier, 159
   per-workspace ownership). ADR scope is correct per "ADR-worthiness
   scopes by reusability, not diff size"
   (`patterns/adr-by-reusability-not-diff-size.md`).
4. **Permit E2E tests to reach the network as long as they are
   marked `@slow`.** Rejected: when this was written
   `testing-strategy.md` named E2E as stdio-only; under the
   2026-09-19 amendment an E2E check drives a running system over
   its own protocol channel and never a third-party network, so the
   rejection stands. Marking one `@slow` reopens the network boundary
   and collides with the taxonomy. The correct move is to name it a
   network-reaching smoke check.

## Enforcement

1. **Code review**. Any PR that adds a `sentry-cli`, `clerk`, or
   other vendor-network invocation to a GitHub Actions workflow is
   flagged.
2. **Future lint rule**. A workspace-boundary lint rule in
   `@oaknational/eslint-plugin-standards` (or a `depcruise` rule)
   could forbid vendor-CLI binary invocations in
   `.github/workflows/*.yml` paths once those become first-class
   scanned surfaces.
3. **`sentry-cli-usage.md` § "Pipeline boundary"** operationalises
   this ADR for the Sentry CLI specifically and is cross-linked from
   here.
4. **`sentry-deployment-runbook.md`** (and its Clerk-CLI sibling
   when that work lands) owns the deploy-pipeline invocation
   documentation.

## Related Work

- Graduated from the 2026-04-17 maximisation pivot session's
  distillation (see `.agent/memory/active/field-notes.md` § "CI pipeline framing
  had never been named explicitly").
- Operationalises
  [`docs/operations/sentry-cli-usage.md § "Pipeline boundary: where
sentry-cli runs — and where it does not"`](../../operations/sentry-cli-usage.md#pipeline-boundary-where-sentry-cli-runs--and-where-it-does-not).
- Cross-referenced from
  `sentry-observability-maximisation-mcp.plan.md § L-7 Release + commits + deploy linkage`.
- Will be cross-referenced from
  `clerk-cli-adoption.plan.md`
  when Clerk CLI work lands.

## Open Questions

- Should E2E vs smoke naming be reconsidered in favour of industry-standard
  vocabulary (e.g. "integration tests" as the in-process collaboration
  category, a different name for "no-IO single-function" tests, "smoke"
  retained for full-system)? That is a broader testing-vocabulary
  question tracked separately from this ADR — this ADR encodes the
  pipeline boundary regardless of which naming we settle on.
