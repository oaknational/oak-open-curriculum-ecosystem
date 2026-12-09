# Plan: a question for the owner at the design gate, and a drifted plan stack

Part of [the `plan` skill](../SKILL.md). Read this at steps 1 and 5 of Before Writing: before putting a question or options to the owner, and when "plan X" spans altitudes. Also before rewriting a plan stack that has drifted from the implementation.

**The lens test comes first.** Write each question down, then take it through the decision
lenses in order
([`principles.md` §Decision Lenses](../../../../.agent/directives/principles.md#decision-lenses--order-of-resolution)):
architectural excellence, strictness, the simpler form, the system changed, user value. The
first lens that decides the question governs, and the node records the answer with the lens
that gave it. A question goes to the owner when all five leave it open, or when it is his by
kind: product or feature scope, or an action on an organisation's account. A step that cannot
be undone is decided by the lenses like any other; running it is a separate matter, an
owner-run step whose card presents the command
([`owner-attention-at-action-moments`](../../../../.agent/rules/owner-attention-at-action-moments.md)).
A plan's "decisions awaited" list is read against this test one item at a time before the
plan is presented.

**Verdict-vs-menu discipline** (per
[`.agent/rules/present-verdicts-not-menus.md`](../../../../.agent/rules/present-verdicts-not-menus.md)):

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

**Altitude.** When "plan X" spans altitudes — the downstream product/strategy vs
synthesising our own plan estate; future strategy vs immediate executable work — surface
the altitude fork (or state the lighter/immediate verdict) BEFORE drafting; never default
to the heavier altitude, and never bake an open decision in as a load-bearing thesis. A
reviewer can validate a plan's facts but cannot catch a wrong altitude — the frame is the
owner's to set.

When the plan stack itself has drifted from the implementation, the first
artefact is a current-state audit against the live code, and the rewrite
is judged against it: a stack rewritten from its own claims inherits their
ambiguity (2026-03-09).
