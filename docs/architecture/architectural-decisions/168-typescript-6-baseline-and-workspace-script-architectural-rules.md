# ADR-168: TypeScript 6 Baseline and Workspace-Script Architectural Rules

**Status**: Accepted; amended 2026-05-10 to separate the current base config
from stricter compiler options that remain deferred; amended 2026-05-29 to add
the test/unit-check-surface boundary rule (§5 — scripts are outside the
unit-test surface; complexity requiring unit tests forces promotion to `src/`);
amended 2026-05-31 to record the dissolution of `agent-tools/scripts/` — the
§5 forcing function applied to completion (§5a); amended 2026-07-06 to widen
the shell-scope exception from Husky-entry-points-only to
shell-where-it-significantly-reduces-effort (§Shell-scope exception).
Amended 2026-08-03 to authorise the repository-root package's pre-install
runtime tier and its constrained test seam (§4–5); amended 2026-08-04 to
true §5's coverage claim to the estate's measured configuration and to add
the `runtime-only-scripts/` structural exception — tests for pre-install
scripts live in `build-scripts/`, because the promote-to-`src/` cure is
unavailable to a file that cannot import or build (§4 reference tree, §5).
**Date**: 2026-04-29
**Related**:
[ADR-150](150-continuity-surfaces-session-handoff-and-surprise-pipeline.md) —
surprise pipeline; this ADR is the enforcement-layer landing for two
surprises captured in
`field-notes.md` §"2026-04-29 — TS6 migration myopia":
the workspace-to-root-script architectural smell and the cwd-trap that
would have applied to any vendor `ignoreCommand` shape;
`.agent/plans/architecture-and-infrastructure/active/typescript-6-migration-and-workspace-script-rules.plan.md` —
the executable plan whose closure this ADR records;
[`apps/oak-curriculum-mcp-streamable-http/runtime-only-scripts/`](../../../apps/oak-curriculum-mcp-streamable-http/runtime-only-scripts/) —
original application-workspace reference instance of the dedicated
no-compile-no-deps directory;
[`runtime-only-scripts/`](../../../runtime-only-scripts/) — repository-root
reference instance for the package-manager version guard.

## Context

The TypeScript `^5` → `^6` upgrade introduced three breaking-default
changes that surfaced across every workspace in this monorepo:

- **TS5101**: `baseUrl` is deprecated and emits a compiler diagnostic
  in every config that declares it. The repo had `baseUrl: "."`
  declared in `tsconfig.base.json` and re-declared redundantly across
  21 per-workspace tsconfigs. Zero `paths` aliases consume `baseUrl`
  anywhere; under `moduleResolution: "bundler"` the option is inert.
- **`types: []` empty default**: TS6 changed the default `compilerOptions.types`
  from "all `@types/*` packages auto-included" to "no ambient types".
  Every workspace that depended on `@types/node` for `URL`,
  `URLSearchParams`, `node:fs`, `node:path`, or `import.meta.url`
  silently lost those types and had to be retro-fitted with
  `types: ["node"]`.
- **TS5011 stricter `rootDir` inference**: under TS6, build configs
  with `noEmit: true` and an `outDir` triggered different `rootDir`
  inference than under TS5. Four `tsconfig.build.json` files
  (`packages/core/result`, `packages/core/type-helpers`,
  `packages/sdks/oak-search-sdk`, `packages/sdks/oak-curriculum-sdk`)
  had been relying on the implicit inference. Agent-tools'
  `vitest.config.ts` hit a separate TS6059 error because TS6 changed
  the same inference path when `outDir` is set with `noEmit: true`.

A grounded run of `pnpm build` and `pnpm type-check` after the dep
bump revealed all three classes simultaneously. Reading the staged
diff for the rootDir fix surfaced an unrelated **architectural smell**
the owner already wanted addressed:

```jsonc
// apps/oak-curriculum-mcp-streamable-http/package.json
"build": "node ../../scripts/run-tsx-development.mjs esbuild.config.ts",
```

Workspaces were calling scripts from the repo root via
`node ../../scripts/...`. That pattern silently couples each workspace
to its parent's filesystem layout, breaks `pnpm` workspace boundaries
(workspaces are supposed to be self-contained packages addressable by
name, not by relative path), and prevents a workspace from being
extracted, mirrored, or moved without dragging the root along.

