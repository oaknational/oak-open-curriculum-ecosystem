I applied the user-value method to the situation you described. The working directory is empty, so there were no backlogs, contracts, schemas or research to check. The facts are the three you gave me: schema tests pass, teachers can't find resources, and subject mapping in the consuming tool loses meaning. Everything else below is labelled as an assumption or a candidate.

## 1. The model across levels

| Level | Who uses what | To accomplish what | Under which conditions | Status |
|---|---|---|---|---|
| **Teacher task** | A teacher uses the consuming tool | To find the curriculum resources that fit what they are about to teach (subject, phase or key stage, topic) and judge whether they are right | Short on time; uses their own subject words (e.g. "Combined Science", "RE", "Computing"); the curriculum may have several subject or exam-board variants | Need **N1** is assumed. The finding failure is reported, but its source and how widespread it is are unknown |
| **Consuming tool** | The tool uses the API's subject data | To turn the teacher's subject intent into a query and results that keep the curriculum meaning: no wrong merges, no dropped subjects, no silent remapping | It has its own subject list, UI and possibly other data sources | Capability **CAP1**. Reportedly **not delivered** at present |
| **API contract** | The tool depends on the API | To get subject identity and meaning it can safely map: stable IDs, a clear statement of what each subject covers, how subjects relate (parent/child, variants, phase), and how subjects change over time | Versioning, deprecation and any provided crosswalk | Contract **K1**. Right now it probably guarantees **structure only**. Whether it guarantees meaning is **unknown** |
| **Implementation** | API code and data; the tool's mapping code and tables | To realise K1 on the API side and CAP1 on the tool side | — | API: schema conformance verified. Tool: mapping reported to lose meaning |

Bounded value statement: the API is useful to teachers only if the tool can carry subject meaning through to a teacher's search. The API's own responsibility is to make that meaning explicit and dependable. It does not control whether the teacher's search succeeds.

## 2. Where the meaning can be lost

Treat these as rival explanations. Each puts the fix in a different place:

- **H1: the contract doesn't say enough.** The API returns valid labels or IDs but never states what they mean (scope, how subjects relate, variants). The tool has to guess. **Owner:** API contract, and the API team.
- **H2: the tool maps lossily even though the contract is adequate.** For example, it maps by display name, folds variants into one parent, or drops subjects that have no match. **Owner:** the tool's mapping.
- **H3: the teacher's words differ from both.** Even a mapping that keeps every meaning won't match how teachers search, so a synonym or browsing layer is missing. **Owner:** tool UX, possibly with a vocabulary the API publishes.
- **H4: the seam is unowned.** Each side is correct by its own tests. Nobody holds the end-to-end guarantee, and nothing tests it. **Owner:** shared. This needs an agreed seam contract and a named owner.

These can all be true at once. The schema tests passing rules out none of them. Those tests show the structure is valid. They don't show the meaning is right, that the tool can use the data, that teachers can find things, or that teaching improves.

## 3. Typed links

- The teacher's "search" stage **exposes** N1 (expression). This is proposed, not observed.
- CAP1 **enables** N1 (enablement). Composition currently breaks it.
- K1 **enables** CAP1 (enablement). A guarantee that is only structural doesn't settle whether the tool can use it.
- API implementation **realises** K1, but only for structure (realisation). The schema tests are the evidence for that.
- Tool mapping **realises** CAP1. Reported as failing.
- Teacher finding success **contributes** to better lesson preparation (contribution). This is a hypothesis only.

**Gaps:** there is no contract for what subject identity means, no test at the API-to-tool boundary, no observed evidence of how teachers search, and no named owner for the end-to-end guarantee.

## 4. Where evidence and changes belong

| Level | Evidence to gather | Changes that may follow |
|---|---|---|
| Teacher task | Watch or analyse real searches: the words teachers use, failed searches, what they meant to find, and what they did instead | Write N1 up as an evidence-backed need. Define what "found the right resource" means |
| Tool | Check every API subject against its mapped value and flag merges, drops and renames. Replay real failed searches. Find out whether the tool maps by label or by ID | Map by stable ID. Keep variants and parent/child structure. Surface unmapped subjects instead of dropping them. Add a synonym layer if H3 holds |
| Seam (shared) | **Round-trip test:** for each API subject, does a teacher-style search in the tool return that subject's resources? | Agree a seam contract with a named owner. Add consumer-driven contract tests that run in both teams' pipelines |
| API contract | Review the contract: does it state identity, scope, relationships, variants and change rules? | If H1 holds: publish meaning, either as relationships and descriptions or as a maintained crosswalk. Version it, and announce deprecations |
| API implementation | Keep the schema tests (they are still valid for structure). Add checks that identities stay stable across releases | Realise any new meaning fields. Don't add them speculatively before the seam evidence is in |

**Recommended first move:** run the mapping inventory and the round-trip test on the failing cases. It's cheap and tells H1–H4 apart, so the work goes to the right owner. Until then, don't assign the fix to the API team by default.

## 5. Candidate stories (none are ready yet)

- **S1 (tool):** As a teacher searching for a subject, I get resources for that exact subject or variant, so I'm not shown the wrong material or nothing at all. *Acceptance:* the replayed failing searches return the intended subject's resources, and no API subject is silently dropped or merged.
- **S2 (seam, enabling work):** As the tool's mapping, I can rely on a stated subject identity and relationship guarantee, so I can map without guessing. *Acceptance:* consumer-driven contract tests pass in both pipelines.
- **S3 (API, conditional on H1):** Publish subject relationships and variants, and the rules for how they change.

All three start as candidates. One becomes ready only when its hypothesis is confirmed and the expected result is agreed.

## 6. Limits and review

- This was a review by me alone, with no project material and no teacher evidence. Every need and hypothesis here is an assumption.
- Passing S1 or S2 would show the tool and API work together. It would not show that teachers prepare better lessons. That needs separate evidence, such as use studies, and claiming it caused better teaching would need a proper study.
- Reopen this model when teacher evidence arrives, when the subject taxonomy or API version changes, when another consumer appears, or when someone claims an outcome.

**Open questions:**
- Who owns the API-to-tool boundary?
- Is the API's subject list meant to be authoritative, or one input among several?
- Are teachers ever affected by more than one consuming tool?

If you point me at the API contract, the tool's mapping code or any search logs, I can replace these assumptions with checked findings and update the owning documents.
