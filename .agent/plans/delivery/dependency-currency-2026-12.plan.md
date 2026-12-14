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
and are not started; packages on the auth boundary, or that send data to a third party,
go in their own pull request, after specialist review, and wait for the owner's go-ahead.

The in-range step is a named update, not a blanket one. A blanket
`pnpm update -r` re-resolves every transitive dependency, so it moves the
dependency trees of the auth and telemetry SDKs even when those SDKs are
excluded by name (measured in this pass: a webhook-verification package under
Clerk and the OpenTelemetry packages under Sentry both moved). Naming only the
direct dependencies off those boundaries leaves those trees byte-identical in
the lockfile, which a closure comparison before and after confirms. A major is
taken by raising its range in the manifest and running a plain install, for the
same reason. The held set goes in the second pull request: `@clerk/*`,
`@sentry/*`, `posthog-node`, `@posthog/*` and `@vercel/functions` (its update
carries a major of its token helper). Transitive dependencies that no named
update reaches move at the next lockfile rebuild, not in this pass.

Each package moves by the skill's mechanism-decision tree. The lane is pushed and its draft
pull request opened after the first commit, and pushed again after each later commit.

Holds kept, as `docs/engineering/build-system.md` records them: `typescript` 6.x,
`@types/node` 24.x and `@opentelemetry/api` below 1.10. The `turbo` hold is tested in this
pass and lifted only if the task input sets match before and after. A tool whose newer
release fails a gate here is held as an exact version with a lift condition on that page.

## Acceptance criteria (each with a proof — required)

1. Both pinned Actions that were behind sit on the commit of their newest stable tag.
   `repo-safe`: the pins in `.github/`, read against `git ls-remote --tags`; CI runs on
   them.
2. `pnpm audit` and `pnpm audit --prod` report nothing that has a patched version on its
   resolved major line and within its dependents' declared ranges. `repo-safe`: both
   commands, recounted after the last commit; each residual is named in the pull request
   with its reason.
3. The fix survives a lockfile rebuild. `repo-safe`: the four assertions of the
   `lockfile-rebuild-survivability` rule.
4. The dev-tooling majors change no build output that an app ships. `repo-safe`: a listing
   of each built workspace's output captured before the bump and compared after it; lint,
   type-check and tests through the push gate.
5. `pnpm -r outdated` shows only rows that are held on the build-system page, listed on
   the ticket, or left for the second pull request. `repo-safe`: the command's output,
   each remaining row named in this node.
6. The preview deployment of the pull request serves. `owner-held`: the Vercel preview
   check on the pull request, read by the seat.

## Todos

One pull request, commits in this order, default review-round budget:

1. This node and the two Actions pins.
2. The named in-range update, with the `ws` security floor.
3. The `turbo` hold: input sets compared, then lifted or kept with the reason.
4. The dev-tooling majors together: `eslint-plugin-unicorn` 80, `tsup` 9, `pixelmatch` 8,
   `ink` 8 and `markdownlint-cli2` 0.24.
5. Remaining advisories: floors raised in place in `pnpm-workspace.yaml`.
6. The pass reference's "supported Node major" wording, corrected now that two majors are
   admitted.

Then the ticket is updated, and the pull request for the held set is opened last.

## Progress

- **Actions pins.** `actions/setup-node` 7.2.0 and `github/codeql-action` 4.39.5, each the
  commit of its newest stable tag; the other nine pins were already current.
- **Named in-range update and `ws` floor.** Twenty direct dependencies named; no package
  gained a new major line. Measured on the final lockfile: the dependency closures of
  `@sentry/node`, `posthog-node`, `@clerk/express` and `@clerk/backend` are unchanged; the
  closure of `@posthog/mcp` changes only by `cross-spawn`; the closure of
  `@clerk/mcp-tools` changes only by `cross-spawn`, `@types/node` with `undici-types`,
  Playwright and `postcss`. `cross-spawn` 7.0.6 to 7.1.2 cures
  the critical and two high advisories. `ws` resolved 8.21.3 before the floor and 8.23.1
  after it, the floor being the only change in that resolve. Audit, all scopes: 12 findings
  to 7; production scope: 8 to 3.
