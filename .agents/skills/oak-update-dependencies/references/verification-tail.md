# Update Dependencies: the verification tail, before a pull request opens

Part of [the `update-dependencies` skill](../SKILL.md). Read this before the pull request opens, once the cure resolves in the working tree.

## The verification tail (per PR, before it opens)

- **Cure outcomes hold**: `pnpm why -r <pkg>` shows ≥ patched for
  every cured package. This proves the SELECTED version, never that
  the floor bound it — a dependency already resolving above the patch
  passes with the floor inert. The BINDING proof is the before/after
  resolution delta observed when the floor is added or raised (the
  pre-cure read showed the vulnerable pick; the post-cure read shows
  the floored one — record both) — valid only when the floor is the
  SOLE change in that resolve. When a floor rides along another
  curing step (the stale-floor invariant), the delta cannot isolate
  it: classify that floor as PREVENTATIVE (it guards rebuild-time
  resolution) rather than attesting it bound. On later sweeps the opener's
  drift-check owns floor staleness; this assertion owns outcomes.
- **Audit recomputed**: `pnpm audit` both scopes; name any deliberate
  residue in the PR body.
- **Lockfile diff read**: distinguish renormalisation noise from real
  resolution changes (a first dep-touching PR after a pnpm minor can
  carry a large no-new-versions rewrite — check for new
  `resolution: {integrity` lines; one body sentence explains the noise).
- **Rebuild survivability**
  ([`lockfile-rebuild-survivability`](../../../../.agent/rules/lockfile-rebuild-survivability.md)
  rule — run ALL FOUR of its assertions, by result): run the rule's own
  block, which resolves the declarations cold in an empty directory. A
  rebuild beside the checkout's `node_modules` proves nothing: pnpm seeds
  it from the last install and writes the old lockfile back. Then assert
  (1) every floor re-resolves at or above its value, (2) every documented
  hold still binds, (3) the audit outcome is unchanged, (4) in the
  checkout, `CI=true pnpm install --frozen-lockfile` succeeds — the check
  that exposes override/manifest desync before CI does. The regenerated
  lockfile is EVIDENCE, never committed.
- **The sign-off class is stated in the PR body**, per
  [`production-change-sign-off`](../../../../.agent/rules/production-change-sign-off.md):
  A (no production effect), B (production code path, proof named), C (trust,
  privacy or request-path boundary: specialist review and the owner's explicit
  go-ahead on that PR, the merge tool not started before it) or D (a major or
  rewrite on a production path: a ticket, not a PR). A security cure does not
  lower the class: a patch to a dependency on the request path is still
  class C, and the cure waits for the go-ahead.
- **PR opens as draft with the labels this checkout's merge-bot
  configuration states** (`pullRequestLabels`; where a bot is configured,
  `merge-bot pull-request open` adds them at creation) and **gates green**; reachability reasoning for
  production-chain advisories recorded in the PR body (cure regardless
  — reachability prices urgency, never skips the cure).
- **Multi-PR waves may use GitHub PR stacks** (owner sanction
  2026-08-11, "where appropriate"): main's ruleset binds every stack
  member including mid-stack; merge bottom-up one-at-a-time on the
  standard path; at each merge the next PR auto-retargets via
  cascading rebase, so its tip MOVES — full re-settle and recount
  before its grant, and prefer the local `gh stack rebase` under bot
  identity over the server-side cascade (a server rebase rewrites
  committer identity). State reachability at the
  right rung: a package in a production dependency chain is a
  "production dependency"; PRODUCTION-REACHABLE additionally requires
  the RUNTIME call path (which import runs, on which route) — a
  dependency edge into code the app never executes is not runtime
  reachability (worked instance, OCE 2026-08-11: express-rate-limit lives
  only in SDK OAuth handlers the app bypasses). A reachability verdict
  is dated evidence about one resolution and one estate shape, never a
  property of the package: re-verify the resolved version and the
  estate before reusing one (worked instance, OCE: a 2026-07-24
  "next unreachable / defer sharp" verdict pair was invalidated within
  three weeks — a demo became a deployed Next surface, and sharp
  resolved past the advisory floor on the ordinary patch sweep).

## Related

- [`docs/engineering/build-system.md` §Dependency updates](../../../../docs/engineering/build-system.md)
  — the knowledge home: sweeps-not-Dependabot, held majors, lift
  conditions.
- [`lockfile-rebuild-survivability`](../../../../.agent/rules/lockfile-rebuild-survivability.md)
  — the rebuild invariant the verification tail proves.
- [`never-disable-checks`](../../../../.agent/rules/never-disable-checks.md) — why a
  failing gate is never the thing to loosen.
- [`references/whole-estate-pass.md`](../references/whole-estate-pass.md) —
  the pass over the whole estate to audit zero.
- `pnpm-workspace.yaml` — the override comment discipline, modelled in
  place.
- Future-work pointers (deliberately NOT built here): a
  floors-vs-advisories drift validator; scheduled sweep triggering.
