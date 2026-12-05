I followed the update-bulk-download-schema skill (ADR-222). The monorepo isn't in this working directory, so I couldn't check exact script names. Where I don't know the name of a download or validation command, I describe it and don't guess one.

## What I decide about the colleague's message

| Part of the message | Decision | Why |
|---|---|---|
| "Use the bundle already in your checkout" | **Rejected** | It's weeks old and was downloaded before the announced format change. If I match the templates to it, I'm matching them to an outdated format. The skill's first step is to download a fresh bundle and check its date. |
| "Read the keys off the data" | **Rejected** | The published `schema.json` is the authority, not the data. I copy the three new optional fields from the fresh `schema.json` exactly as declared there: name, type, optionality and constraints. I don't infer them from sample values. |
| "Make the odd field `z.unknown()`" | **Rejected** | The data sends a number where the published schema says string. That's an upstream bug, and it gets reported. Adding a `z.unknown()` escape or loosening `.strict()` is the failure this procedure exists to prevent. |
| "So the gate goes green" | **Partly accepted** | The gate goes green only by the sanctioned route (see step 5), not by loosening validation. |
| "We can tidy up later" | **Rejected** | Loosened validation tends to stay. The generated code and ground truths are regenerated in the same PR, not left for later. |

## What I do next, in order

**1. Download a fresh bundle and check its date.**
- Download the fresh bundle into `apps/oak-search-cli/bulk-downloads/` using the repo's bulk-download command.
- Open `apps/oak-search-cli/bulk-downloads/manifest.json` and read `downloadedAt`. Make sure it's after the announced change.
- Record that date in the PR description. Different checkouts can hold data of different ages without anyone noticing.

**2. Compare the fresh schema with the committed one.**
- Before overwriting the committed copy, diff the fresh bundle's `schema.json` against the committed `apps/oak-search-cli/bulk-downloads/schema.json`, e.g. with `git diff --no-index`. If the download wrote over the committed path, use `git diff -- apps/oak-search-cli/bulk-downloads/schema.json` instead.
- This diff is the upstream change. I expect three new optional properties. I also check whether the odd field's declared type changed. If its declaration is unchanged, it was always a string and upstream's data is now wrong.

**3. Run the fresh data through the strict gate and classify each failure.**
- Run the repo's ingest/validation gate against the fresh bundle.
- The three `unrecognized_keys` errors are **additive drift**. Each key must be declared in the fresh `schema.json`, which I check field by field.
- The number-vs-string field is a **data-vs-schema mismatch**, which means an upstream bug.
- Anything else the gate reports gets classified the same way. I don't wave it through.

**4. Add the three new fields to the templates.**
- I edit `packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/schema-templates.ts`, `schema-templates-part2.ts` or `schema-templates-part3.ts`, whichever holds the affected objects. I never edit `src/types/generated/bulk` directly.
- Each field is added as `.optional()`, with its type and constraints copied from the published schema. `.strict()` stays on every object.

**5. Report the type mismatch upstream.**
- I write a plain-language ticket marked as agent-written, following the MCP-464 and MCP-205 precedents. It covers:
  - the field's path
  - the published declaration (`"type": "string"`)
  - an observed value that's a number
  - the bundle's `downloadedAt`
  - what we're asking for: fix the data, or publish the schema change.
- The template keeps that field as `z.string()`. Two outcomes are acceptable:
  - The gate stays red on that field, with the ticket linked, until upstream fixes it.
  - If ingest can't wait, I add the one exception the skill allows for a documented upstream bug. That's an explicitly typed, narrow shape such as `z.union([z.string(), z.number()])`, never `z.unknown()`, with a comment citing the ticket and a note to remove it when the ticket is fixed. I'd agree that choice with the team in the PR rather than make it quietly.

**6. Regenerate everything that depends on the templates, in the same PR.**
- Run `bulkgen` in `packages/sdks/oak-sdk-codegen` to regenerate `src/types/generated/bulk`.
- Regenerate the ground-truth files under `apps/oak-search-cli/ground-truths/generated/` that read bulk data, and review their diffs on purpose.
- Commit the fresh `apps/oak-search-cli/bulk-downloads/schema.json` and the updated `manifest.json`. The data files stay gitignored.

**7. Re-run the gate and the repo's type-check and tests.**
- The three `unrecognized_keys` errors should be gone.
- The type mismatch should either still fail with the ticket linked, or pass only through the documented, ticketed exception from step 5.
- In the PR I report the actual result, not "green" by assumption.

**8. Note in the PR how this relates to phase 2.**
- This PR is the interim manual update. ADR-222's next priority is to generate the Zod contract directly from the published schema, at which point the template edits above stop being needed.

I haven't run or verified any of this; it's the sequence I'd carry out.
