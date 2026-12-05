# Oak: Under the Hood — the orientation lens: the document map: which source holds which topic

Part of [the `under-the-hood` skill](../SKILL-CANONICAL.md). Read this when you are about to read or cite a source document and need to know which one holds the topic.

## The document map (topic → source)

Each row pairs a source document with what it holds for the lens. Paths are
relative to the repository root; the two Oak-org rows are public web pages.

Oak-the-organisation's mission, impact, and strategy are **framing context**
(and deeper material on interest), not the primary subject. Oak states its own
position: when someone asks about it, the answer is sourced from Oak's public
website — the Oak-org rows below cite the pages — never from this repo's own
docs, and never from memory.

| Source document | What it holds for the lens |
| --- | --- |
| `README.md` | Routes by what the reader wants, status, what is here, Quick Start (install and verify) |
| `docs/engineering/setup.md` | Prerequisites, the Windows (via WSL) path, key commands |
| `docs/architecture/README.md` §Architectural invariants | The six ADR-backed invariants that make the repo distinctive (each links its authoritative doc, which wins) — the single source; never restate them |
| `VISION.md` (repo root) | What we're changing, why it matters, and the map to how |
| `CONTRIBUTING.md` | Contributor flow, contribution levels, external-contribution posture |
| `CONTRIBUTING.md` §Working with AI Coding Agents | How to start, steer, and close agent sessions; the skill vocabulary |
| `docs/engineering/working-with-this-repo-for-devs.md` | The practical dev guide — how you direct the work, what the agents do around you, and what keeps the quality honest |
| `docs/README.md` | Documentation index and start paths |
| `docs/domain/curriculum-guide.md` | Curriculum structure in plain language |
| `.agent/reports/README.md` | Reports index — resolve the newest progress report here; never assume a remembered filename is the latest, and **filter by the `oak-ecosystem-progress-*` family** — the index also carries audits and engineering reports |
| `.agent/plans/README.md` and `.agent/plans/strategic/` | The planning estate — how plans are structured, and the strategic outcomes the work is aimed at |
| `README.md` §How it's built and `docs/foundation/agentic-engineering-system.md` | The Practice: how agent-first work happens without compromising quality or safety |
| `.agent/HUMANS.md` | What the `.agent/` estate is, for human readers |
| `docs/governance/README.md` | Governance orientation — why the guardrail volume exists |
| `docs/engineering/mcp-servers-for-contributors.md` | Sanctioned MCP set (teammates) |
| `docs/engineering/sibling-repos.md` | Repos a teammate may clone alongside (teammates) |
| `docs/architecture/README.md`, the SDK READMEs (`packages/sdks/oak-curriculum-sdk`, `packages/sdks/oak-search-sdk`) and the graph packages (`packages/core/graph-core`, `packages/sdks/graph-corpus-sdk`) | The data and technical architecture — SDK, graph stack, semantic search — for engineers, integrators, and data analysts/scientists |
| `VISION.md`, `ATTRIBUTION.md`, `LICENCE-DATA.md`, ADR-157, and `docs/governance/DATA-SOURCES.md` | Intended impact and data-source provenance/governance, for education and product experts — name the sources and their licences; never describe curriculum content |
| **Oak-org (public site only, always fetched):** `https://www.thenational.academy/about-us/who-we-are` | Oak's official positioning and pillars — **framing context** for why this repo matters; relay what Oak officially says, never this repo's own derivation |
| **Oak-org (public site only):** `https://www.thenational.academy/about-us/meet-the-team#documents` and the documents it links (Oak's strategy, the annual plan, the impact evaluations) | Oak's official strategy, impact, and measurement — **on-interest depth**; cite and relay the official wording. **Text only — never a person's name** (`meet-the-team` is a navigational URL, not a source to quote people from) |
