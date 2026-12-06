The working directory is empty, so I can't see your API, schema or the consuming tool. What follows is a framework built from your description. Anything specific to your system (field names, vocabularies, who owns what) needs checking against the real artifacts.

## The core gap

Schema tests check that the data is the right shape: fields are present, types are correct, values are in the allowed set. They don't check that the data means what it should. A subject value can pass validation and still end up somewhere a teacher won't look. That means the failure sits between the layers, and each layer may share part of it.

## Intended use value at each level

| Level | Intended use value | What "working" looks like | Evidence it's failing (to gather) |
|---|---|---|---|
| **Teacher task** | A teacher planning a lesson finds the right resources for their subject, grade and standard, quickly and without false positives. | Searches and browsing by subject return relevant resources in the first few results. Teachers trust the filter. | Teacher interviews or think-alouds; search logs (zero-result queries, repeated reformulations, falling back to free text); support tickets; "I know it exists but can't find it" reports. |
| **Consuming tool** | Turns curriculum subjects into the categories teachers navigate by, **keeping their meaning**. Nothing is collapsed, dropped or misfiled. | Each incoming subject lands in the category a teacher would expect. Unmapped values show up instead of silently disappearing. | A trace of real API subject values through the mapping: which are dropped, defaulted to "Other", merged (e.g. "Earth Science" into "Science"), or split badly. Count resources per category before and after mapping. |
| **API contract** | Gives subject data with enough meaning that any consumer can map it correctly. That means stable identifiers, a named vocabulary and version, hierarchy (broader/narrower), and definitions, not just labels. | The contract says which taxonomy a subject comes from, what each code means, how codes relate, and how changes are announced. | Check the spec: are subjects free-text labels or coded values? Is the vocabulary named and versioned? Are hierarchy, synonyms and deprecations included? Could a new consumer map correctly from the docs alone? |
| **Implementation** | Fills subject fields accurately and consistently from the source curriculum data. | The same concept always gets the same code. Tagging matches what the resource actually covers. | Sample resources and compare their subject tags with expert judgment. Look for inconsistent tagging across sources and for values that pass the enum but are wrong. |

## Where evidence and changes belong

**Consuming tool (most likely the main site of the loss, from your description)**
- Evidence: an audit of the mapping table or logic against the full set of values the API actually emits, not just the documented set.
- Changes:
  - Map on stable codes, not display labels.
  - Keep the original subject next to the mapped category so nothing is lost even when categories are coarse.
  - Use hierarchy so a search for "Science" also finds "Biology".
  - Report unmapped or defaulted values as a metric instead of hiding them.
- Owner: the tool team, with curriculum specialists signing off on the mapping.

**API contract (probably part of the cause)**
- If consumers have to guess what a subject means, the contract is part of the problem even though it validates.
- Changes:
  - Publish the vocabulary with IDs, definitions, hierarchy and a version.
  - Provide or point to an official crosswalk for common target taxonomies.
  - Define a change and deprecation policy.
  - Add **semantic contract tests** alongside the schema tests, for example "every subject code resolves in vocabulary vX" and "every code has a parent or is a root".
- Owner: the API team, together with whoever owns the curriculum taxonomy.

**Implementation**
- Only in scope if the audit shows the emitted data is wrong or inconsistent, not just mapped badly downstream.
- Changes: tagging quality checks and data stewardship rules. Don't change the schema for this.

**Teacher task (the measure of success, and a place for evidence, not a layer to "fix")**
- Define acceptance at this level. For example: "for a benchmark set of N realistic teacher queries, the expected resources appear in the top K results."
- This should be a shared end-to-end test that runs across the API and the tool together. Neither team can pass it alone.

## Suggested sequence

1. **Trace first, then assign blame.** Take 20–50 real resources and follow each subject value from the source data through the API response, the tool's mapping and the teacher-facing category. Record where meaning is first lost. That tells you which layer or layers own the fix.
2. **Write the teacher-level benchmark** from real search logs and teacher input. It becomes the shared definition of "done".
3. **Fix the mapping** in the consuming tool, using codes and hierarchy and keeping the original value.
4. **Strengthen the contract** wherever the trace showed the consumer had to guess.
5. **Add checks at each level:**
   - Schema tests for structure (you already have these).
   - Semantic contract tests for vocabulary.
   - Mapping coverage tests for the tool.
   - The end-to-end teacher benchmark for use value.

The API passing its tests shows it is well-formed. It doesn't show it is fit for use. Fitness for use is only measured at the teacher-task level, and the fix is likely split between the tool's mapping and a contract that doesn't carry enough meaning. Run the trace in step 1 before deciding which.

If you share the API spec, a sample response and the tool's mapping code, I can do the trace and point to the specific places where meaning is lost.