A separate question emerged: workspace scripts in `scripts/` and
`build-scripts/` were a heterogeneous mix of `.mjs`, `.js`, and `.ts`
with no contract about which extension means what. The `.mjs`
extension was inherited from a no-compile-no-deps Vercel
`ignoreCommand` constraint (Vercel's ignore script runs **before**
`pnpm install`, so it cannot import from `node_modules` or use a
build step), but it had spread to scripts that had no such constraint.

## Decision

This ADR ratifies four rules plus a shell-scope exception (originally a
Husky-entry-points carve-out; widened 2026-07-06), all
of which the `fix/build_issues` branch's five preceding commits have
already implemented (`a34f8402`, `d9018628`, `72bf1d90`, `72c3fe89`,
`1f991a4b` — see History below for the per-commit mapping). The rules
apply repo-wide and are enforced in code review going forward.

### 1. TypeScript 6 baseline (`tsconfig.base.json`)

The canonical base config carries:

```jsonc
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "lib": ["ES2023"],
    "moduleResolution": "bundler",
    "customConditions": ["development"],
    "types": ["node"], // TS6: explicit; was implicit under TS5
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "erasableSyntaxOnly": true, // schema-first execution invariant
    "skipLibCheck": true,
    "strict": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
  },
}
```

`baseUrl` is **not** declared at any level. Workspaces MUST NOT
re-declare `baseUrl` in their own `tsconfig.json` files. Module
resolution under `moduleResolution: "bundler"` is unaffected by the
removal because no `paths` aliases are configured anywhere.

`rootDir: "./src"` is the canonical convention for **build configs
only** (`tsconfig.build.json`). The workspace-level `tsconfig.json`
does not set `rootDir`; it inherits from the base. Build configs that
emit declarations (`declaration: true`) MUST set `rootDir` explicitly
to avoid TS6's stricter inference picking the workspace root and
emitting `dist/` files at the wrong nesting.

`sourceMap`, `noUncheckedIndexedAccess`, `noImplicitOverride`, and root-level
`noEmit` are not part of the current accepted base-config contract. They may be
adopted later, but doing so is a separate migration because it changes emitted
debug artefacts or strictness across many workspaces.

### 2. Workspace-script-ban: workspaces MUST NOT call scripts from the repo root

Workspace `package.json` scripts MUST NOT invoke commands of the form
`node ../../scripts/...`, `node ../../../scripts/...`, or any other
relative path that escapes the workspace boundary. Workspaces are
self-contained packages addressable by name; they do not depend on
their parent's filesystem layout.

The replacement pattern is **`pnpm exec tsx <relative-path-within-workspace>`**:

```jsonc
// Before (banned):
"build": "node ../../scripts/run-tsx-development.mjs esbuild.config.ts"

// After (canonical):
"build": "pnpm exec tsx esbuild.config.ts"
```

If a workspace genuinely needs a helper that lives outside its own
tree, the helper MUST be a workspace package (declared under
`packages/`, `apps/`, or `agent-tools/`) and consumed via its
`@oaknational/*` package name.

### 3. All workspace scripts MUST be TypeScript

Workspace scripts MUST be `.ts` files invoked via `pnpm exec tsx`.
JavaScript (`.js`, `.mjs`) scripts in workspaces are forbidden.

This rule applies to `scripts/`, `build-scripts/`, `smoke-tests/`,
and any other workspace-internal script directory. The TypeScript
constraint exists because:

- Type-checking catches errors at edit time, not invocation time.
- `tsc` and `tsx` understand the same module-resolution rules as
  the rest of the codebase, so imports work identically.
- `pnpm exec tsx` runs the `.ts` source directly without a build
  step, so the development feedback loop is the same as `node`.
- Knip and ESLint can reason about `.ts` files using the workspace's
  TypeScript project; they cannot for `.mjs`.

### 4. The `runtime-only-scripts/` exception

A single legitimate exception exists: scripts that MUST run **before**
`pnpm install` completes (the canonical example is Vercel's
`ignoreCommand`, which runs before any workspace dependencies are
installed). Such scripts cannot have a build step (no `tsc` or `tsx`
is available pre-install) and cannot import from `node_modules`
(no dependencies are installed yet).

A runtime-only script MUST live in a dedicated `runtime-only-scripts/`
directory owned by the package project whose `package.json` invokes it. A
package project may be the repository-root package or a declared workspace.
The directory name is load-bearing — it
makes the special case visible to readers and prevents the
no-compile-no-deps pattern from spreading to scripts that don't
need it.

