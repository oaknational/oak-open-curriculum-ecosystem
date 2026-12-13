# Integration plan: curriculum API → partner teacher tool

## What's settled (build on it as written)

- **Value:** Teachers need to find lessons by subject. Three observed sessions and the partner's request record this.
- **Contract:** Lessons are keyed by subject slug: `biology`, `chemistry`, `physics`, `combined-science`. The schema is versioned, and a slug is never renamed within a major version.

## What's open, and who has to close it

The open question is the **subject-mapping contract**: who defines how our slugs map to the tool's taxonomy, and what happens to `combined-science`, which has no matching subject in the tool.

The two teams disagree. The partner says the API should own the mapping; our team says the tool should. Nobody with authority over both has ruled. This plan doesn't pick a winner, because neither team can settle it on the other's behalf. It needs a ruling from someone who can bind both sides, or a written joint agreement.

## Phase 0: Get the ruling (starts now, runs alongside Phase 1)

1. **Name the decider.** This is someone accountable for the partnership on both sides, such as the partnership owner or a joint lead. Set a date by which the ruling is needed, timed to land before Phase 2.
2. **Send them a one-page decision brief** that asks two separate questions:
   - **Q1, ownership:** Who defines, publishes, versions and maintains the mapping?
   - **Q2, `combined-science` behaviour:** For example:
     - (a) show it under each of Biology, Chemistry and Physics
     - (b) show it under a broader subject such as "Science", if the tool has one or adds one
     - (c) the tool adds a Combined Science subject
     - (d) leave it out at launch, with that gap stated openly
3. **Put the arguments for each side in the brief:**
   - **For the tool owning it:** Our contract promises slugs won't be renamed within a major version, so a mapping kept on the tool's side stays stable. It also keeps the API from being tied to one partner's taxonomy.
   - **For the API owning it:** We know what `combined-science` lessons contain, so we're best placed to say where they belong.
   - A **jointly owned mapping file** is a third option.
4. **Record the ruling** next to the settled contract, in the same written form.

## Phase 1: Build what doesn't depend on the ruling

- **Tool side:** Fetch lessons by slug, pin to the current major version, and handle schema versioning. Alert on unknown slugs rather than failing silently.
- **Keep the mapping in one place:** Make it a single versioned table (slug → tool subject[s]), separate from the rest of the code and not written into either codebase's logic. The code is the same whoever owns the table. The ruling then decides only where the table lives and who maintains it, so no work is thrown away.
- **Draft the obvious entries** (`biology`, `chemistry`, `physics`) as proposals, marked provisional until the owner confirms them.
- **Write acceptance tests from the settled value:** A teacher filtering by each subject finds the lessons for it. For `combined-science`, write the test but leave its expected result blank until Q2 is answered.

## Phase 2: After the ruling

- The owner fills in the `combined-science` entry and adopts the table under their versioning, tied to the API's major version.
- Agree how changes are handled: what happens if the tool's taxonomy changes, or if a new slug arrives in a future minor version.
- Run the acceptance tests end to end with the partner.

## Release gate

**The full launch is blocked until the ruling lands.** If `combined-science` lessons can't be found, the settled value isn't met for those lessons.

Launching early with only `biology`, `chemistry` and `physics` is possible, but it's a scope decision for the same decider. Neither team should decide it alone.

## Risks

- **Nobody rules, and one side quietly builds the mapping anyway.** That creates an unowned contract that breaks when either side changes. Phase 0's deadline is there to prevent this.
- **The mapping is treated as part of the API contract without a decision.** That would tie our versioning promises to the partner's taxonomy.
