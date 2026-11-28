---
fitness_line_target: 1100
fitness_line_limit: 1467
fitness_char_limit: 200000
fitness_line_length: 100
fitness_item_count: required
fitness_item_count_target: 0
fitness_item_count_soft: 2
fitness_item_count_hard: 3
fitness_item_dwell_target: 2
fitness_item_dwell_soft: 4
fitness_item_dwell_hard: 7
lifecycle_model: >-
  canonical pending-graduations register — every live item is decision-debt
  (status pending/due/overdue) until it is graduated, rejected, or marked
  duplicate. Provenance and adaptation are the safety net for a wrong call.
access_pattern: >-
  consolidation-pass-only — read at consolidations and drain sessions; not
  loaded every session by every agent
drain_strategy: >-
  Drain by DECIDING: graduate (write the doctrine into its rule/PDR/ADR/pattern/
  governance-doc home, then remove the entry) or reject (decided not worth a
  home, with the reason). The decision-debt count falls only through a recorded
  terminal disposition — never by deleting an undecided item and never by raising
  a limit. Do not split, shard, or hide buffer depth.
fitness_rationale: >-
  The primary health signal for this buffer is the decision-debt count
  (fitness_item_count, target 0) — a flow-rate reading of whether graduation is
  keeping pace with capture. The line and character limits are a secondary
  structural signal: drain-cadence back-pressure for a consolidation-pass-only
  buffer, not a size cap. Recalibrated 2026-06-08: line hard 2200 -> 1467, target
  1500 -> 1100, so line-critical (hard x 1.5, the global ADR-144 ratio) lands at
  ~2200. Both signals are reported and acted on, never chased: substance is never
  trimmed to clear a zone (knowledge-preservation), and the register is drained
  down by deciding items, not by tombstone-removal.
merge_class: mostly-append-register
fitness_content_role: drainable-buffer
---

# Pending Graduations

The canonical register of **learned doctrine awaiting its permanent home** —
a lesson, pattern, or decision that is *already settled* and simply not yet
written into the rule / PDR / ADR / pattern file / governance doc where it will
live and fire. Every live entry is decision-debt (`status: pending/due/overdue`),
drained by **graduating** it (write it into its home, verify, then remove the
entry) or **rejecting** it (decided not worth a home, with the reason). The
target is empty (`fitness_item_count_target: 0`); provenance and adaptation are
the safety net for a wrong call.

## What belongs here — and what does not

An entry belongs ONLY if all three hold:

1. **It is learned doctrine** — a settled lesson, pattern, or decision, validated
   by implementation, by surviving at least one later session uncorrected, or by
   an owner correction. Not a hypothesis, not a proposal, not a question.
2. **Its home is a doctrine surface** — a rule, PDR, ADR, `patterns/` file, or
   governance doc. (If the natural home is a *plan* or a *report*, the item is
   future work or a proposal, not a graduation — see below.)
3. **It is not yet written there** — the only outstanding act is authoring it
   into that home.

**Belongs** (worked shapes):

- *"The prove-the-checker-with-a-negative-control lesson is stable across three
  instances and has no pattern file yet."* → graduates to a `patterns/` file.
- *"The decision-locus doctrine (product scope is the owner's; engineering is
  collaborative) is settled and uncorrected, but lives only in the napkin."* →
  graduates to a `user-collaboration.md` section.

**Does NOT belong** — route via the destinations table in
[`ephemeral-to-permanent-homing.md`](ephemeral-to-permanent-homing.md):

