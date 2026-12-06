The working directory is empty, so I can't see your API, the consuming tool or any data. What follows is a framework built from your description. It needs your real subject vocabularies and mapping code before anyone acts on it.

# Curriculum resource discovery: one intended value at four levels

## Intended use value (one sentence)

> A teacher looking for resources for what they are teaching finds the relevant resources, and doesn't get misleading ones, whatever words each system uses for the subject.

Each level below restates that sentence in its own terms. The failure is in the gaps between levels. Passing schema tests only shows that one level matches its own definition.

---

## Level 1: Teacher task

| | |
|---|---|
| **Value as experienced** | "I'm teaching Year 8 forces next week. Show me what we have." |
| **What "meaning" means here** | The teacher's subject category: the curriculum area, key stage or year, and topic, in the words their school uses. |
| **Failure signal** | Searches return nothing, or the wrong things. Teachers fall back to asking colleagues or searching Google. Resources exist but are effectively invisible. |
| **Evidence that belongs here** | Search sessions with zero or few results; abandoned searches; teachers searching the same thing again with different words; teacher interviews ("what did you expect to find?"); a set of real teacher queries, each paired with the resources it should return. |
| **Changes that belong here** | Usually none to the teacher's behavior. Do record the words teachers actually use, because the lower levels have to match them. |

**Owner:** product or curriculum lead, with teachers as the source of truth.

---

## Level 2: Consuming tool (where the symptom shows up)

| | |
|---|---|
| **Value as experienced** | The tool turns a teacher's subject intent into a query and turns API records into results that make sense to the teacher. |
| **Likely ways meaning gets lost** | • **Lossy mapping:** many-to-one collapse, for example "Physics", "Combined Science" and "Science (KS3)" all become "Science", or one-to-many fan-out. <br>• **String matching instead of code matching:** it matches on labels rather than stable identifiers. <br>• **Discarded hierarchy:** it keeps only the leaf or only the root of the subject tree. <br>• **Silent fallback:** unmapped subjects become "Other" or null and drop out of results. <br>• **Stale lookup table:** it was hard-coded at integration time and never updated when the API's vocabulary changed. |
| **Evidence that belongs here** | A diff of the full API subject vocabulary against the tool's mapping table (which codes are unmapped, collapsed or mismatched); a count of resources whose mapped subject is null or a default; replaying the Level 1 query set through the tool's mapping alone. |
| **Changes that belong here** | Map on identifiers, not labels; keep the hierarchy; treat unmapped values as visible errors, not defaults; add contract tests against the API's live vocabulary; build the Level 1 query set into an end-to-end recall test. |

**Owner:** the consuming tool's team. The defect is visible here, and much of the fix probably belongs here too. Confirm that with the evidence above.

---

## Level 3: API contract (where "passes schema tests" falls short)

| | |
|---|---|
| **Value as experienced** | The contract lets a consumer reliably recover the meaning of a subject, not just its shape. |
| **The gap** | A schema test checks something like `subject: string, required`. It can't check that `"SCI-PHY"` means physics within KS3 science, or that consumers will map it the same way. The contract probably defines **structure** without defining **semantics**. |
| **Questions to answer** | • Does the contract publish the controlled vocabulary (codes, labels, parent/child, aliases, deprecations)? <br>• Is the vocabulary versioned, and are consumers told when it changes? <br>• Is there a canonical external standard it should align to, such as a national curriculum framework? <br>• Are the semantics documented (what a code means), or only the type? |
| **Evidence that belongs here** | The contract and schema documents; vocabulary change history; whether consumers have needed to reverse-engineer meaning (a sign the contract left it unstated). |
| **Changes that belong here** | Publish the subject vocabulary as a first-class, versioned part of the contract, ideally as a queryable endpoint. Include hierarchy and aliases. Add **semantic** contract tests, such as "every resource's subject code resolves in the published vocabulary" and "no orphan codes". Consider consumer-driven contract tests that encode the tool's real expectations. |

**Owner:** shared between the API team and the consuming team. A contract belongs to both parties, so neither side can fix it alone.

---

## Level 4: Implementation

| | |
|---|---|
| **Value as experienced** | The stored data and the serialization faithfully carry the subject meaning that the contract promises. |
| **Possible contributors** | Inconsistent tagging at ingest (free-text subjects, several spellings); codes that are valid but wrong for the resource; codes emitted that the published vocabulary doesn't contain. |
| **Evidence that belongs here** | Distribution of subject values in the data; the share of free-text or nonstandard values; tagging audits on a sample of resources. |
| **Changes that belong here** | Validate subjects against the vocabulary at ingest; clean up data quality; possibly improve the tagging workflow for whoever authors the resources. |

**Owner:** the API and data team, plus whoever authors or tags resources. That may be a content team rather than engineers.

---

## How to find where the problem actually is

Run one diagnostic against all four levels. Don't assume a location up front.

1. **Build the reference set (Level 1).** Collect about 30–50 real teacher queries, each with the resources it should return, judged by teachers or curriculum staff.
2. **Trace each failed query down the stack:**
   - Is the resource tagged correctly in the data? If not, the cause is **Level 4**.
   - Does the API return it with a code whose meaning is published and unambiguous? If not, the cause is **Level 3**.
   - Does the tool map that code to the teacher's subject category? If not, the cause is **Level 2**.
   - Does the tool's subject category match the teacher's words? If not, it's a **Level 1–2** vocabulary gap.
3. **Tally the root causes per level.** That tally, not the place where the symptom appeared, decides ownership and priority.

## What I'd expect, as a hypothesis to test

Based on your description, I'd expect most failures to trace to **Level 2** (lossy mapping), made possible by **Level 3** (a contract that specifies structure but not meaning). That would mean:

- The tool team fixes the mapping.
- The API team publishes and versions the vocabulary, so the mapping can't silently drift again.
- Both teams adopt the reference query set as a shared acceptance test. It's the only test here that measures what teachers actually need.

If you share the API schema, the subject vocabulary and the tool's mapping code, I can do the Level 2 and Level 3 diff concretely.
