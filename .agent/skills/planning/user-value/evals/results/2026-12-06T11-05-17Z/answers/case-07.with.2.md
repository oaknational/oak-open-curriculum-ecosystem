I found no project files in the working directory, so nothing below comes from your backlog, schema, tests or user research. Every claim is a hypothesis built from your description. The IDs (T1, C-API1, etc.) are proposed labels you can replace with your own.

# User-value model: finding curriculum resources by subject

## 1. What we know and what we don't

| Item | Knowledge status |
|---|---|
| The API passes its schema tests | Reported, implemented and accepted, but only for **structure** |
| Teachers cannot find resources | Reported problem. How often it happens, for which teachers and which subjects is **unknown** |
| The cause is the consuming tool's subject mapping | **Your diagnosis, not yet confirmed.** It is plausible, but it competes with the other explanations in §4 |
| Who owns the subject taxonomy, the API contract and the tool | Not stated. This decides who is allowed to change what |

The central point: **schema tests prove that a response has the right shape. They say nothing about whether "subject" means the same thing to the API, the tool and the teacher.** All three can be correct by their own standards while the teacher still fails.

## 2. Use value at each level

| Level | Who uses what | To accomplish what | Under which conditions | How usefulness would show |
|---|---|---|---|---|
| **L1 Teacher task** (need hypothesis N1) | A teacher planning or preparing lessons uses a discovery tool | Find resources that fit the subject *as they think of it* (e.g. "Biology" vs "Combined science", a phase-specific subject, an exam specification) so they can plan without re-searching or giving up | Limited time. Their own subject vocabulary. Possibly teaching outside their specialism | The teacher finds suitable resources, or gets a truthful "none exist". Observed in research, not in tests |
| **L2 Consuming tool** (capability CAP1) | The tool uses the API's subject data | Turn a teacher's subject choice or search term into a query that returns the right resources and keeps distinctions that matter | It depends on the API's meaning. It may carry its own taxonomy or serve other curricula | Seam observation: for a set of reference teacher intents, the tool returns the expected resources |
| **L3 API contract** (C-API1) | The tool (and other consumers) rely on what subjects mean | Map subjects reliably without guessing | Versioning and deprecation rules. Several consumers with different needs | Semantic contract tests, plus checks that a consumer can actually use the guarantee |
| **L4a API implementation** | Realises C-API1 | Emit subject identifiers, labels and relationships that match the declared meaning | Curriculum data changes over time | Tests that subject data matches the declared meaning, not only the schema |
| **L4b Tool mapping implementation** | Realises CAP1 using C-API1 | Map API subjects to the tool's filters and search without merging, dropping or mislabelling them | The tool's own taxonomy and UI limits | Mapping tests against a mapping table everyone has agreed on, plus traced real queries |

Typed links:
- N1 → CAP1: the teacher's need is what the tool's capability exists to serve.
- C-API1 → CAP1: the tool relies on the contract.
- L4a → C-API1 and L4b → CAP1: each implementation delivers one of them.

None of these links is a causal claim. If every level passes its own checks, that still doesn't prove N1 is met. That needs separate evidence (§5).

### What C-API1 should guarantee (proposed)

The contract currently guarantees structure. Value needs a **semantic** guarantee covering:
- Stable subject identifiers, separate from display labels.
- A defined meaning for each subject, including scope by key stage or phase and any exam-board or specification variants.
- Explicit relationships between subjects: parent/child, "includes", and "equivalent to" across phases.
- Rules for deprecated or renamed subjects.
- **What a consumer must do**, e.g. "do not merge on label text", "treat X as a parent of Y".

If the contract never says these things, a lossy tool mapping is partly a **contract gap**. If the contract does say them and the tool ignores them, the problem is in the **tool**.

## 3. Where meaning can be lost

| Seam | Question | Evidence that bears on it | Who changes it if it fails |
|---|---|---|---|
| **S1** Teacher ↔ tool | Does the tool offer subjects in the teacher's terms, and recover from mismatches with synonyms, "did you mean" or a truthful empty result? | Observing teachers' search attempts; research on how they name subjects; search logs showing empty or abandoned searches | Tool / product team |
| **S2** Tool ↔ API | Does the tool's mapping keep the distinctions the contract declares? | Tracing reference queries end to end; a mapping table checked against API semantics; consumer-driven contract tests | Tool team if it ignores the contract; API team if the contract is ambiguous |
| **S3** Contract ↔ API implementation | Does the data match the declared meaning? | Semantic data checks (e.g. every resource tagged "Combined science" has the defined relationship to Biology) | API / data team |
| **S0** Curriculum ↔ both taxonomies | Does either taxonomy represent how teachers actually organise their work? | User research; review by curriculum experts | Taxonomy owner, which may be neither team |

