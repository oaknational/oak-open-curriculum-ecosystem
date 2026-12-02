I've written the contract below. The working directory is empty and I have no write tool here, so it's inline rather than in a file. I had neither side's slug list or taxonomy to read, so the actual slugs and target subjects are left as open questions (U1–U4) rather than invented. The obligations are written so they still hold once those lists exist.

---

# SUBJ-MAP-001: Subject-mapping contract, curriculum API → consuming tool

**Revision:** 0.1 · **Status:** draft, not adopted · **Subject kind:** a translation contract at an interface boundary. The tool turns API subject slugs into its own subjects.

## Purpose and who it affects
- **Purpose:** a teacher browsing a subject in the tool sees exactly the API lessons that belong to that subject. Nothing extra appears, nothing is missing, and nothing is labelled with the wrong subject.
- **Parties:** API team (provider), tool team (consumer), teachers (the people affected by errors).
- **Why this boundary matters:** the API owns what a slug means and the tool owns what its own subjects mean. The bug sits between the two, so neither team can fix it alone.

## Scope
- **In scope:** what a subject slug means, the set of slugs the API can return, how the tool maps them, what happens with unknown or changed slugs, and how each side shows it is meeting the contract.
- **Out of scope:** changes to either schema (none are allowed), lesson content, search ranking and the tool's UI design.
- **Constraint:** every obligation must be met using fields that already exist. If an obligation can't be met that way, it gets marked blocked. Nobody gets to add a field quietly.

## Terms
| Term | Meaning |
|---|---|
| **Slug** | The subject slug value the API uses as a lesson's key |
| **Slug registry** | The full list of slugs the API can return, with a short meaning for each. Kept by the API team |
| **Target subject** | A subject in the tool's own taxonomy |
| **Mapping table** | The tool's list of which target subject(s) each slug goes to. Kept by the tool team |
| **Course slug vs discipline slug** | A course slug names a course of study (for example, combined science). A discipline slug names one discipline (for example, biology). Each slug in the registry must say which kind it is |

## Cases

**Success case:** the API returns a lesson under a discipline slug such as `biology`. The mapping table maps it to exactly one target subject, Biology. A teacher browsing Biology sees the lesson once, labelled Biology.

**Failure cases** (each one is a possible cause of the reported bug, not yet confirmed):
- **A1. One slug squeezed into one discipline.** A combined-science slug is mapped to a single discipline. Chemistry and physics lessons then show up under Biology, or under whichever discipline was picked.
- **A2. Mapping by string pattern.** The tool matches on text such as "contains `science`". That pulls combined-science lessons into a general "Science" subject, or the reverse.
- **A3. Silent fallback.** A slug the tool doesn't recognise is dropped or sent to a default subject without anyone being told.
- **A4. Duplicates.** The same lesson arrives under both a combined-science slug and a discipline slug, and appears twice.
- **A5. Key stage changes the meaning.** If a slug means one thing at key stages 1–3 and another at key stage 4, a mapping that ignores key stage gets one of them wrong.
- **A6. Slug added or renamed.** The API adds or renames a slug and the tool's table is now out of date.

## What the API owes (provider)

| ID | Obligation |
|---|---|
| **P1** | Publish the slug registry as a versioned list, in one place both teams can reach. Each slug has its meaning, its kind (course or discipline), and any key stages where it applies or means something different. |
| **P2** | Only ever return slugs that are in the current registry. A slug outside the registry is a bug on the API side. |
| **P3** | Keep each slug's meaning stable within a registry version. Renaming, splitting, merging or retiring a slug, or changing what it means, is a registry revision that the tool team is told about before it ships. The lead time and channel are set out under the open questions (U5). |
| **P4** | State plainly whether combined-science lessons can also be returned under discipline slugs. If they can, say how the tool can recognise the same lesson in both places using existing fields (for example, a stable lesson ID). |
| **P5** | State whether any existing field identifies the discipline of a combined-science lesson. If none does, say so. That limits what the tool can promise (see C3), and **adding such a field is outside this contract.** |

