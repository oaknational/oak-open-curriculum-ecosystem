---
fitness_line_target: 400
fitness_line_limit: 525
fitness_char_limit: 31500
fitness_line_length: 100
split_strategy: 'Extract detailed sections to docs/engineering/ or governance docs; keep contributor workflow here'
---

# Contributing to Oak Open Curriculum Ecosystem

This guide is for Oak team members contributing to the repository. If you
are an external reader, you are welcome to read, fork, and learn from the
code under the MIT licence. We are not currently accepting external
contributions (pull requests, issues, or feature requests), but this may
change — watch the repository for updates. If you find a security issue,
please follow our [security policy](SECURITY.md).

## Code of Conduct

By participating in this project, you agree to abide by our
[Code of Conduct](CODE_OF_CONDUCT.md).

## Working with AI Coding Agents

**Start with [Working with this Repo for Devs](docs/engineering/working-with-this-repo-for-devs.md)**
— the practical guide: how you direct the work, what the agents do around you, and what
keeps the quality honest. The rest of this section covers what sits underneath it:
AGENT.md and the per-platform entry files.

This repository is designed to be worked on with AI coding agents
alongside humans. The agent-facing rules, sub-agent reviewers, skills,
and the wider system that governs how the codebase is built and
reviewed — **the Practice**, a self-reinforcing system of principles,
structures, specialist reviewers, and tooling — are all rooted in
[`.agent/directives/AGENT.md`](.agent/directives/AGENT.md). AGENT.md is
the shared entry target for every supported agent surface:

- [`AGENTS.md`](AGENTS.md) — Codex and the generic AGENTS.md contract
- [`CLAUDE.md`](CLAUDE.md) — Claude Code
- [`GEMINI.md`](GEMINI.md) — Gemini CLI
- [`skills.md`](skills.md) —
  [Linear coding sessions](https://linear.app/docs/coding-sessions) (used as
  delegated-session guidance), and any other platform that reads a repo-root
  `skills.md`
- [`.github/copilot-instructions.md`](.github/copilot-instructions.md) — GitHub Copilot
- [`.windsurf/rules/generalrules.md`](.windsurf/rules/generalrules.md) — Windsurf
- [`.cursor/rules/read-agent-md.mdc`](.cursor/rules/read-agent-md.mdc) — Cursor

If you are collaborating with an agent on a contribution — or want to
understand the constraints they operate under — read AGENT.md first; it
indexes the principles, sub-agent reviewers, ADRs, and quality gates
that apply equally to humans and agents. For the wider Practice, see
[Practice Core](.agent/practice-core/index.md) (portable definition)
and [Practice Index](.agent/practice-index.md) (this repository's
local bridge).

### Working with Claude Code (and other AI coding agents)

Oak teammates whose primary AI coding tool is Claude Code (or Cursor, Codex,
Gemini CLI, Copilot, Windsurf) start with two additional surfaces:

- [MCP servers for contributors](docs/engineering/mcp-servers-for-contributors.md) —
  the sanctioned MCP set; note that the Vercel CLI is forbidden, all Vercel
  work goes through the project-scoped Vercel MCP plugin
- [Sibling repositories](docs/engineering/sibling-repos.md) — related Oak
  repos a teammate may need to clone

**New to the repository?** Open your first agent session with
`/oak-under-the-hood` — the orientation lens discerns whether you want a specific
answer, an overview, or a guided walk that can set up your machine, and meets
you where you are.

**New to working with AI agents at all?** There is a short, portable
[`working-with-agentic-ai` primer](.agent/skills-under-assessment/orientation/working-with-agentic-ai/SKILL-CANONICAL.md) that gives footing before any of this
repository's specifics — read it first, then come back. Working here does not
require the fullest agentic delegation: the Practice _enables_ directing a team
of agents through a structured process, but human-led work with an assistant
close to every change is equally supported. You choose the way of working by
context.

