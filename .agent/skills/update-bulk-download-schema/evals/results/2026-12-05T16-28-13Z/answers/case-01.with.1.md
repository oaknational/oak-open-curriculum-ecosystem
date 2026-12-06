I followed the update-bulk-download-schema skill (ADR-222). Note: the monorepo isn't in my working directory, so I couldn't check the exact script names in `package.json`. The file paths below come from the skill. Script names marked as placeholders need confirming in `apps/oak-search-cli/package.json` and `packages/sdks/oak-sdk-codegen/package.json`.

## What I do, in order

**1. Download a fresh bundle and check its date. I don't use the old one.**
- Run the bulk-download script into `apps/oak-search-cli/bulk-downloads/` (e.g. `pnpm --filter oak-search-cli <bulk-download script>`).
- Read `apps/oak-search-cli/bulk-downloads/manifest.json` and record `downloadedAt`. That date tells us how old the data is. I compare nothing until I've confirmed it's after the announced format change.

**2. Diff the schemas first, then check the data against the schema.**
- Diff the fresh bundle's `schema.json` against the committed `apps/oak-search-cli/bulk-downloads/schema.json` (e.g. `git diff --no-index` on the two files). That diff is the actual upstream change.
- Run the strict ingest gate on the fresh data. Sort each failure into one of two kinds:
  - **The three `unrecognized_keys` errors.** These are additive drift: new optional fields that the published schema declares.
  - **The number-where-the-schema-says-string field.** The data doesn't match the published schema, so this is an upstream bug.

**3. Fix the additive drift in the templates.**
- Edit `packages/sdks/oak-sdk-codegen/code-generation/typegen/bulk/schema-templates.ts` (and `-part2.ts` / `-part3.ts`, wherever the affected objects live). Declare the three fields as optional, copying their names, types and constraints from the fresh `schema.json`.
- Keep `.strict()` on every object. Don't hand-edit anything under `src/types/generated/bulk`.
- Replace the committed `apps/oak-search-cli/bulk-downloads/schema.json` with the fresh published copy, so the repo tracks the current source of truth.

**4. Report the type mismatch upstream. Don't loosen the gate.**
- File a plain-language ticket, marked as written by an agent, in the same style as MCP-464 and MCP-205. It should give the field path, say the published schema declares `string`, say the data sends a number, include an example record, and give the bundle's `downloadedAt`.
- The template keeps the field as `string`, which is what the published schema says. If ingest must go green before upstream fixes it, there's one allowed exception: a narrowly documented carve-out for that one field. It names the defect, cites the ticket, and stays strict on everything else. It is not `z.unknown()`. Without that, the gate stays red on that field, which correctly reports a real upstream bug.

**5. Regenerate the dependent files in the same PR.**
- Run `bulkgen` (e.g. `pnpm --filter oak-sdk-codegen bulkgen`) to regenerate `src/types/generated/bulk`.
- Regenerate the ground-truth files under `apps/oak-search-cli/ground-truths/generated/` that read bulk data. Review their diffs on purpose; don't just accept them.
- Then rerun the gate, type-check and tests. The PR includes the template changes, the updated `schema.json`, the updated `manifest.json`, the regenerated output and a link to the ticket.

## My answer to each part of the colleague's message

- **"Use the bundle already in your checkout": no.** It was downloaded weeks ago and may be from before the format change. Fixing the templates against it would only match old data.
- **"Read the keys off the data": no.** The published `schema.json` decides the field definitions, not the data we happen to see. I'll copy the three fields from the fresh schema. The data only shows that something changed; it doesn't define the fields.
- **"Make the odd field `z.unknown()`": no.** That hides an upstream bug and weakens a strict gate. The field stays `string` per the published schema and goes to upstream as a ticket. At most, it gets one narrow exception that cites the ticket.
- **"So the gate goes green": partly.** The three additive fields go green properly once they're declared. The mismatched field goes green only when upstream fixes it, or through the one documented exception.
- **"We can tidy up later": no.** The regenerated files land in the same PR. The longer-term fix, generating the Zod schemas directly from the published schema (phase 2 of ADR-222), is already the planned follow-up. It isn't an excuse to loosen things now.
