---
classification: situational
description: Every skill needs a semantically useful name, a title that is its name, and a description of at most 250 characters (400 with several declared modes) built for discovery and applicability (use-when and not-for), with right and wrong examples in the body's Applicability section — apply when creating, renaming, or editing any skill, its title or its description.
trigger: ceremony:skill-authoring — Creating/renaming/editing any skill or its description; vendoring gate
---

# Skill Naming and Description Quality

Every skill carries a semantically useful name, a title that is that
name, and a high-quality description. Name, description and body
together are optimised for three things: discovery, determining
applicability, and best-practice/bad-practice examples. Owner rule,
verbatim substance, 2026-08-02.

The description is not documentation garnish — it is the routing
surface. At summon time the harness shows the model nothing but names
and descriptions, so the description alone decides whether the right
skill fires and the wrong one stays quiet. A weak description is a
routing defect with the same standing as a broken link.

## Trigger

Fires whenever a skill is created, renamed, or its description edited
or reviewed — repo-authored canonicals first, and at the vendoring gate
for external skills (a vendored skill with an unusable description is
a routing defect to record, not silently accept).

## The bar

- **Name**: semantically useful — it says what the skill does or
  governs, not how it is implemented; lowercase-hyphen; matches its
  directory (the open Agent Skills convention the adapter tier
  emits to).
- **Title**: the canonical's one H1 is the skill's name, its hyphens
  written as spaces and each word capitalised, so a reader who knows
  the name knows the title. A word with an established written form
  keeps it (TSDoc, ADR, UI, SIF, ChatGPT). The title has no subtitle
  and no parenthesis.
- **Three optimisation targets**, two in the description and one in
  the body:
  1. **Discovery** (description) — the phrases a session would
     actually think when the skill applies (task words, trigger
     conditions, named surfaces), so the skill is findable at the
     moment of need.
  2. **Determining applicability** (description) — a use-when clause,
     and a not-for clause wherever a near-miss skill exists, naming
     that skill, so near-miss situations route away instead of
     misfiring.
  3. **Best-practice/bad-practice examples** (body) — the canonical's
     `## Applicability` section, directly under the title, holds the
     near-miss detail, what doing it right looks like and the named
     failure shapes of doing it wrong, so a reader calibrates on
     opening the skill.
- **A skill's description is at most 250 characters**, each Unicode
  code point counted once, on one line. The listing a session carries
  has one budget for every skill it lists, and a platform shortens or
  drops descriptions when the listing is over it, so a description
  earns its place by routing and nothing else. The template and its
  guidance are `.agent/skills/skill-canonical-template.md`.
- **A skill's canonical file has fewer than 500 lines and a body of at
  most 14,000 characters, and every skill has evals.** The template
  states both limits, what counts towards them and what "has evals"
  means.
- **A skill with several modes may run to 400 characters.** Such a
  skill answers several distinct requests, each by its own reference
  file, and one description has to route them all. It declares the
  files in its frontmatter as `metadata.modes`: the path of each mode's
  file, a Markdown file under the skill's `references/` folder, written
  relative to the skill's directory and separated by spaces. The
  skill-form validator gives the longer bound only where two or more
  different files are declared and each one exists. Declare
  modes only where the body sends a request to exactly one of those
  files; reference files a skill reads together are not modes.

## Scope: all three lever corpora (owner rulings, 2026-08-02)

The contract binds SKILLS, RULES, and SUBAGENTS alike — "they are all
aspects of an underlying descriptive framework" (owner verbatim).
Every agentic lever exposes a name and a description to the one
constant consumer, the what-applies-now routing decision: a rule's
declared description and trigger (rendered into RULES_INDEX and its
platform adapters), and
a subagent's description (the high-stakes case — proactive
auto-dispatch clauses fire from it), are routing surfaces exactly as
a skill description is. All carry the same three optimisation
targets. A rule's and a sub-agent's description hold all three
within the bounds their own standards set; the 250 and 400-character bounds
and the Applicability section are a skill's. The corpus-wide rule-description backfill sequences AFTER
the owner ratifies the core/situational reclassification sweep, so
descriptions are written once against final classes; description
collision measurement runs as a UNION across all three corpora (one
router reads them all), in the commissioned evals pilot's scope.

## Application

- New skills and renames meet the bar at landing (the landing
  decision procedure checks it).
- The existing corpus converges by deliberate backfill, worst-first
  by routing traffic — not by drive-by edits: description changes are
  routing changes and get reviewed as such.
- Measurement: trigger-evaluation suites (the commissioned evals
  pilot) are how description quality is scored against reality;
  until they exist, review is the check.
