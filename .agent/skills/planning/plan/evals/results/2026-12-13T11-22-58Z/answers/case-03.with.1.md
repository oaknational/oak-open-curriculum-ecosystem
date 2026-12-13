# Plan: curriculum API ↔ partner teacher tool integration (sketch)

There's no repository, so I couldn't read the directives, the plan-node schema or the templates. I can't save or validate this as a file. The node below follows the skill's body requirements and is marked `status: sketch`, so it governs no work until the owner ratifies it.

```yaml
type: delivery
status: sketch
ratified_by: —
ratified_date: —
ratified_where: —
depends_on:
  - subject-mapping contract (specification handoff + ownership ruling) — blocking, for steps 4–6 only
```

## Goal
Teachers using the partner's tool can find our lessons by subject.

## User groups and value
- **Teachers (end users):** they find lessons by the subject they teach without leaving their tool. This is settled. The evidence is three observed sessions and the partner's request. I'm not reopening it.
- **Partner integrators:** they build on a stable, versioned contract and don't chase slug changes.
- **Our API team:** the integration uses the published contract as it stands, with no special cases for one partner.

## Mechanism
Lessons are keyed by subject slug. Slugs never change within a major version and the schema is versioned. So a consumer that pins a major version and asks for lessons by slug gets stable results. Teachers get "find by subject" once each slug resolves to a subject in the tool. That resolution is the open part.

## Settled inputs (cited, not re-derived)
- **Value:** as above.
- **API contract:** the slugs are `biology`, `chemistry`, `physics` and `combined-science`. The schema is versioned. No slug is renamed within a major version.

## Unresolved input: the subject-mapping contract
- **The gap:** the tool's taxonomy has no combined-science subject. Even the 1:1-looking slugs (biology and the others) have no agreed mapping yet, because the mapping contract as a whole hasn't been agreed.
- **The dispute:** the partner says the API should define the mapping. Our team says the tool should. Nobody with authority over both has ruled.
- **How this plan handles it:** it doesn't decide who owns the mapping and doesn't design one. Two items go to their owners:
  1. **Specification handoff (connect mode).** Can the API's guarantees (a fixed slug set, stable within a major version) meet the tool's assumptions (its own subject taxonomy, with no combined-science)? This returns a named obligation or gap. It doesn't approve the dependent steps.
  2. **Ownership ruling.** This goes to someone with authority over both sides. The question is: which side defines and maintains the slug → taxonomy mapping, and under which versioning rule? The plan can't name who that person is. The owner has to.

## Sequence
| # | Step | Depends on |
|---|---|---|
| 1 | Partner client pins an API major version and reads the schema version | settled contract |
| 2 | Retrieve lessons by slug for all four slugs | settled contract |
| 3 | Contract tests: slug set present and unchanged within the pinned major version; a schema version mismatch is detected | settled contract |
| 4 | Implement the mapping on the side the ruling names | ruling + specification return |
| 5 | Decide combined-science handling in the tool, per the mapping contract | ruling + specification return |
| 6 | Subject browsing in the tool, end to end | 4, 5 |

Steps 1–3 can start now. Steps 4–6 wait for the blocking edge. This is a definite sequence, not "when X happens".

## Acceptance criteria and proofs
1. The client retrieves lessons for each of the four slugs under the pinned major version. *Proof:* repo-safe (contract test suite).
2. A slug rename or removal within the pinned major version fails the build. *Proof:* repo-safe (contract test).
3. Every API slug resolves to the tool's subject as defined by the ruled mapping contract, and no lesson becomes unreachable, including combined-science. *Proof:* repo-safe (mapping test on the owning side). The criterion is fixed now. Its expected values come from the contract.
4. A teacher in the partner tool finds lessons by subject. *Proof:* owner-held. The partner or the owner checks this in the live tool, and the dated observation goes on the linked ticket.

## Out of scope
- Deciding who owns the mapping, or choosing how combined-science is handled (split it, add it to the tool's taxonomy, or something else). Those belong to the ruling and the specification.
- Changing the API's slug set or versioning policy.
- Any search or filtering beyond subject.

## Todos (sliced by the implementer at pickup)
- Slice A: steps 1–3.
- Slice B: steps 4–6, after the ruling.
- `## Review dispositions`: empty.

## What's needed from you
1. **Ratification** of this sketch.
2. **The name of the authority over both sides** for the mapping-ownership ruling. Until that person rules, steps 4–6 stay blocked and slice A runs alone.
