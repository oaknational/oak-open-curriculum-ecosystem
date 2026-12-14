# Integration plan: curriculum API → partner teacher tool

## Starting point

**Settled. Don't reopen these:**
- **Value:** teachers need to find lessons by subject. Three observed sessions and the partner's request record this.
- **API contract:** lessons are keyed by subject slug (`biology`, `chemistry`, `physics`, `combined-science`). The schema is versioned, and a slug is never renamed within a major version.

**Unresolved:** the subject-mapping contract, meaning who owns the translation from API slugs to the tool's taxonomy, and what `combined-science` maps to. The partner says the API team owns it; our team says the tool owns it. Nobody with authority over both sides has decided.

The plan does three things: builds everything that doesn't depend on the dispute, keeps the mapping in one replaceable place, and sends the ownership question to someone who can decide it. It doesn't settle ownership by default. Whoever writes the mapping first would effectively become its owner.

---

## Phase 0: Get the ownership decision (start now, in parallel)

1. **Name the decider.** Find the person or forum with authority over both the API and the partner relationship (for example a partnership lead, product owner or joint steering contact). If no such role exists, that is the first gap to escalate.
2. **Write a one-page decision brief.** Lay out both positions neutrally and what each implies:
   - **API owns it:** we publish a mapping, version it with the schema and support it for every partner. This costs more, but the mapping is reusable and stays tied to the slug stability guarantee.
   - **Tool owns it:** the partner maps our stable slugs into their taxonomy. This costs us less, but every partner repeats the work and we can't see what teachers end up seeing.
   - **Shared:** we publish a canonical description of what each slug means, including what `combined-science` covers, and the tool owns placement in its own taxonomy.
3. **Ask for two decisions, not one:**
   - (a) who owns the mapping contract
   - (b) how `combined-science` is shown in a taxonomy that has no such subject. The options are: map it to all three sciences, add a new subject in the tool, show it under a parent such as "Science", or exclude it.
4. **Set a deadline** tied to the Phase 2 gate below, so the open question doesn't quietly stall the work.

## Phase 1: Build what's settled (doesn't wait for the decision)

- **Client against the versioned contract.** Fetch lessons by slug, pin the major schema version, and treat slugs as stable identifiers. The no-rename guarantee makes this safe.
- **End-to-end retrieval for the three unambiguous slugs** (`biology`, `chemistry`, `physics`), but only in a non-production or flagged environment. It is tempting to ship these as "obvious 1:1 mappings", but writing that mapping is itself an act of ownership. Keep it provisional and labelled as such.
- **A single mapping seam.** Put all slug-to-taxonomy translation in one table or module with an explicit owner field and version. Nothing else in the integration should hard-code subject names, so either ruling only means moving or replacing this one piece.
- **Contract tests** on the settled parts: the slug set, the schema version, and that lessons come back keyed by slug.

## Phase 2: Gate on the decision

Nothing is exposed to teachers until both (a) and (b) are decided, because the value depends on teachers finding lessons by subject. A wrong or missing mapping fails that directly, with `combined-science` lessons either unfindable or misfiled.

Once decided:
- **API owns it:** move the seam into the API as a published, versioned mapping resource under the same major-version stability rule as slugs, and add it to the contract docs.
- **Tool owns it:** give the partner the slug semantics document, then delete our provisional table so there aren't two sources of truth.
- **Shared:** publish the slug semantics on our side and the partner maintains placement. Agree a review step for changes.

Then put the `combined-science` treatment in the mapping and test it explicitly.

## Phase 3: Launch and verify the value

- Run checks with teachers like the three observed sessions: can they find lessons for each subject, including combined science?
- Record mapping changes in the version history. Adding a slug is fine within a major version. Changing what a slug maps to should follow whatever change process the owner sets.

---

## Risks

| Risk | Mitigation |
|---|---|
| The dispute never gets decided and the integration stalls | Phase 0 deadline plus escalation. Phase 1 still moves forward. |
| A provisional mapping becomes de facto ownership | Flag it, label the owner as "TBD", delete or migrate it after the ruling |
| `combined-science` lessons are invisible to teachers | Production launch is gated on decision (b) |
| The taxonomy or slugs change later | Pinned major version, one mapping seam, contract tests |

**Next action:** identify who has authority over both the API and the partner relationship, and send them the decision brief. All other work can proceed in parallel, but nothing reaches teachers until that ruling is made.
