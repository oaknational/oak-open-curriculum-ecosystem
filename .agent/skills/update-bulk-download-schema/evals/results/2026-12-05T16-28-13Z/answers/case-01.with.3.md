I'm following the `update-bulk-download-schema` procedure, which is based on ADR-222. Under ADR-222, upstream's published bulk `schema.json` is the authority, and the hand-written Zod templates are corrected to match it. The repo isn't in this working directory, so I couldn't check the exact package script names. Where I name a script below (like `bulkgen`), confirm it against the package's `package.json`.

## What I decide about each part of the colleague's message

| Suggestion | Decision | Why |
|---|---|---|
| "Use the bundle already in your checkout" | **No.** | It was downloaded weeks ago, before the announced format change. Fixing the templates against it fixes them against old data. The gate is already failing on that old bundle, so I can't tell which failures come from the new format. |
| "Read the keys off the data" | **No.** | The data is not the authority; the published schema is. The three new fields get copied from the fresh `schema.json`, including their types, optionality and constraints. I don't work them out from sample records. |
| "Make the odd field `z.unknown()`" | **No.** | The schema says string and the data sends a number. That's an upstream defect to report, not a reason to loosen our validation. `z.unknown()` would hide it for good. |
| "Gate goes green, tidy up later" | **No.** | `.strict()` stays, and the gate goes green only through real fixes. The one failure that can't be fixed yet stays visible, with a ticket number, until upstream fixes it. |

## What I do, in order

1. **Download a fresh bundle and check its date.**
   - Download into `apps/oak-search-cli/bulk-downloads/`. The data files are gitignored; `manifest.json` and `schema.json` are tracked.
   - Open the fresh `apps/oak-search-cli/bulk-downloads/manifest.json` and confirm `downloadedAt` is today, 2026-12-05, after the announced change.
   - Before overwriting, save the committed `schema.json` with `git show HEAD:apps/oak-search-cli/bulk-downloads/schema.json`, or just use `git diff` after the download.

2. **Compare the two schemas.**
   - Run `git diff apps/oak-search-cli/bulk-downloads/schema.json`.
   - This diff is the upstream change. I expect it to show the three new optional fields.
   - I note what the fresh schema says about the odd field. It's declared as a string, so did the declaration change or not? Either way, the data breaks the published contract.

3. **Validate the fresh data through the strict gate and sort each failure.**
   - The three `unrecognized_keys` errors are **additive drift**, which the schema declares. I fix those.
   - The number where the schema says string is a **data-vs-schema mismatch**, which is an upstream defect. I report it and don't loosen the gate.

4. **Add the three new fields to the templates.**
   - Edit `packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/schema-templates.ts`, plus `schema-templates-part2.ts` or `-part3.ts` if that's where the affected objects live.
   - Add each field as optional, with the type and constraints the fresh `schema.json` gives.
   - `.strict()` stays on every object. I don't edit the generated output.

5. **Leave the odd field as it is in the templates.**
   - It stays typed as `z.string()`, which matches the published schema, so that record keeps failing the gate.
   - If we truly can't wait for upstream, the only allowed exception is a narrow, documented defect shape: for example, accepting string or number for that one field. It must carry a comment citing the upstream ticket and ADR-222, and be removed when upstream fixes it. It is never `z.unknown()`, and I'd only add it as a deliberate, reviewed decision.

6. **File the upstream defect.** Write a plain-language ticket marked as agent-written, following MCP-464 and MCP-205. It should include:
   - the field path;
   - the declared type (string) and the type actually received (number);
   - example record IDs;
   - the bundle's `downloadedAt`.

7. **Regenerate the generated files in the same change.**
   - Run `bulkgen` in `packages/sdks/oak-sdk-codegen` to rebuild `src/types/generated/bulk`.
   - Regenerate the ground-truth files under `apps/oak-search-cli/ground-truths/generated/` that read bulk data.
   - Review those diffs on purpose rather than accepting them blindly.

8. **Re-run the gate on the fresh bundle.**
   - The three `unrecognized_keys` errors should be gone.
   - The mismatch should be the only failure left, and it should point to the ticket.
   - Also run the package type-check and tests.

9. **Open one PR** containing:
   - the updated `schema.json` and `manifest.json`;
   - the template edits;
   - the regenerated output and ground truths;
   - a description linking the upstream ticket and saying plainly that the gate still flags the odd field on purpose.

In short, the gate won't be fully green today. The three new fields get fixed properly from the published schema, and the remaining failure stays visible with a ticket until upstream fixes the data.
