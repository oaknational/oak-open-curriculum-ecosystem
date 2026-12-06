# The Practice Skills Corpus

`.agent/skills/` is the Practice skills corpus (owner ruling,
2026-08-02): skills about creating this repository, its contents and
mechanisms, and enabling future mechanisms — not about the host's
product content (in OCE, pedagogy and curriculum content). The name
lands here in doctrine; the path stays `.agent/skills`.

Each skill's canonical form is its `SKILL-CANONICAL.md`; the platform
adapters under `.claude/skills/` and `.agents/skills/` are generated
by the `agent-tools` skills-adapter generator — edit canonicals,
never adapters. A new canonical starts from
[`skill-canonical-template.md`](skill-canonical-template.md), which holds the
template and the guidance for a skill's description, title, Applicability
section and body layout. Vendored external skills, where the host has any, live
only in the adapter tier, pinned by its `skills-lock.json`.

A skill that is not loaded, and waits on a decision to update it, bring it
back or remove it, sits in
[`../skills-under-assessment/`](../skills-under-assessment/README.md), which
has no adapters.

A document that several skills read, and that no one of them owns, sits in
[`references/`](references/), the shared references folder. It is the one
directory at this root that holds no skill:

- **What belongs there.** A document two or more skills load. A document one
  skill reads stays in that skill's own `references/` folder.
- **How a skill cites it.** By its path from the repository root, such as
  `.agent/skills/references/operating-procedure-skills.md`. The path is the same from a
  canonical and from its generated adapters.
- **What the tools do with it.** The adapter generator and the validators
  walk past it: its files are neither a skill nor an error. A
  `SKILL-CANONICAL.md` placed in it, or up to two levels below, is refused
  by the adapter generator, because no harness would load it.
- **What it does not do.** It is not copied into the adapters, and a
  document cited by its root path is not carried into a skill-evaluation
  plugin. Cite by root path, never by a relative link: the evaluation
  runner reads a relative link into any `references/` directory as a
  sibling skill's reference and would carry the file under the wrong name.
  A skill whose evaluations must read a shared document needs that
  carriage designed first.

The canonical definitions here group by concern (a family directory per
concern — cognition, change-custody, knowledge, orientation, planning,
specification, domain-craft, and so on);
the generated platform adapters stay flat. That is an owner decision
(2026-08-07, verbatim: "I want skills grouped by concern, at least in the
core skills definitions, the vendor specific projections can remain flat.
That is a user decision and I have made it, no debate required"): flat
listings optimise the adapter and runtime layer, and concern-grouping is
the discovery structure for the humans and agents navigating the corpus.

Where a new capability lands — in this corpus, another audience set,
or another lever entirely — is decided by
[the capability landing decision procedure](../rules/capability-landing-decision-procedure.md).

## Audience-set registry

One row per audience set. A capability that fits no existing set
does not stretch one: a new set lands deliberately, through the
landing procedure, as a new row here.

| Audience set | Audience | Home | Delivery mechanism |
| --- | --- | --- | --- |
| Practice skills corpus | agents and humans building this repository and its mechanisms | `.agent/skills/` | generated platform adapters (`.claude/skills/`, `.agents/skills/`) |
| Product skills (OCE: curriculum and teacher skills) | the host's users (OCE: teachers and other users of its curriculum content) | the host's plugin repository (OCE: oaknational/oak-ai-plugins, since 2026-10-21) | Claude and ChatGPT plugins |

Three corpora share the word "skills" and nothing else (owner, 2026-08-17:
"the current skills lane is ONLY about the Practice skills, it is not about
the user facing skills"): the Practice skills here in `.agent/skills`; the
user-facing product skills, where the host has them (OCE's Claude plugin — for
any Claude host, never "the Claude Code plugin", owner, 2026-09-17 — and its
ChatGPT and Codex package, built and released from oaknational/oak-ai-plugins
since 2026-10-21 and in this repository's history up to release v1.186.0), with
their own lane and owners; and third-party
vendor-managed skills installed by the host's vendored-skills installer (OCE's
`skills` script) into `.agents/skills` (the
`third-party-skills-require-security-review` rule governs them). Every lane
quantifier — "finish the skill work", "all Practice skills have evals" —
ranges over `.agent/skills` only; conflating any two mis-scopes sweeps,
evals, reviews and lane quantifiers, so when a path, a command or a PR says
"skills", resolve WHICH corpus before acting.