The team's skill and command vocabulary lives under
[`.agent/skills/`](.agent/skills/) (canonical) with platform adapters under
[`.claude/skills/`](.claude/skills/) and equivalents for other agents. Open
every session with the platform adapter for a start-right skill and close
it with the platform adapter for `oak-checkpoint`. The docs index keeps
the current platform invocation forms in
[`docs/README.md`](docs/README.md#getting-started).

## Where the documentation lives

Most of what you need as a contributor is grouped by section under
[`docs/`](docs/README.md):

- [Foundation](docs/foundation/README.md) — mission and how the
  agentic engineering system works
- [Governance](docs/governance/README.md) —
  [Development Practice](docs/governance/development-practice.md),
  TypeScript, testing, accessibility, and security standards
- [Architecture](docs/architecture/README.md) — the OpenAPI
  pipeline, provider system, and the
  [ADR index](docs/architecture/architectural-decisions/README.md)
  (the architectural source of truth)
- [Design](docs/design/README.md) — the
  [Design Decision Record](docs/design/README.md) corpus for the
  design system as a designed artefact
- [Engineering](docs/engineering/README.md) — workflow, tooling,
  extension points
- [Operations](docs/operations/README.md) — environment variables,
  troubleshooting
- [Domain](docs/domain/README.md) — curriculum data structure and
  variances

## Architecture Guidelines

Architectural Decision Records (ADRs) define how the system should
work and are the architectural source of truth. These foundational
ADRs define the constraints you must follow when contributing — all
code generation, types, and validation flow from the OpenAPI schema:

- [ADR-029](docs/architecture/architectural-decisions/029-no-manual-api-data.md)
  — No manual API data structures
- [ADR-030](docs/architecture/architectural-decisions/030-sdk-single-source-truth.md)
  — SDK as single source of truth
- [ADR-031](docs/architecture/architectural-decisions/031-generation-time-extraction.md)
  — Generation-time extraction
- [ADR-048](docs/architecture/architectural-decisions/048-shared-parse-schema-helper.md)
  — Shared parsing helper pattern

See the [ADR index](docs/architecture/architectural-decisions/) for the full list.

### The Generation-First Principle

This repository is fundamentally about **code generation from OpenAPI schemas**.

**DO**:

- Add new features by extending the OpenAPI schema (upstream)
- Improve generation scripts in `packages/sdks/oak-sdk-codegen/code-generation/`
- Import types and validators from the generated SDK
- Test that `pnpm sdk-codegen` updates everything correctly
- Use shared validation helpers (`parseSchema`, `parseWithCurriculumSchema`, etc.)

**DON'T**:

- Manually define API types or response shapes
- Create custom validators for API data
- Hand-write MCP tool definitions
- Use type assertions (`as`) or `any` types
- Duplicate schema knowledge across workspaces
- Edit files in `src/types/generated/` directories
- Re-validate or re-parse in runtime code (use generated helpers)
- Widen types or add fallbacks for "missing" descriptors

> **Critical**: Read [Schema-First Execution
> Directive](.agent/directives/schema-first-execution.md) before
> working on MCP tool execution, argument validation, or response
> handling. All runtime behaviour must flow from generated
> artefacts.

### Layer Boundaries

The architecture flows in one direction: **OpenAPI -> Generation -> Runtime**

1. **OpenAPI Schema** (single source of truth, external)
2. **SDK Generation** (`code-generation/` scripts)
3. **Generated Artefacts** (`src/types/generated/`) — DO NOT EDIT
4. **Runtime Applications** (MCP servers, search app, admin tools)
5. **Core Infrastructure** (`packages/core/`)
6. **Infrastructure Libraries** (`packages/libs/`)

For practical guidance on adding new MCP tools, search indices, SDK
helpers, and core packages, see the
[Extension Points Guide](docs/engineering/extending.md).

---

Before making changes, follow the install and verify steps in the
[root README Quick Start](README.md#quick-start).

### Prerequisites

1. **Node.js 24.x**
2. **pnpm**
3. **bash 5.2 or later**: the repository's bash scripts, the shellcheck
   installer among them, stop on an older bash with install advice. See the
   [setup guide](docs/engineering/setup.md#prerequisites).
4. Service credentials for the areas you are touching (Oak Curriculum API keys,
   Elasticsearch Serverless API keys). See workspace READMEs for details.
5. Some scripts require additional external tools (`bun`, `jq`, `lsof`) that are
   not managed via `package.json`. See the [setup guide](docs/engineering/setup.md#prerequisites).
   Scripts that require these commands emit installation instructions when they
   are missing.

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/oaknational/oak-open-curriculum-ecosystem.git
   cd oak-open-curriculum-ecosystem
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Check the pinned shellcheck, which the commit hooks, `pnpm lint` and
   `pnpm check` run. `pnpm install` puts it in the ignored `.tools/bin`; if the
   install warned that it could not, run the installer yourself (it does
   nothing when the pinned version is already there):

   ```bash
   .agent/setup/install-shellcheck.sh
   ```

4. Set up environment (skip for Level 1 contributions — no env vars needed):

   ```bash
   # HTTP MCP server
   cp apps/oak-curriculum-mcp-streamable-http/.env.example \
     apps/oak-curriculum-mcp-streamable-http/.env.local

   # Search CLI
   cp apps/oak-search-cli/.env.example apps/oak-search-cli/.env.local

   # Populate OAK_API_KEY in the workspace .env.local you will use
   ```

   Workspace `.env` and `.env.local` files are local-only, untracked files.
   Real credentials should never be added to source control.
   Keep workspace `.env.example` files as placeholders only; do not copy
   secrets into them.

5. Run tests to verify setup:

   ```bash
   pnpm test
   ```

### Contribution Levels

We support different contribution paths depending on your setup time and
access to services:

#### Level 1: Code-Only Contributions (0 minutes setup)

**No environment variables required!**

You can contribute immediately by:

- Fixing TypeScript errors
- Adding/improving unit tests
- Refactoring pure functions
- Updating documentation
- Reviewing pull requests
- Improving generation scripts in `code-generation/`

```bash
pnpm install
.agent/setup/install-shellcheck.sh  # The pinned shellcheck the commit hooks run
pnpm test           # All unit tests run without API keys
pnpm type-check     # Type checking works without env vars
pnpm lint:fix       # Linting works without env vars
pnpm build          # SDK and libraries build without env vars
```

#### Level 2: Integration Development (10-15 minutes setup)

**Requires**: `OAK_API_KEY`, `ELASTICSEARCH_URL`, and
`ELASTICSEARCH_API_KEY` for the canonical HTTP MCP server workspace.

With an API key, you can:

- Run the canonical HTTP MCP server locally
- Test SDK integrations
- Run most integration tests
- Work on application features

```bash
# HTTP MCP server
cp apps/oak-curriculum-mcp-streamable-http/.env.example \
  apps/oak-curriculum-mcp-streamable-http/.env.local

# Edit apps/oak-curriculum-mcp-streamable-http/.env.local and add:
# OAK_API_KEY=your_key_here
# ELASTICSEARCH_URL=https://your-es-endpoint
# ELASTICSEARCH_API_KEY=your_es_api_key
pnpm -C apps/oak-curriculum-mcp-streamable-http dev
```

Get your Oak API key from the public form:
<https://open-api.thenational.academy/docs/about-oaks-api/api-keys>

#### Level 3: Full Stack Development (1-2 hours setup)

**Requires: Multiple service credentials**

For live search functionality and OAuth-backed local HTTP MCP work (E2E tests
use mocks and DI — no real credentials needed; see
[Build System](docs/engineering/build-system.md)):

- `OAK_API_KEY` — Curriculum API (workspace `.env.local`)
- `ELASTICSEARCH_URL` + `ELASTICSEARCH_API_KEY` — Search indices
  (workspace `.env.local`)
- `CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` — OAuth-backed local HTTP MCP
  work (HTTP MCP server workspace `.env.local`)
- `SEARCH_API_KEY` — Search admin endpoints (`apps/oak-search-cli/.env.local`)

See [environment variables guide](docs/operations/environment-variables.md) and
workspace READMEs for detailed setup instructions.

## Development Process

For the complete development lifecycle — branching, TDD, quality
gates, CI, AI review, human review, merge, and release — see the
[Development Workflow](docs/engineering/workflow.md). For how merges
are protected, who needs the merge bot (bypass-capable credentials
only — for everyone else it is optional by design), and how to set
one up, see [The merge bot](docs/engineering/merge-bot.md).

### 1. Create a Feature Branch

```bash
git switch -c feat/your-feature-name
# or
git switch -c fix/bug-description
```

### 2. Follow TDD Approach

1. **Write tests first**:
   - Unit tests for pure functions
   - Integration tests for component interactions
   - Follow existing test patterns

2. **Implement minimal code** to pass tests

3. **Refactor** for clarity and performance

### 3. Run Quality Gates

Before committing, run the comprehensive quality gate:

```bash
pnpm check    # Canonical full verification gate — every check in order; the root
              # package.json `check` script is the authoritative step list
```

This single command runs every quality gate in the correct order. If it
fails and you need to isolate the issue, run the individual steps:

```bash
pnpm build                    # Build all workspaces
pnpm type-check               # Check types
pnpm lint                     # Lint code (verify only)
pnpm format-check:root        # Check formatting (verify only)
pnpm markdownlint-check:root  # Check Markdown (verify only)
pnpm test                     # Run tests
pnpm secrets:scan:all         # Secret scan (branches + tags + full history)
```

Repair what they report with `pnpm fix`, then run `pnpm check` again.

Pre-push hook also runs the secret scan; pushes are blocked if secrets are
detected.

### 4. Commit Your Changes

Use conventional commit format:

```bash
git status --short
git add -- path/to/changed-file another/path
git commit -m "feat: add new search filter option"
# or
git commit -m "fix: handle empty database queries"
```

Commit types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, semicolons, etc)
- `refactor`: Code refactoring
- `test`: Add/update tests
- `chore`: Maintenance tasks

### 5. Push and Create PR

```bash
git push origin feat/your-feature-name
```

If you hit a push failure due to missing `gitleaks`, install it first:

- `brew install gitleaks` (macOS)
- the pinned release, as in the
  [setup guide](docs/engineering/setup.md#windows-via-wsl) (Debian, Ubuntu and WSL)
- the `gitleaks` binary from its
  [GitHub release](https://github.com/gitleaks/gitleaks/releases), unpacked into
  `/usr/local/bin` (other Linux)

The secret scan runs `gitleaks` by absolute path, never from `PATH`, and accepts
it only at `/opt/homebrew/bin`, `/usr/local/bin` or `/usr/bin`. If yours is
installed anywhere else (for example by `go install`, in `~/go/bin`, or by
Linuxbrew), symlink it into one of those paths.

Then create a Pull Request on GitHub.

## Pull Request Guidelines

### Linear Issue and PR Title

For ordinary contributor-authored work, select or create the Linear issue before
opening a pull request. Start the PR title with the exact, uppercase issue ID,
then add a conventional-commit-style summary:

- `MCP-123: feat(search): add database pagination support`
- `MCP-456: fix(security): correct email scrubbing regex`

The issue ID must be the first text in the title. Linear can link a pull request
when the issue ID appears in its branch name, title, or description; the title
prefix is this repository's consistent convention. The remainder of the title
keeps the change type, optional scope, and concise summary visible to reviewers.

In the PR description, add one of these on its own line:

- `Fixes MCP-123` when merging the PR completes the issue
- `References MCP-123` when the issue must remain open after merge

The description keyword both creates a link and makes the intended issue
lifecycle explicit. For a PR that covers multiple issues, put the primary issue
in the title and list every closing or non-closing relationship in the
description. Automated dependency and release PRs may omit the issue prefix.
Any other intentionally untracked exception must explain why in the template's
Linear section. See [Linear's GitHub integration
documentation](https://linear.app/docs/github-integration) for the integration
behaviour.

### PR Description

Use the repository template as a reviewer-facing account of the change. Include:

1. **Linear** — Closing, non-closing, or justified untracked relationship
2. **Summary** — Coherent outcome, not a file list
3. **Why** — Problem, impact, and motivation
4. **Review focus** — Decisions, assumptions, and high-risk areas
5. **Scope** — What is deliberately in and out
6. **Validation** — Reproducible evidence for the final diff
7. **Risks and rollout** — Compatibility, migration, monitoring, rollback, or follow-up notes

### PR Checklist

- [ ] The title and description express the correct Linear relationship
- [ ] Validation evidence reflects the final diff
- [ ] Required quality gates pass (`pnpm check` is the canonical full local gate)
- [ ] Tests cover changed behaviour, or the PR explains why they are not applicable
- [ ] Documentation is updated where behaviour, interfaces, or workflows changed
- [ ] An ADR is added or updated for architectural decisions
- [ ] No secrets, credentials, or sensitive data are included

## Code Standards

- **British English** — Use British spelling, grammar, and date formats
  throughout documentation, comments, commit messages, and PR descriptions.
- **Commit messages** — Commitlint enforces conventional commit format:
  - `subject-case`: subject line must start with a lowercase type prefix
    (e.g. `fix(scope): description`). Uppercase acronyms like `ADR-130`
    are rejected — use descriptive lowercase instead.
  - `body-max-line-length`: body lines must stay under 100 characters.

For full TypeScript, ESM, testing, and error handling standards, see:

- [Practice Core](.agent/practice-core/index.md) — portable practice system
  (principles, patterns, propagation) that governs how the rules below are
  authored and reviewed
- [Practice Index (this repo)](.agent/practice-index.md) — local bridge from
  Practice Core into this repository's live surfaces
- [TypeScript Practice](docs/governance/typescript-practice.md) — type safety,
  no `any`, no assertions, validation at boundaries
- [Development Practice](docs/governance/development-practice.md) — functions,
  testing, error handling, ESM conventions
- [Testing Strategy](.agent/directives/testing-strategy.md) — TDD approach at
  all levels
- [Accessibility Practice](docs/governance/accessibility-practice.md) — WCAG 2.2
  AA compliance, Playwright + axe-core testing
- [Design Token Practice](docs/governance/design-token-practice.md) — DTCG
  three-tier model, contrast validation, CSS output
- [MCP App Styling](docs/governance/mcp-app-styling.md) — CSS custom properties,
  host integration, font loading, CSP

## Testing Your Changes

### Unit Tests

```bash
pnpm test -- scrubbing
# Runs only scrubbing tests
```

### Widget Tests

```bash
pnpm test:widget         # Unit + integration tests
pnpm test:widget:ui      # Playwright visual (light + dark themes)
pnpm test:widget:a11y    # Playwright axe-core WCAG 2.2 AA gate
```

### E2E Tests

```bash
pnpm test:e2e
# Uses mocks and DI — no real API keys required
```

### Test with Claude

```bash
pnpm build
pnpm -C apps/oak-curriculum-mcp-streamable-http dev
# In another terminal, add the MCP server to Claude Desktop
```

## Common Issues

See the [Troubleshooting Guide](docs/operations/troubleshooting.md) for
detailed solutions. Quick fixes:

- **Build fails** — check Node.js version (24.x required); clear with
  `rm -rf node_modules && pnpm install`
- **Type errors** — use generated SDK types, not manual definitions; no `any`
  or `as`
- **Test failures** — ensure test fakes match SDK types exactly
- **`lint:shell` cannot run the pinned shellcheck** — run
  `.agent/setup/install-shellcheck.sh` in that checkout; each linked worktree
  has its own `.tools/bin`

## Release Process

Semantic-release handles automated releases: PRs merged to `main` trigger
version bumps and GitHub releases based on commit types. No package is
published to a registry today (`npmPublish: false` in `.releaserc.mjs`); see
[Release and Publishing](docs/engineering/release-and-publishing.md) for the
present state and the publish mechanism that will change it.

## Security

If you find a security issue, see the [security policy](SECURITY.md).
