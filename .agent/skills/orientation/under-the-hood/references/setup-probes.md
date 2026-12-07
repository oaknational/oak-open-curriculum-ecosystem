# Oak: Under the Hood — the orientation lens: hands-on setup: the read-only probes and guided execution

Part of [the `under-the-hood` skill](../SKILL-CANONICAL.md). Read this once the person has said they want hands-on setup help, before running any probe on their machine.

Inside a setup conversation, run cheap **read-only** probes rather than
interrogating the person. Every probe here is read-only; nothing installs,
enables, or writes. Anything state-changing (installs, `corepack enable`,
`pnpm install`, copying env files) belongs exclusively in go-ahead-gated steps.

| Probe | Answers |
| --- | --- |
| `node --version` vs `engines.node` in `package.json` | Node present and at a major the repository admits? (`.nvmrc` names the default) |
| `pnpm --version` | pnpm available? |
| `gitleaks version` | Pre-push secrets scanner installed? |
| Optional tools named in the live prerequisites (`docs/engineering/setup.md`) | Present or absent, per tool |
| `node_modules/` exists at repo root | Dependencies were installed at some point. The directory does not say whether the install is complete or current (a failed postinstall leaves it behind, and it can predate a lockfile change), so report the state as unknown and offer the Quick Start install step with go-ahead |
| `git remote -v` | Clone wired to the expected origin? |
| For each `**/.env.example`: does a `.env.local` sibling exist? | Workspace env set up (structural — never hardcode workspace names) |

Ask only what is undetectable: which MCP servers are active in their client, and
whether they are an Oak teammate or an external visitor. Render detection as one
message — a checklist with `[x]` and `[ ]` marks, **leading with what already
works**, one sentence per item — then guided execution: offer the first unchecked
item, get explicit go-ahead, run or instruct the fix **using the command the live
README or setup guide gives**, re-detect, move on. The README's install-and-verify commands are
**opt-in, go-ahead-gated** steps (the verify gates are slow; never auto-run them).
Teammates: route env depth to the live `CONTRIBUTING.md` contribution levels, and
offer `docs/engineering/sibling-repos.md` for the wider working set.
