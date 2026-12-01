---
fitness_line_target: 140
fitness_line_limit: 200
fitness_char_limit: 9000
fitness_line_length: 100
split_strategy: 'Keep this surface concise. Per-server detail belongs in the linked rule files (.agent/rules/) or vendor docs. Add a server only when it is part of the sanctioned working set; remove when retired.'
---

# MCP Servers for Contributors

The set of Model Context Protocol (MCP) servers a contributor working with an
AI coding agent (Claude Code, Cursor, Codex, Gemini CLI, Copilot, Windsurf)
should enable when working in this repository. The list is curated and
sanctioned at the team level; per-agent personal extras are out of scope.

This is the _contributor-facing_ MCP surface. The repository also publishes
its own MCP server for end users — see the
[HTTP MCP server workspace](../../apps/oak-curriculum-mcp-streamable-http/README.md).

## Sanctioned servers

The tracked `.claude/settings.json` enables the project's plugins. Enabling a plugin does not
install it: install each one you use once, with
`claude plugin install <plugin>@claude-plugins-official --scope project`. The rows below name the
plugin where one applies.

| Server                              | Purpose                                                                    | How to enable                                                                                                                                                                                                              |
| ----------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SonarQube**                       | Code quality and security scanning aligned with Oak's SonarQube project    | Install the plugin (`sonarqube@claude-plugins-official`), then `/sonarqube:sonar-integrate` (Claude Code) installs the CLI and integration; ask the team for the project access token                                      |
| **Vercel**                          | Deployments, environment variables, build logs for Oak-hosted apps         | Project-scoped Vercel MCP plugin, signed in to the Oak Vercel team. **The Vercel CLI is forbidden** — the project-scoped MCP is the only sanctioned path                                                                   |
| **Sentry (Oak Open Curriculum)**    | Sentry issues, events, releases, and Seer for the Open Curriculum projects | Install the plugin (`sentry@claude-plugins-official`), authenticate it against the Oak Sentry organisation; ask the team for org access. MCP server development uses `mcp-server-dev@claude-plugins-official` the same way |
| **GitHub**                          | PRs, issues, reviews, branches                                             | GitHub MCP plugin authenticated via `gh auth login`; works against the standard Oak GitHub access                                                                                                                          |
| **Linear**                          | Issue tracking: issues, projects, cycles, comments in the Oak workspace    | Install the plugin (`linear@claude-plugins-official`), then authenticate via `/mcp`                                                                                                                                        |
| **Oak local dev**                   | Local-dev introspection while a workspace dev server is running            | Runs alongside `pnpm dev` from the workspace; no extra credentials required                                                                                                                                                |
| **Oak National Academy public MCP** | Read-only Oak curriculum data via the public MCP server                    | No setup; available to any agent that supports MCP                                                                                                                                                                         |

## Vendor skills

The repository tracks its own Practice skills only. A skill that a vendor
publishes comes from that vendor's official plugin or connector, which each
contributor installs for themselves, so the vendor's updates reach it directly.

- **Clerk** (setup, CLI, Next.js patterns, testing, webhooks, organisations,
  custom UI): the Clerk connector for Claude, added from the connectors
  directory in Claude's settings. It brings the Clerk skills and the Clerk MCP
  server together.
- **Clerk Backend API requests**: the Clerk connector's MCP tools, with
  Clerk's API reference for anything they do not cover.
- **Skill authoring**: `skill-creator@claude-plugins-official`. This
  repository's own standard is the rule
  `.agent/rules/skill-naming-and-description-quality.md` and the template
  `.agent/skills/skill-canonical-template.md`.
- **MCP server and app development**: `mcp-server-dev@claude-plugins-official`,
  enabled by the tracked settings.
- **MCP server inspection**: MCPJam, which `pnpm install` provides
  (`pnpm exec mcpjam <command>`). Its companion `mcp-inspector` skill has no
  official plugin, so each contributor who wants it installs it at the machine
  level; [Setup](setup.md) gives both commands.

## Forbidden / out-of-scope tooling

- **Vercel CLI** — never use directly (`vercel`, `npx vercel`), for any
  purpose. The CLI carries full project authority and can take destructive
  actions across deployments and configuration; the project-scoped MCP
  plugin is the only sanctioned surface. If a Vercel-shaped task cannot be
  done via the MCP, surface that to the owner — never fall back to the CLI.

## Verifying setup

There is no single command that lists active MCP servers across all agent
platforms. Each agent surfaces them differently:

- **Claude Code**: `/mcp` lists active servers and their auth state
- **Cursor**: MCP settings panel
- **Codex / Gemini CLI / Copilot / Windsurf**: per-platform configuration files

If a tool call to a sanctioned server fails with an authentication error, the
first action is to re-authenticate that server, not to bypass it.

## When to update this document

Add a server when it becomes part of the sanctioned working set. Remove a
server when it is retired or replaced. Per-server _operational_ detail
(token rotation, troubleshooting, advanced flags) belongs in the relevant
rule file, vendor docs, or a dedicated runbook — not here.
