---
pdr_kind: governance
---

# PDR-038: Stated Principles Require Structural Enforcement

**Status**: Accepted
**Date**: 2026-04-30
**Related**:
[PDR-036](PDR-036-friction-as-structural-finding.md)
(friction-as-structural-finding — when justification prose grows, the
categorisation is incomplete; this PDR is the enforcement-side
companion: stated principles without enforcement surfaces are also
incomplete);
[PDR-039](PDR-039-external-findings-reveal-local-detection-gaps.md)
(external-system findings as signals of local detection gaps — sibling
PDR addressing the response-time discipline);
the host's self-reinforcing-improvement-loop concept (see
practice-index Concept ↔ ADR map) — the self-referential property:
the system that names a class of bug will eventually catch its own
author.

## Context

A principle named in a host's `principles.md`, a directive, an ADR,
or a PDR is a stated intention. Without a structural enforcement
surface — a rule file, a validator script, an ESLint rule, a type
guard, schema validation, a CI gate — the principle relies on every
contributor remembering it at the moment of authorship. Memory is
unreliable; the principle eventually catches its own author.

Empirical instances from the originating repo (host-local
identifiers omitted from this portable record; see the host repo's
commit history and the practice-index Rules section for the worked
mappings):

- **No-absolute-paths principle** (months-stable) caught its own
  author when an active pattern-library file was found containing
  reference-style markdown links pointing into a per-user
  platform-cache directory that does not exist for any other
  contributor and hardcoded the original author's username. The
  principle was sharpened to "no machine-local paths" and
  operationalised via a `no-machine-local-paths` rule with thin
  platform adapters and an entry in the host's rules index. The
  structural surface is what closed the loop. (The rule file has
  since graduated — 2026-08-02 — its teaching substance into the
  host's principles and safety governance docs; the validator and
  write hook remain the structural surface.)
- **Gate-off-fix-gate-on** was named in plan prose for weeks before
  an owner-directed graduation elevated it from pattern-candidate
  to anti-pattern doctrine, with a `never-disable-checks` rule
  (host-local; bridged via the practice-index Rules section) plus a
  `principles.md` §Code Quality amendment closing the gap.
- **Validation-scripts-are-not-tests** was named in the host's
  testing-strategy directive as a single paragraph and was bypassed
  during a PR closure when an integration test of repo state was
  authored alongside five sibling drift instances. The structural
  surface (a worked example in the host's testing-TDD-recipes
  document under §Validator Script vs Integration Test) was added
  to close the gap.

The cross-instance shape: stated principles are necessary but not
sufficient. The mechanical enforcement surface — a rule, a validator,
a lint rule, a type guard, a schema check — is what makes a principle
robust under cognitive pressure (recipe momentum, deadline pressure,
context blindness).

## Decision

**A principle stated as prose in `principles.md`, a directive, an ADR,
or a PDR MUST be paired with a structural enforcement surface — a
rule, a validator, a lint rule, a type guard, schema validation, a CI
gate, or an equivalent mechanical check — within the same arc of
work, or recorded as a deliberate exception in the
Pending-Graduations Register with a named trigger for closing the
gap.**

The discipline has three concrete moves:

1. **Pair principle with surface at authoring time.** When stating a
   principle, name the enforcement surface in the same edit. If no
   suitable surface exists, name the candidate (a new rule file, a
   new validator script, a new ESLint rule, a schema constraint).
2. **Close the gap structurally.** Authoring the rule file or
   validator is the work; the prose paragraph alone is not. The arc
   of work that names the principle either closes the gap or
   explicitly defers the closing with a trigger.
3. **Record the deferral honestly.** When closing the gap is
   genuinely out of scope for the current arc, record the principle
   as a `pending` candidate in the Pending-Graduations Register with
   `trigger: second instance OR owner direction`, the candidate
   enforcement surface named, and the principle text quoted so the
   register entry is self-contained.

## Consequences

- **Reviewer agents and consolidation passes gain a new question.**
  When a principle is stated in prose, the reviewer should ask: "what
  is the enforcement surface, and does it exist yet?" Missing
  surfaces become candidate work items.
