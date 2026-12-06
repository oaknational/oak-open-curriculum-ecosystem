# Plan: the frontmatter contract

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when filling the node's frontmatter. Also when the plan awaits a decision from the owner.

## Frontmatter Contract (validator-enforced)

- `serves` — the node this plan serves (delivery plans name their
  strategic node; strategic nodes name the goal above them). Enumerate a
  strategic node's delivery plans by searching `serves:`, never by a
  hand-kept list.
- `impact_areas` — the product areas the plan changes, drawn from the
  closed, additive [registry](../../../../plans/impact-areas.md).
- `tickets` — optional visibility metadata, always (plan-node schema
  §2026-08-07 amendment: validity is repo-internal, never dependent on
  an external service). When the operator's tracker holds the work,
  name it as a thin pointer (ticket-first as working practice).
- `depends_on` — each dependency classified `blocking` or `beneficial`;
  for each `beneficial` dependency, the body states the minimum
  shippable shape without it.
A decision the plan awaits from the owner is a sentence in the plan's body
that names the decision. Before writing one, name the standing ruling, ADR or
lens that would resolve it; if one exists the plan carries the enforcement
story instead. Owner silence is never converted into a shipped decision.
