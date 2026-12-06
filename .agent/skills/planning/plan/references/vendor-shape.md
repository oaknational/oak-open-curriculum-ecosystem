# Plan: a vendor integration, and a solution shape under friction

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this before committing a plan that integrates with a vendor. Also when an ADR names commands or argv shapes, and when a third signal fires against the solution's shape.

## Build-vs-Buy Before Build-Shape

Before committing a plan that integrates with a vendor (Sentry, Vercel,
Clerk, etc.), answer first: **which first-party integrations does the
vendor ship (plugin, SDK, managed flow, official GitHub Action), and why
are we not choosing one of them?** Name the vendor's first-party
ecosystem explicitly in the plan. Build-vs-buy is a different question
from build-shape and must be answered first — once the plan is weighing
bespoke shapes, the cheapest option has already been lost.

Two companion disciplines:

- **ADR intent-vs-implementation audit.** An ADR that names specific
  CLI commands, argv shapes, or per-step error postures is
  implementation spec in ADR form, foreclosing alternatives without
  evaluating them. ADRs state WHAT outcome the vendor must reach; HOW
  belongs in the plan.
- **Friction ratchet — stop the line at three.** Count signals against
  the solution *shape* (not against individual tactics): a lint
  size/complexity cap, a dependency cycle, a reviewer finding that
  requires more code, an ADR amendment to match implementation, a
  vendor-rule exception. When three or more have fired, the next
  response is a shape-reconsideration pause, never another tactical
  fix. Sunk-cost detector phrases in your own reasoning — "we'd have
  to throw away…", "the current implementation is valuable because
  it's tested" — are paid costs, not reasons to continue; future
  maintenance cost is the only cost that matters.