- **Residuals after this commit.** `zod` 3.25.76 under `openapi-zod-client` (patched only
  on 4); `minimatch` 10.2.6 (no patched release on the 10 line); `glob` 13.0.6 under the
  Sentry build plugin (13.0.7 arrives with the held set; two further advisories are
  patched only on 14); `katex` 0.16.47 (patched on 0.18).
- **`eslint-plugin-sonarjs` stays at 4.2.2.** On 4.2.3 the plugin's own test here fails:
  `sonarjs/pseudo-random` no longer reports `Math.random()` in the recommended
  configuration. A rule that stops reporting is a lost signal, so the update is not taken
  until the cause is read; it is listed on the ticket.
- **`knip` stays at 6.47.0.** On 6.52.0 the dead-code gate reports 933 unused files, the
  estate's test files among them, where 6.47.0 reports none: the newer release no longer
  finds the test entry points. That is a change in what the gate sees, not a finding to
  fix file by file, so the update is not taken; it is listed on the ticket. With the other
  updates in place 6.47.0 reported one redundant `ignoreDependencies` entry
  (`@typescript-eslint/parser`), which is removed from `knip.config.ts`.
- **`typescript-eslint` stays at 8.73.0; twenty-three of the sites it will report are fixed
  ahead of it.** On 8.74.0 the `no-deprecated` rule reports 26 sites. Twenty-one uses of
  zod's `message` option, in eight workspaces, are renamed to `error`, the option's current
  name, with each string kept; the generated ground-truth schema is changed at its emitter
  and in the generated file alike. In the MCP app's widget build configuration
  `rollupOptions` becomes `rolldownOptions`; the built `oak-banner.html` has the same
  SHA-256 before and after. In the design showcase's test configuration the deprecated
  `disableCSSFileLoading: true` becomes `enableCSSFileLoading: false`, and its stylesheet
  guard test passes. The remaining three sites are in the curriculum SDK's tool-input
  validation (`aggregated-search/validation.ts`, `aggregated-explore/validation.ts`,
  `aggregated-fetch/execution.ts`). The MCP content audit anchors those blocks by token
  hash (items C094 and C113 among them), so the rename fails
  `validate-mcp-content-current-source` until the audit's anchors are revised. Revising
  governed content is that workspace's own change, so those three files are unchanged, the
  linter update waits for it, and both are listed on the ticket.
- **`turbo` 2.11.10 to 2.11.14: the hold is lifted.** The upstream defect is closed in
  2.11.14. Input sets from `turbo run build type-check lint test test:e2e sdk-codegen
  --dry=json`, before and after: 199 tasks and 41,264 input files on both, eight under
  `node_modules` on both, and no task whose set differs. The build-system page now states
  the exact pin and how to raise it.
- **Dev-tooling majors taken together:** `eslint-plugin-unicorn` 73 to 80, `tsup` 8 to 9,
  `pixelmatch` 7 to 8, `ink` 7 to 8, `markdownlint-cli2` 0.23 to 0.24. The ranges are
  raised in the manifests and resolved by a plain install: `pnpm update --latest` with
  the same names moved the workspace's `posthog-node` and transitives under Sentry and
  Clerk, and was undone. After the install the closures of `@sentry/node`,
  `@clerk/express`, `@clerk/backend`, `@posthog/mcp`, `@clerk/mcp-tools` and the
  workspace's `posthog-node` are unchanged. A full build on `tsup` 9 writes 4,463 files
  under `dist`, byte-identical to the build on `tsup` 8 but for two reports that carry a
  timestamp.
- **Two majors listed for this step are not taken, and go on the ticket.**
  `semantic-release` 26 requires Node 26.13 or later, which excludes Node 24, and depends
  on beta versions of its own plugins. `@sentry/cli` 4 is the source-map uploader of the
  Sentry build path and moves with the held set.
- **`@mcpjam/cli` moves to its latest release in its own pull request.** It is a dev
  dependency run as the installed tool, kept at latest (the owner, 2026-11-16). It is the
  instrument of the MCP conformance tool, whose baselines record the version they were
  true of (3.15.2), so the move carries an attended re-seed of those baselines. That
  pull request is 1238; its baselines record MCPJam 7.2.0 and server 1.210.12.