- **Authorship time is the cheapest gap-closing time.** The cost of
  authoring the rule file alongside the principle is small. The cost
  of closing the gap after the principle has caught its own author is
  larger (the principle must now be sharpened *plus* enforced; two
  edits instead of one).
- **The host's rules index evolves alongside principles.** Each
  new rule file added under this discipline updates the host's rules
  index so the enforcement surface is discoverable.
- **Pending register entries get a stricter shape.** Bare "PDR
  candidate" entries are not self-contained — the candidate
  enforcement surface must be named (e.g. "trigger: second instance;
  surface: a host-local rule file under the host's canonical rules
  path").

## Implementation Notes

The principle is recursive: this PDR is a stated principle. Its
enforcement surface is the host's `consolidate-docs` graduation
scan step (which already asks "is this PDR-shaped?") plus the
Pending-Graduations Register's `surface:` field convention introduced
above. A future amendment may add a validator that scans the host's
principles directive and named directives for prose-stated rules and
flags those without a citation back to a rule file or validator.

## Doctrine-without-enforcement is benefit-then-cost across maturity (2026-05-04 amendment)

The relationship between doctrine and enforcement changes shape as a
system matures.

**Early stage** — the system is still discovering its own invariants.
What counts as a load-bearing principle is itself uncertain. Authoring
PDRs and principles without immediate enforcement infrastructure has
positive value: each PDR is a probe; the un-enforced prose surfaces
the candidate invariant; iteration teaches whether the invariant
holds. The cost of un-enforced doctrine is bounded because the
doctrine surface is small enough that contributors can hold it in
working memory.

**Maturity** — the patterns are known. The doctrine surface has grown
to a point where no contributor or agent can hold it all in working
memory. New un-enforced doctrine adds:

1. **Context noise** — every grounding step loads more prose; the
   relevant principle for the work at hand is harder to find.
2. **Recall burden** — the principle relies on every contributor
   retrieving it at the right moment, against an expanding inventory.
3. **Drift risk** — un-enforced rules are silently broken; each
   silent breach erodes trust in the corpus.
4. **Rush-impulse interaction** — under flow-state pressure (deadline,
   closure pressure, momentum), recall-dependent rules fail
   predictably, and the un-enforced corpus is exactly the surface
   that fails first.

At maturity, **un-enforced doctrine is a net liability**, not a net
asset. The gate at PDR-authoring time tightens:

- *Is the enforcement surface landed in this same arc?* If yes,
  proceed.
- If no, **default to not authoring the PDR** until the enforcement
  surface is also in scope.
- "Capture the intent now, enforce later" is the early-stage answer
  and is wrong at maturity.

**How to know which stage applies.** A system has reached the
maturity inflection when one of these is true:

- The doctrine surface (PDRs + principles + directives + rules) no
  longer fits in a single contributor's working memory at session
  open.
- Recall-dependent rule failures recur across sessions despite the
  doctrine being correctly authored.
- New principles are predominantly *sharpenings* of existing
  doctrine rather than identifications of novel invariants.
- The cost of authoring a new PDR (review, integration, citation,
  cross-reference) exceeds the cost of authoring the enforcement
  surface for an existing principle.

When any of these holds, the maturity gate applies. The
PDR-authoring rate intentionally slows; the enforcement-authoring
rate intentionally rises. The corpus does not stop growing — it
grows along the enforcement axis instead of the doctrine axis.

**Practical consequence for PDR authors at maturity.** A PDR that
sharpens existing doctrine without naming or landing the enforcement
surface is a candidate for *deferral*, not for landing. The deferral
shape is: capture the substance in the field notes or pending-graduations
register; the PDR is authored when the enforcement surface is also
ready to land. The exception is owner-direction: the owner may
explicitly authorise capture-now-enforce-later when the insight is
load-bearing for in-flight work, but the default is paired-or-deferred.

## Un-communicated intent at maturity is liability (2026-07-05 amendment)

The maturity gate above is one-directional as originally stated:
un-enforced doctrine is liability. The complement holds with equal
force: **enforced-but-illegible doctrine is also liability.** A
mechanism (rule, hook, gate, review lens) whose system-level intent
is not legible where agents read still fires reliably — so it looks
healthy on every compliance surface — while breeding three failure
shapes:

1. **Letter-compliance** — the mechanism is satisfied while the
   intent is missed; work passes every gate and lands the wrong
   shape.
2. **Misattribution** — agents reconstruct the missing why
   inductively and attribute system properties to the enforcer,
   building a personality model of whoever corrects them instead of
   a model of the system. (Founding evidence: the 2026-07 per-user
   memory-buffer drain, where a large fraction of ~212 accumulated
   entries were "owner is like X" observations whose substance was
   Practice intent already realised in named mechanisms.)
3. **Rule inflation** — without the generator legible, every new
   expression of the same intent needs its own new rule; agents
   cannot derive the next rule themselves, so the corpus grows along
   the enumeration axis.

The pairing gate is therefore **bidirectional at maturity**: a
principle without an enforcement surface is incomplete (the original
decision), and a mechanism without its generating intent legible at
system level is equally incomplete. Mechanism yields reliability
without generalisation; intent yields generalisation without
reliability; the job needs judgment held to account — both, paired.

The economy constraint is binding: intent expression must be
**generative, not enumerative**. The cure for illegible intent is a
compact system-level generator from which the mechanisms are
derivable (the Decision Lenses in the host's principles directive
are the proof shape; the host's intent-as-idea-graph architecture
is the structural home), never a per-mechanism essay — the
per-mechanism Why layer already
exists, and context budgets are themselves owner-ratified doctrine.
The observational counterpart pattern is
`mechanism-without-legible-intent` in the host's pattern library
(twin of `passive-guidance-loses-to-artefact-gravity`, which names
the original direction's failure mode).

## Compliance Triggers

- A principle is stated in the host's principles directive, another
  directive, an ADR, or a PDR with no enforcement surface named.
- A reviewer agent finds a principle that has caught its own author —
  evidence that the gap exists and needs closing.
- An external system (SonarCloud, Copilot, Cursor Bugbot) catches
  something that a stated principle should have prevented; route via
  PDR-039.

## Worked Instances

Three instances on the originating repo (2026-04-29 / 2026-04-30):
the no-machine-local-paths principle and its enforcement surface (a
rule file at first; since 2026-08-02 the host's principles and
safety governance docs, with the validator and write hook
unchanged), the never-disable-checks principle and rule, and the
validation-scripts-are-not-tests principle and worked example.
Each illustrates the same shape: prose alone was insufficient; a
structural surface closed the loop. Host-local instance files are
bridged via the practice-index Rules section.

## Amendment Log

- **2026-07-05 amendment — un-communicated intent at maturity is
  liability (Hedgehog stirs Rime / claude-code / fable-5;
  owner-ratified frame from the memory-buffer-drain reflection:
  "communicating intent is just as important as enforcing
  mechanisms, one without the other just doesn't get the job
  done").** Makes the maturity pairing gate bidirectional:
  enforced-but-illegible doctrine breeds letter-compliance,
  misattribution (personality-model construction), and rule
  inflation. Cure is generative system-level intent, never
  per-mechanism prose. New §"Un-communicated intent at maturity is
  liability" formalises it.
- **2026-05-04 amendment — doctrine without enforcement is benefit-
  then-cost across maturity stages (Verdant Sprouting Leaf /
  claude-code / claude-opus-4-7-1m; owner-stated mid-session during
  the post-`/insights` reflection round).** The original PDR framed
  un-enforced principles as *incomplete*. The amendment sharpens
  this along a maturity axis: in early-stage systems, doctrine
  collection is genuinely beneficial (the system is discovering its
  own invariants; even un-enforced prose carries learning value).
  At maturity, the value inverts: each new piece of un-enforced
  doctrine becomes a net liability — context noise, recall burden,
  drift risk, and the rush-impulse failure mode (recall-dependent
  rules failing under flow-state pressure). The PDR-authoring gate
  tightens correspondingly: at maturity, *is the enforcement surface
  landed in this same arc?* is the test, and "later" is the wrong
  answer in any tier-1 system. New §"Doctrine-without-enforcement
  is benefit-then-cost across maturity" formalises the framing.