Executable `runtime-only-scripts/` files MUST be `.mjs` (not `.ts`) because
`.ts` requires a build step or a runtime stripper. The `.mjs` extension is the
explicit signal that this file runs in a constrained environment. Where a
TypeScript verification surface imports the script, a sibling `.d.mts` MUST
describe its exported API. The declaration supplies types only, never duplicate
runtime logic, and is not executed pre-install.

The repo's authorised reference instances are:

```text
runtime-only-scripts/
├── README.md
├── validate-package-manager-version.mjs
└── validate-package-manager-version.d.mts
```

The repository-root instance is invoked by the root
`pnpm:devPreinstall` lifecycle hook. It must compare the running pnpm version
with the root `packageManager` pin before pnpm can rewrite an incompatible
lockfile, so it necessarily runs before workspace dependencies or compiled
tooling are available. `@oaknational/agent-tools` owns its pure-decision unit
test and shipped-lifecycle smoke.

The original application-workspace reference instance is:

```text
apps/oak-curriculum-mcp-streamable-http/runtime-only-scripts/
├── README.md                                           # documents the constraint
├── vercel-ignore-production-non-release-build.mjs      # the script itself
└── vercel-ignore-production-non-release-build.d.mts    # types for the .mjs

apps/oak-curriculum-mcp-streamable-http/build-scripts/
└── vercel-ignore-production-non-release-build.unit.test.mjs   # the tests
```

The tests sit in `build-scripts/`, not beside the script. Until
2026-08-04 this tree showed them inside `runtime-only-scripts/`, and
because no workspace's vitest globs cover that directory (§5), **that
suite had never run once** — a comprehensive body of assertions about the
gate guarding every production deploy, silently collecting no results. The
directory that makes the pre-install constraint visible is the same
directory that makes tests invisible; keeping the two concerns in one
place hid the second behind the first.

ESLint and TypeScript treat `runtime-only-scripts/` as a tooling tier
with relaxed structural rules (matching the existing
`build-scripts/**/*.{js,mjs}` override) because the no-compile-no-deps
constraint forces inlined vendored helpers and direct `process.env`
access.

### 5. Scripts are outside the unit-test surface — complexity requiring unit tests forces promotion to `src/`

Rule 3 gives workspace scripts _type-check_ coverage, but scripts are
deliberately **outside the unit-test surface**. This is strategy, not a gap.

**Trued 2026-08-04 — the surface is opt-in per workspace, not a blanket
"never".** This section previously asserted that the include globs "cover
`src/**` and `tests/**`, never `scripts/**` (nor `build-scripts/**` /
`runtime-only-scripts/**`)". Measured against the estate, that was false in
both directions:

