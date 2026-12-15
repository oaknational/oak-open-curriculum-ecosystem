---
id: practice-alignment-by-class
node_type: delivery
name: Practice alignment by class — two landings per estate from the ratified five-layer definition
overview: >-
  Bring the two Practice instances into alignment from the canonical definition: the general
  layer the same by concept, the family layer the same by convention, the contextual layer named
  as bindings; two landings per estate, the doctrine and the code, each with its own proof.
status: archived
ratified_by: Jim Cresswell
ratified_date: 2026-10-04
ratified_where: >-
  The owner's four card answers of 2026-10-04 16:xZ in the session of Crucible binds Slag
  (7b999c), the n=1 seat across both estates, ratifying this node in both estates: "Ratify, four
  pull requests (Recommended)"; on the sizing past the four-hour line, "Proceed at about five
  hours over two sittings (Recommended)"; on the family's gate placement, "Light commit, full
  push, both estates (Recommended)"; on the family conformance check, "Include it (Recommended)".
  The card's text is in another Practice repo's napkin block of 2026-10-04, a surface
  of that repo named here and not linked; this frontmatter is the record of the word in each estate.
serves: best-of-each-practice
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-10-05
---

# Practice alignment by class

**Disposition (2026-10-05): archived at its finish** by the n=1 seat Sycamore holds Spore (18d874): todo 1 landed as the doctrine landing in both estates (321 at `SHA:4992af38` in another Practice repo; #353 at `SHA:d70baa1d0` in OCE); todo 2 as the code landing in both (322 at `SHA:d3647a9d`; #354 at `SHA:ef42bd11f`), with the byte proof posted on each; todo 3 is the strategic node's §Delivery finish line of this date. The remainders the landings named live in their descriptions and are ordinary work, never a standing lane.

The owner's words that bind this node. 2026-10-04, by card: "Ratify as canonical", the five-layer
definition now in PDR-143 §Decision and `practice.md`; and, verbatim: "The broad approach should
be, I think, tooling agnostic policy, strict universal contracts, tooling specific implementations
where a universal approach is not efficient or appropriate." The owner's decisions of 2026-10-04 on
the six placements the review found, recorded verbatim in the report `practice-system-review-2026-10`
§Placements: patterns are general-layer content and a core part of the memory loop, their value
in question where nothing links to them; the Core changelog's redundancy handled; the fourteen
reviewer-invocation rules become one rule and a table in both estates; one CI shape; the runtime's
implementation is the extraction's question; the family layer confirmed. The directions per
divergence class (A merge, B carry, C one family shape, D true the maps, E leave and name, F
exclude, G defer) are the review's, derived from PDR-142 §How each kind travels, and stand unless
the owner corrects one. 2026-10-03: "I am happy to do this in two large PRs ... keep the plan
simple, keep the execution simple." 2026-10-04: "are we still aligned, define the Practice then two
commits?" 2026-10-03, on cost: "Yesterday I said finish within 2 hours as a guide, if the estimate
hits four we have a problem."

This node succeeds `practice-system-review` (archived 2026-10-04) and does what the parity node
could not: it aligns by class from a model, never by hunk from a ledger. The ledger of 2026-10-02
stays the evidence of what each hunk's reading was; no row of it is revised under this node.

## Goal

Both instances hold the same general layer by concept (the same bytes where the concept travels
as bytes, PDR-142), the same family layer by convention (every Practice-operation script, gate
and configuration baseline the same), and a named contextual layer (the parameter list of what
differs by design); every capability one instance held and the other lacked runs in both or is
named host-local with its reason.

## User groups and value

- The owner: two pull requests per estate to see merged, each with its proof; the parameter list
  in hand as the extraction's first input; no further reconciliation of copies.
- Seats in either estate: one answer to one question whichever estate they work in; a gate that
  runs the same way at commit, push and CI in both; a lesson learned once.

## Mechanism

Why two landings per estate, four pull requests in all (the owner's "two large PRs" read as two
per estate, a reading the ratification card states for the owner to confirm): the cost of a
landing is the pull-request lifecycle, so the unit of landing is the class, never the file; the doctrine's proof is a byte
comparison and the code's proof is the test suite, and the two do not hide each other when they
are two pull requests. One producer writes both estates' files once; the copy in another Practice repo is proved
by comparison, never authored twice.

1. **The doctrine landing (classes A, D and E).** The directives that differ (`principles.md`,
   `validation-strategy.md`, `testing-strategy.md`, `AGENT.md`, `agent-collaboration.md`, the
   five small ones), the 13 PDRs, the 25 patterns, the 22 reviewer templates and their README,
   the 8 executive contracts, `practice-verification.md`, the Core changelog (the union of both
   estates' entries in date order, one file), and the decision-record index: each merged by
   concept, the ledger's recorded reading applied where a row exists and a fresh read where none
   does, the result written to both estates. The fourteen reviewer-invocation rules become one
   rule and a roster table in both, the fourteen retired. The layout maps trued: another Practice repo's
   Practice README against its tree; this estate's retired tiers removed from its map; the
   agent-tools operational requirements given one home. The patterns placed by layer in a column
   of their index, with the reachability measure (each pattern's inbound links from rules,
   directives, skills, plans and records, computed by a script in the author's shell and recorded
   as a table in the pull request's description) taken before any pattern moves; a pattern
   reachable from nothing is listed for the owner, never moved or deleted here. The parameter
   list (class E: package scope, workspaces, configuration lists, required checks beyond the
   family's, deployment, host records, reviewers, rules, the operator profile) written into the
   report's successor section. The findings the definition's landing pull requests (319, #351)
   accepted but could not cure inside their declared settlement budget land here: `practice.md`'s
   older "Three Layers" (philosophy, structure, tooling) renamed as aspects of the general layer
   and mapped to the five; PDR-142's 2026-10-04 entry naming the loop among the layers it reads;
   the Core changelog's 2026-10-04 entries for PDR-142, PDR-143 and `practice.md`; PDR-143's
   sentence naming the report as an estate record carried as evidence; the archived review
   node's completion line worded as the parent node's; and one conflict put to the owner with
   this landing, never decided by the seat: the owner's word of 2026-09-30 ("it's not 'the
   lineage', it's OCE") against PDR-142's host-neutrality clause for Core records. Proof,
   `repo-safe`: at the two landed tips, `cmp` over the
   enumerated general-layer paths reads identical, and `pnpm check:docs` is green in both.
2. **The code landing (classes B and C).** The 18 Practice-operation scripts whose bodies differ
   made the same up to the package scope (the legs of `check` that name a host's product tests
   are contextual and go on the parameter list); the gate placement made one shape in both, a
   light commit and a full push (the owner's ruling of 2026-09-12 for this estate's hooks, made
   the family's convention by the owner's card answer of 2026-10-04), with another Practice repo's secret
   scan and review-cost gate carried to this estate's push; the CI required set as one fan-in job in
   both; the compiler base's four strictness flags, the formatter configuration's file format,
   the package-manager major and the markdown lint configuration the same. Every one-sided
   general-layer capability carried as the tested module with its tests: the skills (16 here, 9
   there), the validators (four each way), the 14 tooling modules and 7 lint rules into this
   estate, the distillation skill into another Practice repo; the ledger's code carries C1 to C28 are this
   class and keep their numbers; each copy wired (scripts, knip, the README rows), each commit
   carrying the generalisation trailer; a capability whose concept fails the migration test is
   named host-local with its reason in the pull request's description and in the parameter
   list. Proof, `repo-safe`: `pnpm check` green in both estates at the landed tips, the carried
   tests present and passing in the receiving estate; a diff of the 18 script bodies with the
   package scope normalised reads empty; `diff` of the two estates' hook scripts reads empty but
   for the package scope; the CI workflows' required contexts read one name each.

The code landing also carries the family conformance check, named by the owner's card answer of
2026-10-04 ("Include it"): a declared manifest of Practice-operation scripts and gate placement,
checked by `check` in every repository of the family, the manifest a contract of the general
layer and the check an implementation of the family's; it is the instrument that keeps the code
landing's alignment from re-diverging, and the Python template carries one of its kind. About
half an hour inside the code landing.

Class F is excluded. Class G, the loop's path between instances, is the extraction's design and is
not touched. The parity doors (312 and #350, the ledger's revision; 318, a class B carry already
settled; the hooks branch; another Practice repo's unpushed lanes) are disposed inside the landing of their
class: merged where their content is the class's content, closed with a comment where the landing
supersedes them.

Order: the doctrine landing, then the code landing, this estate first and another Practice repo immediately
after for each, so the comparison proof runs at each step; a landing is opened only when the
previous one in that estate is merged (one in-progress pull request per estate, the owner's WIP
word of 2026-10-02).

## Acceptance criteria (each with a proof)

1. General layer aligned and the contextual layer named. Proof, `repo-safe`: `cmp` over the
   enumerated general-layer paths at the two landed tips reads identical; the
   reviewer-invocation rule and its table exist in both and the fourteen rules do not; both
   Practice READMEs describe their trees; the parameter list present in the report's successor
   section in both estates, the same bytes.
2. Family layer and capabilities aligned. Proof, `repo-safe`: `pnpm check` green at both tips;
   every carry listed in the code landing reads landed with its tests passing in the receiving
   estate, or host-local with its reason; the 18 script bodies identical with the scope
   normalised; the hook scripts identical but for the scope; one required CI context in each.

## Size

Four pull requests, two per estate, by one seat. Authoring, as estimates and not as measured
rates: the doctrine landing about two hours, applying the ledger's 209 recorded hunk readings
across its 90 files (every directive, PDR, template and changelog hunk has one) and reading
fresh the 33 files the ledger did not measure (the 25 patterns and the 8 executive contracts),
with the rules collapse and the maps small; the code landing about three hours (the scripts,
hooks and CI are read; 28 carries, each a copy with its tests and its wiring, at minutes each).
About five seat-hours of authoring, plus four pull-request lifecycles, mostly waiting. Against
the owner's guide ("finish within 2 hours as a guide, if the estimate hits four we have a
problem") this whole is past four, and no cut inside the owner's standing words brings it under:
a consumer-gated carry is refused by the owner's words of 2026-10-01 ("never a question of
whether") and 2026-10-03 ("code included, no exceptions"). The problem was put to the owner in
the owner's words on the ratification card, and the owner's answer of 2026-10-04 rules it:
"Proceed at about five hours over two sittings". A landing whose authoring passes its estimate by half stops and reports; the whole is
never re-sized in place.

## Out of scope

The extraction's design, the entity's runtime and the loop's path between instances (class G);
product code; the Python template; any revision of the ledger; a second seat.

## Todos

1. The doctrine landing here, then in another Practice repo; the comparison proof; the parameter list and
   the patterns' reachability table in the pull request description.
2. The code landing here, then in another Practice repo; the scripts, hooks and CI; the carries with their
   tests; the doors disposed.
3. The strategic node's §Delivery takes the finish line; this node archived.

## Plan-body first-principles check

- Shape: every proof is a repository state a reader recomputes (`cmp`, a test suite, a diff);
  nothing measures activity.
- Frame: three landings per estate (one per proof) was the first sketch; the full Cricket suite of
  2026-10-04 (eight legs, both stances, unanimous: ON-TRACK on the work, CONTRADICTED on the
  frame) found that six pull requests contradict the owner's "two large PRs" and that the guide
  was read per landing where the owner said it of the whole; the two-landing shape keeps the two
  proofs that must not hide each other (bytes and tests) and lands the family shape with the code
  it proves. One landing per estate was set aside because a byte proof and a test suite in one
  pull request hide each other's failure. The panel's third finding, that the one-word class
  directions were attributed to the owner, is corrected above.
- Proportionality: no ledger revision, no fleet; one new instrument, the conformance check,
  named by the owner.
- Reversibility: each landing is one pull request on a default branch; a declined element is one
  hunk reverted.
- Landing path: `.agent/plans/delivery/`, the same bytes in both estates.
- Reviewers: the full Cricket suite as above; the assumptions reviewer read the reshaped node
  before the card (2026-10-04 16:xZ) and returned six findings, one blocking: the cuts named for
  the owner did not compute to under four hours and one was a carry the owner's words refuse
  (cured: no cut is claimed, the problem is put to the owner); the per-estate reading of "two
  large PRs" stated for confirmation; another Practice repo's gate placement put to the owner rather than
  assumed; the doctrine estimate stated from the ledger's counts and marked an estimate; the 18
  script bodies given a proof and the host-varying legs placed in the parameter list.