**What the tool must not rely on:** the slug text itself (no parsing it, matching prefixes or guessing from it), the order in which slugs come back, or any slug that isn't in the registry.

## What the tool owes (consumer)

| ID | Obligation |
|---|---|
| **C1** | Map using an explicit table keyed on exact slugs, extended by key stage wherever P1 says key stage matters. No string patterns or fuzzy matching (prevents A2). |
| **C2** | Have a table entry for every slug in the current registry version. Record that version against the table so it's clear which version the table covers. |
| **C3** | For a course slug, never map to a single discipline unless the API names an existing field that gives each lesson's discipline (P5). Without that field, map it to a target subject that means "combined" or "general" science. If the taxonomy has no such subject, map it to all the disciplines it covers and label it as combined science. **The tool team decides which, and writes it down; it must not be a silent default** (prevents A1). |
| **C4** | When a slug isn't in the table, don't show those lessons under any subject. Log the slug, raise an alert to the tool team, and show nothing for it rather than guess (prevents A3 and A6). |
| **C5** | Where P4 says duplicates can happen, show each lesson only once per target subject, using the identity rule from P4 (prevents A4). |
| **C6** | Treat any API registry revision as a reason to update and re-check the mapping table. |

## Shared obligations

- **J1.** One owner on each side, named before this contract is adopted. The API owner rules on what a slug means. The tool owner rules on what a target subject means. If they disagree about the mapping, the two owners escalate it together. Neither side decides alone.
- **J2.** A test fixture covering every registry slug, by key stage where that matters, with the expected target subject(s) for each. Both teams agree it, and the expected results come from the registry meanings, **not from whatever the tool currently outputs.** The tool runs it in CI, and the API team runs it again whenever the registry changes.

## Open questions

| # | Question | How it's handled | Effect if left open |
|---|---|---|---|
| U1 | What are the actual slugs, especially the combined-science ones? | **Blocks** adoption. P1 answers it | Can't confirm C2 or C3 |
| U2 | What is the tool's taxonomy? Does it have a combined or general science subject? | **Blocks** the C3 choice | Combined-science behaviour stays undefined |
| U3 | Which of A1–A6 is actually causing the teacher reports? | **Limited investigation:** take the reported lessons, follow each one through the API response and the mapping table, and record which case caused it | We fix to the contract without being sure the real defect is covered |
| U4 | Does any existing field give a lesson's discipline? (P5) | **Blocks** the discipline-level option in C3 only | The tool can only show combined science as combined, not split by discipline |
| U5 | How much notice for registry changes, and through what channel? | **Accepted as unknown** until the owners agree a number | A6 can still happen; C4 limits the damage |

## Evidence plan
- **P1, P2:** check a sample of API responses, plus a full crawl if one is possible, against the registry.
- **C1–C5:** the J2 fixture, plus a code check that no matching relies on string patterns.
- **The fix itself:** re-run the lessons teachers reported (U3) and confirm each one now lands where the registry meaning says it should.

So far **none of this evidence exists**.

## When this contract must be revisited
A new slug registry version, a change to the tool's taxonomy, a new key stage or exam-board variant, a change of owner, or any new teacher report that the fixture didn't catch.

## Next steps
1. Fill in U1, U2 and U4 from the real slug list and taxonomy. Then the owners choose the C3 option and adopt this contract.
2. Check the adopted contract against both systems as built (whether the API's guarantees actually meet the tool's assumptions). That check includes the duplicate and versioning problems.
3. Separately, decide whether the evidence is good enough to call the combined-science fix done for teachers.

---

**Main point:** a single combined-science slug can't tell the tool which discipline a lesson is in, so mapping it to one discipline (A1) is the most likely cause of the teacher reports. U3's trace will confirm or rule that out. Unless the API already has a field that gives the discipline (U4), the tool has two honest options: show these lessons as combined science, or show them under every discipline they cover with a clear label. Splitting them correctly by discipline would mean changing the schema, which is outside this contract.

If you send me the real slug list and the tool's taxonomy, I can fill in U1, U2 and U4 and narrow C3 down to a single choice.