- **The Vite family, in range by name:** `vite` 8.3.8 to 8.4.1, `vitest` and
  `@vitest/coverage-v8` 5.1.1 to 5.1.2, `@vitejs/plugin-react` 6.3.0 to 6.3.1, with
  `rolldown` 1.2.19 to 1.3.4 beneath them. The widget's built `oak-banner.html` differs on
  the new bundler. The app's deploy build does not run the widget build: it ships the
  committed `src/generated/widget-html-content.ts`, which this pass leaves unchanged, so
  the served widget is the same.
- **The three tool holds are declared, not left to the lockfile.** `eslint-plugin-sonarjs`
  4.2.2, `knip` 6.47.0 and the `typescript-eslint` family 8.73.0 are exact versions in the
  manifests, and the build-system page lists each with its lift condition. Before this the
  ranges admitted the failing releases and only the lockfile held them.
- **Rebuild survivability, run cold in an empty directory on these declarations:** `ws`
  8.23.1, `cross-spawn` 7.1.2, `typescript` 6.0.3, `@types/node` 24.19.4,
  `@opentelemetry/api` 1.9.1, `turbo` 2.11.14 and the three tool holds all resolve as
  declared; the audit is not worse (full scope one high, four moderate, one low; production
  scope one high, two moderate); `CI=true pnpm install --frozen-lockfile` passes in the
  checkout.
- **Audit on the committed lockfile:** full scope one high, four moderate, one low;
  production scope one high, two moderate. The high is `zod` 3.25.76 under
  `openapi-zod-client`, patched only on zod 4. The moderates are `minimatch` 10.2.6, whose
  10.x line has no patched release, and `glob` 13.0.7 under the Sentry bundler plugins,
  whose remaining advisories are patched only on 14. The low is `katex` 0.16.47.
- **A `glob` security floor** (`>=13.0.7 <14`) in `pnpm-workspace.yaml`. `glob` is reached
  only through `@sentry/bundler-plugins`, which declares `^13.0.6`. With the floor the sole
  change, `glob` moves from 13.0.6 to 13.0.7 and nothing else in the lockfile moves. The two
  `glob` advisories patched only on 14 remain.
- **`pnpm -r outdated` after the last commit, every row named.** Held on the build-system
  page: `typescript`, `@types/node`, `@opentelemetry/api`, the `typescript-eslint` family,
  `eslint-plugin-sonarjs`, `knip`. On the ticket: `@sentry/node`, `@sentry/esbuild-plugin`,
  `@sentry/cli`, `posthog-node` 6, `@posthog/mcp` 1, `@clerk/mcp-tools` 1,
  `@modelcontextprotocol/ext-apps` 2, `dotenv` 18, `cross-spawn` 8, `semantic-release` 26.
  In its own pull request: `@mcpjam/cli` 7. For the second pull request: `@clerk/backend`, `@clerk/express`,
  `@vercel/functions`. Exact pins that a range update does not move, left as they are and
  added to the ticket: `next` and `@next/eslint-plugin-next` 16.4.6 (16.5.0 exists) in the
  two demos and the lint package, and the `pnpm` package-manager pin 12.17.0 (12.26.0
  exists).
- **Dependabot alerts, read against the audit.** Eleven are open on `main`. Four close when
  this merges: three on `cross-spawn` and one on `minimatch` 11. One closes with the `glob`
  floor. Six remain and match the audit's residuals: `zod`, `katex`, two on `glob` patched
  only on 14, two on `minimatch` 10.
- **Found, not changed here.** A fresh widget build does not reproduce the committed
  `src/generated/widget-html-content.ts` of the MCP app, on the lockfile as it stood before
  this pass. The committed copy is left as it is and the difference is reported to the owner.

## Out of scope

- **Production-path majors** (`@sentry/node` 11 with `@sentry/esbuild-plugin` 11,
  `posthog-node` 6, `@posthog/mcp` 1, `@clerk/mcp-tools` 1,
  `@modelcontextprotocol/ext-apps` 2, `dotenv` 18, `cross-spawn` 8): each is a decision for
  the owner, on the ticket. `@sentry/esbuild-plugin` is the deployed app's build plugin, so
  it is with these and not with the dev tooling.
- **The held majors**: their lift conditions govern, not this pass.
- **Anything that is not a dependency update**: it goes to the field notes or a ticket.