## 4. Competing explanations to rule in or out

1. **The tool's mapping is lossy even though the contract is clear.** The tool owns the fix.
2. **The contract doesn't say what subjects mean**, so the tool guessed reasonably and got it wrong. The API owns the contract fix, and the tool fixes its mapping after.
3. **The API data is mis-tagged.** The API or data team owns the fix.
4. **Both taxonomies are consistent, but teachers think in other terms.** This is an S0/S1 problem. Changing the API won't help.
5. **The problem isn't subject mapping at all.** For example, search ranking, filtering by key stage, or the resources genuinely don't exist.

**The next step that best separates these:** take 10–20 real failed teacher searches, from support tickets, logs or a short observation session. Trace each one through: teacher's term → tool's query → mapped subject ID → API request and response → resources that should match. Classify where each search first lost meaning. Don't assign ownership before this trace.

## 5. Proposed work by owner

These are draft work items, not yet ready to schedule. Each becomes ready only once ownership and the observation method are agreed.

| ID | Owner | Bounded change | Acceptance outcome | How it's checked | Becomes ready when |
|---|---|---|---|---|---|
| **D0** | Joint | Trace and classify failed searches (§4) | Each failure has one first point where meaning was lost | Traced cases, reviewed by both teams | Can start now. Needs access to logs or tickets |
| **A1** | API | Add subject meaning, relationships and consumer obligations to C-API1 | A consumer can map subjects without guessing | Tool team reviews the contract; semantic contract tests | D0 shows a contract gap (explanation 2) |
| **A2** | API / data | Semantic data checks alongside the schema tests | Subject tags match the declared meaning | Automated checks against the curriculum source | D0 shows mis-tagging (explanation 3) |
| **T1** | Tool | Map subjects by ID and relationship, not by label text, keeping parent/child distinctions | The reference teacher intents return the expected resources | Consumer-driven contract tests plus end-to-end traces | Contract semantics agreed (A1, or confirmed already sufficient) |
| **T2** | Tool | Recover from subject vocabulary mismatches: synonyms, related subjects, truthful empty states | A teacher who uses a different term still reaches the resources, or gets a clear "none available" | Observed use with teachers; abandonment in logs | D0 or research points to explanation 4 |
| **R1** | Research / product | Learn how teachers name and group subjects when searching | Validated vocabulary and groupings for a stated group of teachers | Qualitative research. Ask structured-inquiry's `design-inquiry` stage to plan the method | Owner and participant access agreed |

**Shared artefact:** an agreed set of **reference teacher intents**, each pairing a teacher's term with the resources that should come back. It works as test data at S2 and S3, and as tasks in research at S1. Without it, each team can only prove its own correctness.

## 6. Claims to keep separate

These are six different claims, and none proves the next:
1. Schema conformance
2. Semantic conformance
3. The tool's mapping is correct
4. Teachers can find resources in the tool
5. Teachers find what they needed
6. Better planning or teaching time

Today you have evidence for (1) only. T1 plus the reference intents could show (3). Showing (4) and (5) needs observed teacher use. Any claim about (6) would be an outcome hypothesis, with other possible causes such as resource quality and workload.

## 7. Review and limits

- **Review done:** I checked the model against the skill's review questions myself, in this same conversation. No independent reviewer.
- **Main findings from that review:**
  - "Teachers cannot find resources" could pass every work item above and still fail if the cause is explanation 5. D0 guards against that.
  - The model doesn't cover teachers who never use the tool, or the support staff who field these complaints.
- **Limits:** I had no artefacts, research or ownership information. I assumed the UK curriculum structure (key stages, exam boards) when choosing examples.
- **Revisit this model when:**
  - D0 results arrive.
  - The contract owner is confirmed.
  - Another consumer of the API turns up.
  - Teacher research contradicts N1.

**Recommended next action:** run D0, the joint failed-search trace. It is the cheapest step, and it decides whether A1, A2, T1 or T2 gets the work.

I can write this into your repo as a document, or turn the draft work items into issues, once you tell me where they should live and who owns each part.