| Directory                 | Actual coverage                                                                                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/**`              | never covered — the forcing function below governs, unchanged                                                                                                          |
| `runtime-only-scripts/**` | never covered, in **any** workspace                                                                                                                                    |
| `build-scripts/**`        | **covered where a workspace opts in** — `apps/oak-curriculum-mcp-streamable-http` (`.ts` and `.mjs`, plus `operations/**`) and `packages/core/build-metadata` (`.mjs`) |

Multiple workspaces carry test files under those directories, and the MCP app
alone collects a substantial suite from `build-scripts/`. A doctrine that says
"never" while those tests demonstrably run is not protecting the forcing
function — it is training readers to disbelieve the section.

The exclusion is a **forcing function**. A script is thin glue — orchestration
over already-checked library code. If a script grows complex enough to warrant
unit tests, that complexity _is_ the signal that its logic belongs in `src/` as
a properly-constrained module (typed, unit-tested, lint-covered, importable by
name), with the script reduced to a thin caller. The cure for "this script
needs tests" is **promote the logic into `src/`**, never "extend the test
surface into `scripts/`."

Consequences:

- A `*.test.ts` / `*.spec.ts` file appearing under a `scripts/` directory is
  itself a promote-to-`src/` signal, **not** a vitest-include wiring bug. Such
  a test does not run by design; it must not be "fixed" by widening the include
  globs. The same reading applies to a test found under `build-scripts/` in a
  workspace that has **not** opted that directory into its globs.
- **The `runtime-only-scripts/` structural exception (added 2026-08-04).** For
  a §4 file the promote-to-`src/` cure is _unavailable by construction_: the
  script must run before `pnpm install`, so it cannot import from `src/`, cannot
  be built, and cannot be reduced to a thin caller over a checked module. There
  is nothing to promote it to. The forcing function has no force here — it can
  only forbid, never redirect.

  So for `runtime-only-scripts/` files only: **the tests live in the workspace's
  `build-scripts/` directory, and that workspace opts `build-scripts/**/*.unit.test.mjs`
  into its vitest globs.** The script keeps the constrained directory that makes
  its pre-install nature visible; its tests keep a directory where they actually
  execute. Do **not** place them beside the script — `runtime-only-scripts/**` is
  covered by no workspace's globs, so a test there is silently inert.

  This exception is narrow by construction: it is available only to files that
  genuinely cannot be built or import a dependency. A script that _could_ be
  TypeScript does not qualify, and §4 already forbids it from living there.

- The vitest include globs are not widened to cover `scripts/**`. Widening them
  would defeat the forcing function and pull thin glue into the checked surface
  where it does not belong.
- Behaviour ordinary scripts depend on is verified by the `src/` modules they
  call (unit-tested there) or by the end-to-end gate that exercises the script
  — not by unit-testing the script in place.
- **Narrow runtime-only limit:** when genuine pre-install constraints make
  promotion to dependency-backed TypeScript impossible, the `.mjs` MAY export
  a small dependency-free, IO-free decision function whose inputs are explicit
  and whose result is returned. A named test-owner workspace MAY import that
  function through an existing `src/**` or `tests/**` unit-test surface. This
  does not widen Vitest globs, authorise production cross-boundary imports, or
  permit filesystem, environment, or process access in the tested unit. The
  executable IO and adoption path MUST have a CI-reachable smoke that invokes
  the exact shipped lifecycle command and proves refusal occurs before lockfile
  mutation. `@oaknational/agent-tools` is the named test and smoke owner for the
  repository-root package-manager guard.
- Existing `*.test.ts` files under `scripts/` are pre-existing promote-to-`src/`
  debt, addressed when the script is next touched substantively — not a reason
  to widen the include.

### 5a. Limit case: `agent-tools/scripts/` is dissolved

The `@oaknational/agent-tools` workspace has **no `scripts/` directory**. Every
executable it owns — the PreToolUse hook guards, the commit advisories, the CI
reporters, and the `validate-*` / `repo-check` gates — lives in `src/` as typed,
lint-covered, unit-tested modules, invoked through the stable
`pnpm agent-tools:<name>` namespace whose targets point at `src/`.

This is §5's forcing function taken to its conclusion, not a new rule. Those
executables had already accreted the signals §5 names — `*.test.ts` files
sitting unrun under `scripts/`, multi-function validators with real parsing
logic — so promotion was overdue. The promotion also closed a latent safety
gap: the Bash blocked-pattern hook guard shipped `*.test.ts` files that never
ran (scripts are outside the vitest surface) and carried complexity-cap
violations that were never linted; both surfaced and were fixed the moment the
guard moved into `src/`.

Consequences and boundaries:

- A workspace `scripts/` directory is not forbidden in general — §3 and §5 still
  govern any that exist — but in `agent-tools` its reappearance is a regression
  signal: substantial tooling belongs in `src/`.
- The shell wrapper formerly at `agent-tools/scripts/check-commit-message.sh`
  was **ported to TypeScript** under §3 (workspace scripts are `.ts`; shell is
  permitted only where it significantly reduces effort — see the shell-scope
  exception below), not relocated as shell.
- The `runtime-only-scripts/` category (§4) and the Husky `.sh` entry points
  (below) are unaffected — they remain recognised tiers in the workspaces that
  need them. Only `agent-tools/scripts/` is dissolved.

### Shell-scope exception (amended 2026-07-06)

As originally ratified, the only `.sh` exception was Husky's hook entry
points. The owner widened the scope on 2026-07-06: **shell is permitted
where it significantly reduces effort**. Husky's hook entry points
(`.husky/{pre-commit,commit-msg,pre-push}`) remain the canonical
instance — Husky requires shell-script entry points — and the hooks
delegate to workspace-owned package scripts wherever the work itself is
non-trivial.

The widening is a scope statement, not an invitation: substantial logic
still belongs in typed, tested TypeScript (§3, §5), and a shell script
that accretes parsing or branching logic carries the same
promotion-overdue signals §5 names. The agent-firing form of the full
source-language policy (TypeScript unless absolutely impractical;
required JS compiled from TS; ESM only, no CJS; this shell scope) is
[`.agent/rules/source-is-typescript-esm-only.md`](../../../.agent/rules/source-is-typescript-esm-only.md).

## Consequences

### Enforced

- **Code review** rejects any new workspace `package.json` that
  introduces `node ../../scripts/...`-style invocations.
- **Code review** rejects any new `.js` or `.mjs` script in a
  workspace `scripts/` or `build-scripts/` directory.
- `runtime-only-scripts/` directories are explicitly authorised per package
  project (the repository root or a workspace); new ones require ADR amendment
  with a documented pre-install constraint.
- The repository-root `runtime-only-scripts/` directory is authorised for the
  root `pnpm:devPreinstall` package-manager version guard described in §4.

### Carried forward

- **Test config coupling** — RESOLVED 2026-08-09: workspace config
  files importing root bases by relative path (`vitest.config.ts` →
  `../../../vitest.config.base.ts` and siblings) ARE subject to the
  same ban as workspace-to-root scripts. The bases moved into
  `@oaknational/workspace-config`, consumed via declared
  `workspace:*` dependencies, with the boundary enforced by the
  dependency-cruiser rules in `.dependency-cruiser.mjs` (owner ruling
  2026-08-10: dependency checks run on a dependency resolver) plus
  `validate-workspace-config-isolation` for the resolver-invisible
  legs. See
  `.agent/plans/delivery/workspace-config-isolation.plan.md` (which
  supersedes the config-architecture-standardisation pointer this
  entry previously carried).
- **`oak-eslint` build pattern**: this commit aligned `oak-eslint`
  to the repo-wide `tsup && tsc --emitDeclarationOnly --project
tsconfig.build.json` pattern. The choice of `tsup` for JS emit
  vs `tsc` for declarations is itself an open architectural
  question; this ADR records the alignment, not the underlying
  choice.

### Trade-offs

- Removing `baseUrl` is reversible if any future workspace introduces
  `paths` aliases under `moduleResolution: "bundler"`. The workspace
  would re-declare `baseUrl` locally; this ADR's repo-wide ban is
  therefore "no `baseUrl` at base AND no redundant per-workspace
  re-declaration", not "no workspace may ever have `baseUrl`".
- The `runtime-only-scripts/` exception is named, not deny-listed.
  A reviewer must verify that any new `runtime-only-scripts/`
  directory genuinely satisfies the pre-install constraint; the
  exception cannot be invoked merely because a script "doesn't need
  TypeScript".
- The all-TS rule means scripts that previously read as imperative
  one-liners now require type imports and (in some cases) explicit
  error narrowing. The cost is paid once at conversion time; the
  benefit accrues on every subsequent edit.

## Future Work

1. Resolve the `vitest.config.base.ts` coupling under the same
   architectural lens — DONE 2026-08-09; see Carried forward's
   resolution note and the History entry.
2. Extract the workspace-script-ban into a portable Practice-Core
   doctrine if a second repo adopting the practice surfaces the
   same pattern. Currently this ADR is local to this monorepo.
3. Consider linting the `node ../../scripts/` pattern via a
   workspace-aware ESLint rule (today the rule is enforced by
   review; a mechanical check would close the gap on rare misses).
4. Consider a mechanical check (lint rule or repo-validator) that flags a
   `*.test.ts` / `*.spec.ts` file appearing under `scripts/` (or
   `build-scripts/`) as a promote-to-`src/` signal. Today Rule 5 is enforced by
   review and the `vitest.config.base.ts` pointer comment; a mechanical check
   would fire at the moment of authorship, where two agents in one session each
   misread the deliberate exclusion as a wiring gap.

## History

- **2026-04-29** — Original adoption on branch `fix/build_issues`.
  Tasks #1–#8 of the migration plan landed Verdant Swaying Fern's
  session (mid-flight handoff with the working tree fully built but
  not yet committed). Verdant Regrowing Pollen's session split the
  working tree into the following five commits before authoring this
  ADR:

  | Commit     | Subject                                                                         | Scope                      |
  | ---------- | ------------------------------------------------------------------------------- | -------------------------- |
  | `a34f8402` | `chore(deps): bump typescript to ^6 and refresh devdep versions`                | dep bump + lock refresh    |
  | `d9018628` | `fix(build): align rootDir, baseUrl, and types with TypeScript 6`               | TS6 compatibility (Rule 1) |
  | `72bf1d90` | `refactor(arch): ban workspace-to-root scripts; introduce runtime-only-scripts` | Rules 2, 3, 4              |
  | `72c3fe89` | `chore(config): tsconfig audit cleanups`                                        | adjacent audit findings    |
  | `1f991a4b` | `chore(knip): un-export unused types; fix .mjs to .ts test imports`             | follow-on cleanup          |

  This ADR is the closing commit of the arc (the six-commit shape).
  The executable plan
  `archive/completed/typescript-6-migration-and-workspace-script-rules.plan.md`
  has been archived to `archive/completed/` alongside this ADR's
  authoring (see ADR-117's plan-lifecycle convention) — the work is
  complete and durable doctrine now lives in this ADR.

- **2026-05-29** — added Rule 5 (the test/unit-check-surface boundary). Two
  agents in one team session independently misread the deliberate exclusion of
  `scripts/**` from the vitest include globs as a "dead-test gap" and moved to
  widen the globs / run checks on scripts. The exclusion is a forcing function
  (a script complex enough to need tests is the signal to promote its logic into
  `src/`), not a gap. Rule 5 records the doctrine; a pointer comment on the
  `vitest.config.base.ts` include line makes it discoverable at the point of
  confusion; Future Work #4 notes a possible mechanical check. Captured per
  ADR-150's surprise pipeline on two-instance recurrence.

- **2026-08-04** — trued §5's coverage claim and added the
  `runtime-only-scripts/` structural exception (§4 reference tree, §5).
  Found while curing MCP-479: the Vercel `ignoreCommand` guard's extensive
  suite lived beside the script in `runtime-only-scripts/`, exactly as §4's
  canonical tree depicted — and had **never run once**, because no workspace's
  vitest globs cover that directory. The gate decides whether every production
  deploy proceeds.

  Checking the globs to fix it surfaced the second half: §5's claim that they
  "never" cover `build-scripts/**` was false in two workspaces
  (`apps/oak-curriculum-mcp-streamable-http`, `packages/core/build-metadata`),
  each collecting a substantial body of tests from that directory.

  Both halves are the same defect — an ADR asserting a configuration fact
  instead of deriving it, so the doc and the globs drifted apart without
  anything failing. §5's forcing function is untouched and still governs
  `scripts/**`; what changed is that the section now describes the estate that
  exists. The narrow exception is justified structurally rather than by
  precedent: a §4 file cannot import from `src/` or be built, so
  promote-to-`src/` — §5's only prescribed cure — does not exist for it, and a
  rule that can forbid but not redirect produces silently dead tests.

  Reviewer credit: Matt (the second code owner) rejected an earlier attempt to fix this by
  updating the `runtime-only-scripts/README.md` alone, on the grounds that a
  README cannot amend an accepted ADR. He was right, and the fuller defect only
  surfaced because the amendment was written where the rule actually lives.

- **2026-08-09** — the Carried-forward config-coupling question
  resolved: the root config bases (vitest, vitest e2e, tsup, and the
  no-network setup) moved into `@oaknational/workspace-config`,
  consumed via declared `workspace:*` dependencies and enforced by
  the dependency-cruiser boundary rules plus the
  `validate-workspace-config-isolation` validator's resolver-invisible
  legs (the enforcement split of the 2026-08-10 right-tool ruling). The
  §5 pointer comment on the vitest include globs moved with the base
  file into the package unchanged.

- **2026-07-06** — widened the shell-scope exception by owner directive: from
  "the only `.sh` exception is the Husky entry points" to "shell is permitted
  where it significantly reduces effort", Husky's hook entry points remaining
  the canonical instance. §"Pre-existing exception: Husky entry points" is
  retitled §"Shell-scope exception"; §5 promotion-overdue signals still govern
  shell scripts that accrete logic. The agent-firing companion rule
  `.agent/rules/source-is-typescript-esm-only.md` (TypeScript unless absolutely
  impractical; required JS compiled from TS; ESM only, no CJS; this shell
  scope) landed in the same change.

- **2026-08-03** — authorised the repository-root `runtime-only-scripts/`
  instance for the `pnpm:devPreinstall` version guard. Clarified that executable
  files use `.mjs` with optional `.d.mts` declarations, and that a pure exported
  decision may be tested from an existing workspace `src/` surface when §4's
  pre-install constraint makes promotion impossible. The shipped lifecycle
  remains covered by a standalone smoke that proves refusal before lockfile
  mutation.
