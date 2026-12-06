The working directory has no files, so this is a framework built from your description, not an audit of your code. To make it concrete I've used a running example: the API sends `subject: "MATH-ALG"` and the tool maps it to `"Mathematics"`, so the algebra-specific meaning is lost.

## The use value at each level

| Level | What has to stay true | How you'd see it fail | Evidence that proves it |
|---|---|---|---|
| **Teacher task** | A teacher searching for something like "Year 8 linear equations" finds every relevant resource, and each one they open is relevant. | Searches come back empty or flooded. Teachers give up, ask a colleague, or search Google. | Watch teachers do real searches; log searches with no clicks; check found-vs-expected against a reviewed list of resources for a sample of real queries. |
| **Consuming tool** | When the tool turns API subjects into its own categories and filters, it keeps the distinctions teachers search by. It may only merge subjects that teachers treat as the same thing. | Several subjects collapse into one. Codes it doesn't know get dropped or sent to a default bucket. Labels get matched as strings when codes should be used. | A list of every API subject showing where it lands in the tool and the teacher-facing label. Tests that send a known subject through and check the tool's filter result, not only its parsed object. |
| **API contract** | The subject field has defined meaning: which vocabulary it uses, whether it is a code, a label or a path, how specific it is, whether it is stable, and how parent and child subjects relate. | The schema says `subject: string` and stops there. That is valid, but it doesn't say what the value means, so every consumer guesses. | The contract names the vocabulary and its version, lists or links the allowed values, says how they nest, and explains how deprecated values are handled. Consumer-driven contract tests (for example Pact) check the values the tool actually depends on. |
| **Implementation** | The data the API returns carries the meaning the contract promises: subjects are correctly and consistently tagged, at the most specific level that fits. | Tagging varies, values are free text, some resources only have the top-level subject, and old codes are still in use. | Profile the data: count the values in use, find ones that aren't in the vocabulary, and measure how much is tagged only at a coarse level. Re-tag a sample by hand and compare. |

## Why the schema tests passing doesn't settle anything

Schema tests show the data has the right *shape*. Your failure is about *meaning*: what a subject value refers to, and whether it survives the trip from the API to the teacher. Nothing in the current test setup checks that. The chain has three links, and any of them can break it:

1. **Implementation to contract:** is the data tagged correctly?
2. **Contract to consumer:** is the meaning of a subject written down clearly enough that the tool's mapping can't misread it?
3. **Consumer to teacher:** does the tool's mapping keep the distinctions teachers search by?

You've seen the problem show up at link 3. It may start there or further back. For example, if the contract never pinned down the vocabulary, the tool's lossy mapping may have been a reasonable guess.

## Where evidence and changes belong

**Start with evidence at the teacher level.** Choose about 20 real teacher searches, decide which resources each should return, and run them through the whole system. Wherever a correct resource goes missing, trace that resource back through the levels to find which link dropped it. That tells you who owns each failure, so you don't have to assume it.

How likely each place is to need changes:

- **Consuming tool (most likely, given your description):** Map subjects by code rather than display label. Make sure the tool's categories are at least as specific as the API's subjects. Flag codes it doesn't recognise instead of putting them in a default bucket silently. Add tests that check the filter result, not only the parsed data.
- **API contract (likely to share the cause):** Treat the subject list as part of the contract. Publish the vocabulary with a version number and its parent-child structure, and say what consumers must do with values they don't recognise. Add consumer-driven contract tests so the tool's assumptions are checked on the API side.
- **Implementation (check before ruling it out):** If profiling shows inconsistent or overly coarse tagging, fix it at the source, through data cleanup and checks when resources are written. Changing the tool can't bring back detail the data never had.
- **Teacher task (outside the code):** If teachers search in terms the vocabulary doesn't have, such as a topic within a subject, no mapping will fix it. You'd need a decision on the vocabulary itself, for example adding topic tags or a search synonym layer.

## Who owns what

Give one owner the end-to-end measure: the share of real teacher searches that return the expected resources. That owner sits at the product or service level, not with the API team. Each level then owns its own link: tagging quality, the clarity of the vocabulary in the contract, and a mapping that keeps meaning. A passing test at one level doesn't let that team off the hook.

To turn this into specific findings and fixes, I'd need the API spec, the tool's subject-mapping code, and a sample of the data. Point me to them, since this directory is empty.
