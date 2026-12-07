---
id: dependency-currency-2026-12
node_type: delivery
name: "Dependency and GitHub Actions currency pass, December 2026"
overview: "Every in-range update off the auth boundary, the GitHub Actions pins, the dev-tooling majors and every advisory with a patched version on its line are taken in one pull request; production-path majors stay on their ticket."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: maintenance
impact_areas:
  - practice-and-estate
  - served-surface
tickets:
  - MCP-978
depends_on: []
last_updated: 2026-12-07
---

# Dependency and GitHub Actions currency pass, December 2026

## Goal

The estate's dependencies and GitHub Actions pins are current to the end the owner chose for
this pass, every advisory the three instruments report is cured or named as a residual, and
no major on a production path has been started.

## User groups and value

- **Developers and agents working in the repository** get a toolchain without known
  advisories and without a backlog of in-range updates to reason about.
- **Users of the deployed MCP app** get patched runtime dependencies. Nothing else about the
  app's behaviour changes; the proof of that is in the criteria below.
- **The owner** gets one place, the ticket, that lists each major still to be decided, with
  its evidence.

## Mechanism

The whole-estate pass of the `update-dependencies` skill. The owner agreed the end of the
pass on 2026-12-07, in session: in-range updates, Actions pins, advisories and the
dev-tooling majors are taken; the dev-tooling majors go together in one commit and are split
only when one breaks and the cure is not obvious; production-path majors go to the ticket
and are not started; the two Clerk packages on the auth boundary go in their own pull
request, after specialist review, and wait for the owner's go-ahead.

Each package moves by the skill's mechanism-decision tree. The lane is pushed and its draft
pull request opened after the first commit, and pushed again after each later commit.

Holds kept, as `docs/engineering/build-system.md` records them: `typescript` 6.x,
`@types/node` 24.x and `@opentelemetry/api` below 1.10. The `turbo` hold is tested in this
pass and lifted only if the task input sets match before and after.

## Acceptance criteria (each with a proof — required)

1. Both pinned Actions that were behind sit on the commit of their newest stable tag.
   `repo-safe`: the pins in `.github/`, read against `git ls-remote --tags`; CI runs on
   them.
2. `pnpm audit` and `pnpm audit --prod` report nothing that has a patched version on its
   resolved line. `repo-safe`: both commands, recounted after the last commit; each
   residual is named in the pull request with its reason.
3. The fix survives a lockfile rebuild. `repo-safe`: the four assertions of the
   `lockfile-rebuild-survivability` rule.
4. The dev-tooling majors change no build output that an app ships. `repo-safe`: a listing
   of each built workspace's output captured before the bump and compared after it; lint,
   type-check and tests through the push gate.
5. `pnpm -r outdated` shows only held, ticketed and too-young rows. `repo-safe`: the
   command's output, each remaining row named.
6. The preview deployment of the pull request serves. `owner-held`: the Vercel preview
   check on the pull request, read by the seat.

## Todos

One pull request, commits in this order, default review-round budget:

1. This node and the two Actions pins.
2. The in-range sweep, `@clerk/*` excluded.
3. The `turbo` hold: input sets compared, then lifted or kept with the reason.
4. The dev-tooling majors together: `eslint-plugin-unicorn` 80, `tsup` 9,
   `semantic-release` 26, `@sentry/cli` 4, `@mcpjam/cli` 7, `pixelmatch` 8, `ink` 8 and
   `markdownlint-cli2` 0.24.
5. Remaining advisories: floors raised in place in `pnpm-workspace.yaml`.
6. The pass reference's "supported Node major" wording, corrected now that two majors are
   admitted.

Then the ticket is updated, and the Clerk in-range pull request is opened last.

## Progress

Per-commit proofs are added here as each commit lands.

## Out of scope

- **Production-path majors** (`@sentry/node` 11 with `@sentry/esbuild-plugin` 11,
  `posthog-node` 6, `@posthog/mcp` 1, `@clerk/mcp-tools` 1,
  `@modelcontextprotocol/ext-apps` 2, `dotenv` 18, `cross-spawn` 8): each is a decision for
  the owner, on the ticket. `@sentry/esbuild-plugin` is the deployed app's build plugin, so
  it is with these and not with the dev tooling.
- **The held majors**: their lift conditions govern, not this pass.
- **Anything that is not a dependency update**: it goes to the field notes or a ticket.
