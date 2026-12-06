# Start right: the quality gates

Part of [the `start-right` skill](../SKILL.md). Read this before the first commit or push, and when a gate refuses.

## Quality Gates

The hooks are the gates. The pre-commit hook runs the light gate (the staged
formatting and markdown checks, then the lint of the workspaces the commit
changes); the pre-push hook runs the full aggregate, `pnpm check`, under a
host gate slot, then the host's product legs; CI composes the same legs
(owner, 2026-10-04: light commit, full push, in both estates). So never run
these gates before, beside or after a commit or push (owner, 2026-09-14,
verbatim: "the commit triggers the gates, there is no point and a fair amount
of cost running the gates separately as well, never, ever do that"). Running
one test file while a change is red is development, not a gate run; the ban
is on running the suites the hooks run. The
[gates skill](../../../../.agent/skills/change-custody/gates/SKILL-CANONICAL.md) unrolls `check`
one leg per line; the host's list below names the commands outside `check`,
for reading a failure and for curing one: a command marked "cure" mutates the
tree and is run only when a hook has refused and named it, never as a gate.
Shell lint runs inside `check` with the pinned shellcheck from the checkout's
`.tools/bin` (`checkouts.md` §8 says how it gets there); without it the gate falls back to
the `PATH` copy, which passes only while that one is the pinned version. A
cloud profile follows `cloud-environment-routing.md`. Some gates trigger
earlier ones and caching prevents duplicate work: see
@docs/engineering/build-system.md.

```bash
# OCE: the push hook runs the secret scan and the review-cost gate, then
# `pnpm check`; the commit hook runs the light gate. Never run them separately.
pnpm fix                      # cure: format, markdownlint and lint:fix together
pnpm lint:fix                 # cure: when the lint gate refuses
pnpm format:root              # cure: when the format gate refuses
pnpm markdownlint:root        # cure: when the markdown gate refuses
pnpm sdk-codegen              # inside check; regenerates the SDK (a cure when the schema-drift check refuses)
pnpm check:profile --dry-run  # outside the hooks: the gate profile a push would run, without running it
# The pull request's checks run CodeQL, Sonar, the Windows and browser jobs.

# Practice health — three-zone model, ADR-144
pnpm practice:fitness:informational  # four-zone report (always exit 0)
# Consolidation-closure signal (run via the graduate skill):
#   pnpm practice:fitness:strict-hard
# Vocabulary consistency:
#   pnpm practice:vocabulary
```