- **Future work / a build to do later** (*"author the portable Core PDR when a
  second repo adopts X"; "build the IDE plugin once the owner approves"*) → a
  `plans/` entry (in `future/` with a promotion trigger). The underlying doctrine
  may already be homed; the *doing-it-later* is a plan, not a graduation.
- **A proposal or feasibility finding** (*"here is a design for an IDE
  integration plane"*) → a `reports/` or `research/` artefact, promoted to a plan
  on owner GO.
- **An open question** (*"what liveness primitive should the operating model
  carry?"*) → [`open-questions.md`](open-questions.md) if strategic, or an
  exploration plan if it is a design decision needing a session.
- **An operational what-next or owner decision** (*"should we re-establish the
  Director seat?"*) → [`repo-continuity.md`](repo-continuity.md) (Next Safe Steps
  / Open Owner-Decision Items) or the owning thread record.
- **A tooling gap** → the frictions register.

The test: if you cannot name the *exact* rule / PDR / ADR / pattern / doc section
the entry will be written into, it is probably not a graduation — find its real
home above. An item only remains live decision-debt when it is genuinely settled
doctrine, has a doctrine home, and that home just has not been authored yet. An entry
leaves this file by its exact title: the five bullets above share the entry shape, so a
removal by shape takes them too (2026-10-14).

## Draining and dwell

Each consolidation decides *every* decidable item — graduate or reject — toward
an empty register. An item stays only when a named constraint genuinely blocks
authoring its home now. The anti-starvation guard is the **dwell-time axis**
(`fitness_item_dwell_*`, target 2 / soft 4 / hard 7 days): it surfaces the
*oldest* undecided item's age and escalates it. The dwell reading is **age, not
a hedge** — a short dwell is never licence to leave a decidable item undecided.

New capture appends below as inline-bracket entries — `- **<title>**` then a
backtick-wrapped inline `[…]` block (may wrap across lines) with pipe-separated
`captured / source / target / trigger / size / status` fields (schema:
`agent-tools/src/practice-fitness/item-count.ts`). Every field name carries a
colon (`captured: …`, `trigger: …`). The bracket must NOT be fenced — a fenced
or unwrapped block is silently uncounted (it raises a malformed finding).
`target` must name a doctrine surface (rule / PDR / ADR / pattern / governance
doc); if it names a plan or report, the item belongs elsewhere. **After ANY
append, run the parser's own readout** (`pnpm practice:fitness:informational`,
the Live decision-debt line) **and verify the count MOVED** — colon-less
fields once left four items reading as a clean register (vacuous-green in a
debt register, 2026-07-08).

<!-- New pending-graduation capture appends below as inline-bracket entries. -->

- **An owner instruction is scoped (its precondition and its lifetime) before it is written
  as standing policy**
  `[captured: 2026-11-28 | source: per-user memory entry of 2026-11-19 (education library
  session; the owner: "the hold on integration with the canon was only during the initial trial
  research") and the napkin of 2026-11-23 (a seat recorded the limit ruling as counting the
  coordination draft, cut a branch with no draft to keep a zero, and the owner kept the draft:
  "I had widened a ruling and then built a deviation on the widening") | target:
  .agent/directives/user-collaboration.md, beside the owner-instruction passages: before an
  instruction that constrains how work is handled goes into a durable document, state the
  situation it covers and how long it lasts; where that is unclear, record it as scoped to the
  piece of work in hand; a ruling is never widened and then built on | trigger: the first
  context that reads below 30 % (PDR-052) | size: one paragraph | status: due]`

- **A reversal of something the owner approved is reported alone, and a matter only the owner
  can decide is asked at the first wait**
  `[captured: 2026-11-28 | source: the napkin of 2026-11-23 (an approved dependency raise
  could not be taken and became a declared hold; the reversal sat inside two longer messages
  and the owner asked why it was held) | target: .agent/directives/user-collaboration.md,
  beside the reporting passages: a reversal of an approved item is its own message, first, with
  the reason; it is never a line inside a status report. The asking half is already the cards
  section of the rule owner-attention-at-action-moments and needs only a pointer | trigger:
  the first context that reads below 30 % (PDR-052) | size: two sentences | status: due]`

- **Strict constrains; it does not choose the largest mechanism**
  `[captured: 2026-11-28 | source: per-user memory entry of 2026-11-23, a Castr session; the
  owner on a proposed refusal of every value holding a property named __proto__: "Is this
  actually an important edge case, or is it hand wringing over a non-problem? If it is real,
  consider the users, what is of value to them?", and on what decides a method question: "What
  enables excellence, what enables strict, everywhere, all the time, what creates value that
  enables impact, and above all, what makes sense?" | target: .agent/directives/principles.md,
  the First Principle's gloss or the decision lenses: for a found edge, ask first whether a real
  document or value reaches it and what the user of the output wants, then do the least that
  keeps the tool honest (declare it, reject it or carry it); strict means nothing silent and no
  escape hatch, never the largest remedy; a decision survives being said in two sentences to a
  sensible engineer | trigger: the first context that reads below 30 % (PDR-052) | size: one
  short paragraph | status: due]`

- **A repository README says what the repository contains and how to use it**
  `[captured: 2026-11-28 | source: per-user memory entry of 2026-11-15; the owner: "it is not
  our job to describe Oak or to define Oak, this is a repo README, it is not a press release nor
  a product landing page", and of an assembled draft: "an assemblage with no spirit, no
  audience, no intention, step back, ask what a good README is, and what good writing is" |
  target: .agent/directives/editorial-tone.md and the Essential Links line of
  .agent/directives/AGENT.md, both of which place "the public-facing parts of the README" under
  the outward voice: the outward voice governs the vision and strategy; a README is written in
  the plain register of public-sector code READMEs (one paragraph on what the repository
  contains, a pointer away for people who want the product, then what is here, how to use it,
  how to run it, how it is built, documentation, contributing, licence), with no organisational
  description, tagline or mission. Read both directive passages and the plan
  public-pages-to-standard first; if the README work has landed, the directives are trued to it
  | trigger: the first context that reads below 30 % (PDR-052) | size: two passages re-trued |
  status: due]`

- **An item on a pull request's follow-up list is an observation until an evidenced problem is
  named for it**
  `[captured: 2026-11-28 | source: per-user memory entry of 2026-11-03 (two "out of scope"
  items became a lane; one grew a helper and then a lint-policy question to the owner; the
  owner's frame: work stays bounded and does not "expand to fill the available space") |
  target: .agent/rules/design-work-for-small-prs.md: before a follow-up item is proposed as
  work, name the evidenced problem it cures; with none, it is stated in a sentence and left;
  when a low-value change meets friction the change is dropped, and the friction is not taken to
  the owner as a policy question | trigger: the next doctrine pull request of this consolidation
  (the first was at eleven files) | size: one paragraph | status: due]`

## Slow lane (PDR-130 — constitutional-class concepts, decided at their review date)

Rows here are live deliverables under a named review gate, NOT decision-debt:
each carries a prediction, a falsifier, and a review date, and is decided
(promote / kill-with-reasoning) AT that date. A dedicated consolidation passes
these by unless a review date has arrived. **Bootstrap exception: a row tracking an
ALREADY-ACCEPTED record is decided retain vs retire-by-its-own-falsifier at
review — promote/kill applies only to not-yet-minted concepts.**

| Concept | Prediction (by review) | Falsifier | Review |
| --- | --- | --- | --- |
| A signal is not the fact it stands for (candidate principle; consolidation 2026-09-13, PR #143; n = 1 seat-day — seven instances at one seat on 2026-09-12/13, so an observation by `one-instance-is-an-observation`): before a seat acts on an instrument's verdict, a reviewer's finding, a single instance or a fit to the data at hand, or writes one into a durable record, it states what the signal stands for, why it is present, against what it is compared, and what would show it wrong. Foundations: `.agent/research/cognitive-systems/structured-thinking/` (experimental-design-foundations, statistical-rigour-foundations), cited never restated. The always-loaded forms landed fast-lane with PR #143: the rule, the `verify-dont-trust` instrument clause, the `reason` warrant sentence, the pattern `signal-read-as-fact`. Routed here at PR #143's round one (PDR-130 §§2/4: a directive-tier line importing research frames is constitutional-class) | By review: at least one instance of the class, recorded in the pattern's filings or the review-cost ledger, arises in a signal kind the rule and the clause do not name — evidence the general framing is needed at the directive tier; then promote the line into `principles.md` Two instances logged 2026-10-14 (one seat): a context meter reading carried across an automatic compaction and acted on as current; a judge's default verdict returned on absent input. Both are kinds the fast-lane forms already name (an instrument's reading, a verdict with no evidence); no new kind yet. | Every instance recorded by review is one the named fast-lane forms already cover, or none is recorded — the line is redundant with its fast-lane forms; kill the entry with this reasoning | 2026-12-15 (first consolidation on/after) |
| Clocked obligations starve unclocked jobs (retrospective 2026-09-20, proposal 3): when a standing rule with a deadline (a DUE branch fold) will consume the budget of the owner's stated job, the seat puts that one collision to the owner at its first occurrence, as a question about which gives way, and does not resolve it by obeying whichever obligation is due. Provenance: `.agent/reports/agentic-engineering/why-the-register-stayed-at-twelve-for-three-days-2026-09-20.md` §The causal stack (four folds in sixty-six hours, zero register entries moved; the owner's one sentence removed the collision and the register emptied in forty minutes of directive work). The operational forms landed fast-lane in `consolidate-until-done` step 7 (price the pass, reserve the last step; 2026-09-20) and `user-collaboration.md` (report the job's measure first; 2026-09-19). Routed here because a line ranking an owner's job above standing rules is constitutional-class (PDR-130 §§2/4) | By review: the next dedicated consolidation that meets a DUE fold surfaces the collision in its first context and moves its measure in that context Evidence logged 2026-10-14: the third dedicated consolidation met a DUE fold (the coordination branch at day four); the owner ranked the job above the fold in his seating word, the seats recorded the fold as late by his ranking, and the register moved from thirty-five to zero across both estates. The prediction held in its first instance; the concept's directive line is proposed to the owner with this stage's report. | It surfaces the collision and the measure still does not move; or no such collision occurs by review and the row is killed as untested | 2026-12-20 (first consolidation on/after) |

**Decided at review, 2026-11-19** (the dedicated consolidation of that date; PDR-130 keeps a decision with its reasoning).

- *Settlement under sampling reviewers* (review 2026-10-19): promoted as carried. The concept is
  already doctrine in the pull-request lifecycle skill ("A sampling finder has no fixed point —
  cure the CLASS, not the instance"). The prediction was first exercised by oaknational#1023
  (4,829 files): its two review rounds that needed a cure took one push each, and no class cure
  drew a further round on the same class. The earlier qualifying landing, pull request 375,
  drew no vendor review round and did not exercise it. The prediction says "per estate"; one
  estate now exists.
- *Blame-referent calibration* (review 2026-10-26): retained, as a row tracking an accepted
  record (PDR-094). Its falsifier is a reversal-grade retention correction despite the written
  line. The curating seat read the napkin of 2026-09-29 to 2026-11-19 whole and found none after
  the refinement logged on 2026-10-14; that is one seat's reading of one surface.
