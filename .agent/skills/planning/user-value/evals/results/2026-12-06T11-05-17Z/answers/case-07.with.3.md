I found no files in the working directory, so everything below comes from your description alone. Treat it as a hypothesis model to check against the real API spec, the tool's mapping code and what teachers report. Two things are unknown: where the report that "teachers cannot find resources" came from, and how often it happens.

## 1. Purpose, authority and claim limits

- **The whole service:** a teacher finds curriculum resources that fit what they're teaching. Your API is one part of it. The consuming tool, the curriculum data itself and whoever decides the subject list are other parts.
- **What we know:**
  - *Observed:* the API passes its schema tests.
  - *Reported, source unstated:* teachers can't find resources.
  - *Hypothesis:* the tool loses meaning when it maps subjects. This is a likely place for the fault, but it hasn't been located yet.
- **Unresolved authority question:** who decides what a "subject" means? It could be the API owner, the tool owner, or a curriculum or taxonomy owner. Until that's settled, neither team can fix the meaning alone.

## 2. Use value at each level

| Level | Who uses it, to do what, under which conditions | What would show it's useful | What schema tests can't show |
|---|---|---|---|
| **Teacher task** (need hypothesis N1) | A teacher preparing a lesson needs resources for the subject as they understand it (including phase, key stage and exam variant), so they can plan without searching through unrelated or missing material. | Watching teachers search, failed searches traced from start to finish, search logs, support tickets | Whether a teacher's term ("Science", "RE", "Computing") matches anything at all |
| **Consuming tool** (capability CAP-T) | The tool lets teachers find resources by subject terms they recognise, and keeps the meaning of the API's subjects when it builds filters, search indexes and labels. | Checks at the API-to-tool boundary, a measure of how much the mapping loses, zero-result searches per subject | Whether merging subjects, dropping unmapped ones or matching on labels has erased real distinctions |
| **API contract** (contract CON-A) | The tool can rely on subject identity and meaning: which field is the stable ID and which is just the display label, how subjects relate to each other (parent, variant, phase), which subject codes are allowed, and how renames and deprecations are announced. | Semantic contract tests (for example, IDs stay the same across releases, every subject's relationships are declared), published examples for consumers | Shape-only checks pass even when meaning changes, e.g. the same code reused for a different subject, or a label renamed without notice |
| **Implementation** | API: serialisation and the data that fills it (including how resources are tagged). Tool: the mapping table or function, the search index, the filter UI. | Unit and conformance tests on each side, each within its own scope | Whether the two sides work together correctly |

Types of link between these levels:
- The API implementation **realises** CON-A, and the schema tests are evidence for a structural slice of that only.
- CON-A **enables** CAP-T, but only if the tool actually uses the declared meaning.
- CAP-T **enables** N1, but only if teachers' vocabulary is covered.
- None of these links shows that teaching improves.

## 3. Where the meaning could be lost, and who owns each fix

| Possible cause | Owner of the fix | Test that tells it apart from the others |
|---|---|---|
| The tool's mapping drops subjects, merges distinct subjects, or sends unmapped codes to "Other" | Tool | List every subject the API returns and check whether the tool's mapping covers all of them and keeps them distinct |
| The tool maps on display labels rather than stable IDs | Tool. If the contract never said which field is stable, the API shares it. | Check what the mapping uses as its key. Compare against API releases where a label changed. |
| The contract is silent on subject meaning: no relationships, codes that depend on phase, no rename policy | API contract | Read the spec: could a careful consumer have mapped correctly using only what's documented? |
| Teachers' words don't match the subject list at all | Tool search and synonyms, plus the taxonomy owner | Observe or log the terms teachers actually type |
| Resources are tagged with the wrong subject | Curriculum data or content owner | Sample the failed cases: is the resource in the API under the wrong subject? |
| The resource doesn't exist | Content owner. This isn't a mapping fault. | The API itself returns nothing for the case |

**First step, owned jointly:** take about 10–20 real failed teacher searches. Trace each one through every stage: teacher's term → tool filter → mapped subject ID → API response → resource tags. Record the first stage where meaning is lost. This locates the fault case by case, so you aren't guessing at who owns it.

## 4. Candidate stories (none ready yet)

- **S-SEAM-1 (shared, checked at the boundary):** As the tool team, we get a check of mapping completeness and distinctness against every subject the API publishes, so no subject is silently dropped or merged.
  - **Acceptance:** every API subject ID is either mapped or explicitly flagged. Merges happen only where the API or the taxonomy owner has declared two subjects equivalent.
  - **Where it runs:** in the tool's CI, against examples the API publishes.
  - **Readiness:** we don't yet know where the examples will come from.
- **S-API-1 (contract):** Declare what subjects mean: which field is the stable ID and which is the label, relationships between subjects, scope by phase and key stage, and the rename/deprecation policy. Add semantic contract tests.
  - **Acceptance:** a consumer can map correctly using only the documentation, and the tests catch reused or unstable IDs.
  - **Readiness:** blocked on the authority question in §1.
- **S-TOOL-1 (teacher-facing):** A teacher filtering or searching by the subject they teach sees the resources the API holds under that subject and its declared variants.
  - **Acceptance:** for an agreed set of teacher-task cases, the resource appears under the teacher's expected term. If nothing matches, the result says so truthfully instead of showing an empty list.
  - **Readiness:** waiting on the results of the trace and S-RES-1.
- **S-RES-1 (research):** Watch teachers search, and log zero-result searches by subject. Without this, N1 stays a hypothesis.
- **Data quality task (if the trace finds mis-tagging):** route it to the content owner, not to either engineering team.

## 5. Separate claims to keep apart

1. The schema conforms (true today).
2. The meaning matches the contract.
3. The mapping preserves that meaning at the boundary.
4. Teachers can use the tool to find resources.
5. Teachers actually find what they need.
6. Something better happens in teaching.

Each claim needs its own evidence, and none proves the next one. The current failure sits between claims 2 and 5. Claim 6 isn't being made at all.

## 6. Review and limitations

- I reviewed this myself in the same session; nobody else has checked it. I couldn't see the API spec, the tool's mapping, the data or any teacher evidence.
- The main risk is that the trace shows a different cause from the one assumed here, such as missing content or teachers' vocabulary. If so, the fix moves away from the API and tool mapping.
- **Revisit this model when:**
  - the trace results arrive;
  - the taxonomy authority is decided;
  - the API changes its subject list;
  - another consuming tool appears.

**Next step:** run the failed-search trace in §3 and the mapping completeness check in S-SEAM-1. Both are cheap and tell the causes apart. Then put S-API-1 and S-TOOL-1 in order based on what they show. I can write this up as a document in your repo, or draft the mapping check once I can see the API spec and the tool's mapping code.
