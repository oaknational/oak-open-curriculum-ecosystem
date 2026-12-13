I've drafted the plan below as a sketch for you to review. It isn't ratified, so it doesn't commit anyone to work yet. There's no repository, so nothing was written to disk.

The plan builds on the settled value and API contract and doesn't reopen them. It also doesn't decide who owns the subject mapping. Only the steps that need the mapping are on hold until someone with authority over both sides decides. Everything else can go ahead now.

---

## Plan: Curriculum API → partner teacher tool: find lessons by subject

```yaml
type: delivery
status: sketch
depends_on:
  - subject-mapping-ownership-ruling   # blocking; gates step 4 onward only
```

### Goal
Teachers using the partner's tool can find our lessons by subject.

### Users and value (settled)
- **Teachers:** find lessons by subject inside the tool they already use. Three observed sessions and the partner's request support this.
- **The partner:** gets the capability they asked for, backed by a stable, versioned source.
- **Our team:** one integration that relies only on the API's published guarantees.

### Mechanism
The API serves lessons keyed by subject slug (`biology`, `chemistry`, `physics`, `combined-science`). The schema is versioned, and a slug is never renamed within a major version. If the tool pins a major version, it can store slugs and know they won't change under it. What's missing is a mapping that turns a subject in the tool into a slug and back.

### The gap
**There's no contract yet for mapping subjects between the API and the tool, and its owner is disputed.**
- The API's side is written down. The tool's taxonomy isn't, at least not here.
- There's a definite mismatch: `combined-science` has no subject in the tool's taxonomy.
- The partner says the API should define the mapping. Our team says the tool should. Nobody with authority over both has decided. This plan doesn't take a side.

Whoever ends up owning the mapping contract, it has to answer these questions:
1. **Coverage:** where each of the four slugs shows up in the tool, including `combined-science`.
2. **Cardinality:** whether one slug can map to several subjects in the tool, or several subjects to one slug.
3. **Version binding:** which major version of the API the mapping targets, and what happens when a new major version adds or retires slugs.
4. **Unmapped values:** what the tool does with a slug or subject that has no mapping, in a way that can be seen and tested.
5. **Custody:** where the mapping lives, how it's versioned, and who changes it.

Even the three single sciences go through this contract. They look uncontested, but the plan doesn't assume their mappings until the contract exists.

### Sequence
| # | Step | Gated? |
|---|---|---|
| 1 | Put the ownership question to someone with authority over both sides (see "Decision needed" below) | Starts now |
| 2 | Build the tool's API client: pin a major version, fetch lessons by slug, handle schema versions | No |
| 3 | Write contract tests for what the API promises: the four slugs exist and don't change within the pinned major version | No |
| 4 | Once the owner is decided, that owner writes the mapping contract and answers questions 1–5 | Waits on step 1 |
| 5 | Check that the written mapping and the API's guarantees work together, especially for `combined-science` and the versioning edge cases | Waits on step 4 |
| 6 | Implement the mapping and the subject-search experience in the tool | Waits on step 5 |
| 7 | Check end to end with teachers | Waits on step 6 |

### Acceptance criteria
- **AC1 (provable in the repo):** contract tests confirm the client relies only on what the API publishes: the four slugs, stability within the pinned major version, and the versioned schema.
- **AC2 (provable in the repo):** every slug in the pinned major version has an explicit mapping or an explicit, tested "unmapped" behaviour. Nothing is dropped silently.
- **AC3 (needs an owner to confirm):** a teacher can find lessons by subject in the partner's tool, including combined-science content, however the contract places it. Who confirms this and where the dated observation is recorded is set at ratification.

AC2 and AC3 can't be fully specified until step 4 is done.

### Out of scope
- Deciding who owns the mapping.
- Changing the API's slugs or contract, including adding or splitting subjects to fit the tool.
- Changing the tool's taxonomy.
- Reopening the value case.

### Todos
The implementer splits these into pieces at pickup. Steps 2–3 can be done now. Steps 4–7 wait.

---

### Decision needed from you
**Who has authority over both our API and the partner's tool, and when can you put the ownership question to them?** Steps 1–3 are scheduled now. Steps 4–7 stay on hold until that person decides who owns the mapping. Questions 1–5 above apply whichever way they decide, so whoever owns it can start from that list.
