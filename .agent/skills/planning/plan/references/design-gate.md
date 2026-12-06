# Plan: a question for the owner at the design gate, and a drifted plan stack

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this at step 1 of Before Writing, which keeps no marker for it: before putting a question or options to the owner. Also before rewriting a plan stack that has drifted from the implementation.

**Verdict-vs-menu discipline** (per
[`.agent/rules/present-verdicts-not-menus.md`](../../../../rules/present-verdicts-not-menus.md)):

- *Unknown-to-agent design intent* — the agent has no strong basis
  for a verdict: surface 2–3 approaches with trade-offs via
  `AskUserQuestion`. One question at a time; this is the case the
  design gate, step 1 of Before Writing, is written for.
- *Agent has analysed and has a verdict* — present the verdict
  with cited evidence. Do not convert completed findings into a
  multiple-choice form. `AskUserQuestion` is for genuine permission
  gates and decisions only the owner can make, not for offloading
  synthesis the agent has already done. The diagnostic is: *could
  the agent rank these options by evidence already in context?* If
  yes, the quiz is evasion.

When the plan stack itself has drifted from the implementation, the first
artefact is a current-state audit against the live code, and the rewrite
is judged against it: a stack rewritten from its own claims inherits their
ambiguity (2026-03-09).
