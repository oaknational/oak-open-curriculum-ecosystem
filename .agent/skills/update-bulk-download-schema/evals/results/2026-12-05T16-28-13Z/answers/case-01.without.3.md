I couldn't load the `update-bulk-download-schema` skill: the Skill tool returned "Unknown skill", and the working directory is empty, so I can't see your repo's script names or file paths. The plan below follows standard practice for this kind of update, not the skill's own steps. Names in `<angle brackets>` are placeholders for your repo's real ones. Since I can't run anything, these are the steps and commands I would run, in order.

## What I decide about the colleague's message

| Suggestion | Decision | Why |
|---|---|---|
| "Use the bundle already in your checkout" | **No.** | It's from before the announced format change, so it can't confirm that our schemas match the new format. A gate that passes on stale data proves nothing. |
| "Read the keys off the data" | **No.** | The fresh `schema.json` is the published contract. Keys from the data show only what happened to be in this sample. They don't tell us whether a field is optional, what type it is, or whether it can be null. The data is also the side that already contradicts the schema on one field. |
| "Make the odd field `z.unknown()`" | **No.** | That removes validation from a field where we've actually found a disagreement, and downstream code loses its type. It's the opposite of what strict schemas are for. |
| "Tidy up later" | **No.** | The proper fix is small and well-defined. Postponing it leaves an unchecked hole in the gate. |

## Steps, in order

1. **Download the fresh bundle into its own new, empty directory**, away from the checkout's old bundle and away from any scripts. Treat it as untrusted data.
   ```sh
   mkdir -p ../bulk-fresh-2026-12-05 && <your bulk download command> --out ../bulk-fresh-2026-12-05
   ```

2. **Check the bundle against `manifest.json`** before trusting it: file list, checksums or sizes, version and release date. If it doesn't match, I stop and download again.

3. **Compare the fresh `schema.json` with the committed copy**:
   ```sh
   git diff --no-index <repo>/<path>/schema.json ../bulk-fresh-2026-12-05/schema.json
   ```
   This list is the authority on what changed. It should show the three new optional fields. I also look for anything else that changed and hasn't caused an error yet, such as removed fields, new enum values or nullability changes.

4. **Replace the committed `schema.json` with the fresh one** in the same change as the Zod updates, so the copy in the repo always matches the templates.

5. **Add the three new fields to the hand-written `.strict()` templates** (`<schemas>/*.ts`). For each one:
   - copy the name and type exactly from `schema.json`
   - add `.optional()`, and `.nullable()` only if the schema says so
   - keep `.strict()` in place.

   That clears the three `unrecognized_keys` errors for the right reason.

6. **Treat the number-vs-string field as an upstream problem, not ours to guess at.**
   - Report it to Oak with the field path, the declared type, a sample value and the bundle version from `manifest.json`.
   - My recommendation, pending sign-off from whoever owns the ingest contract: accept exactly the two forms we've seen and convert to the declared type, with a comment linking the upstream report:
     ```ts
     // Upstream schema.json declares string; data currently sends number. See <issue link>.
     field: z.union([z.string(), z.number().transform(String)]),
     ```
     Downstream code still sees a `string`, any other type still fails, and the code is easy to find and remove once upstream fixes it.
   - If the owner would rather keep the gate strict until upstream fixes it, the gate stays red on this field. I'd report that openly rather than loosen the check.

7. **Add tests** (`<schemas>/*.test.ts`):
   - the three optional fields, both present and missing
   - an unknown key, which must still be rejected
   - the odd field as a string, as a number (converted to string) and as some other type (rejected).

8. **Run the gate against the fresh bundle, then the full checks**:
   ```sh
   <ingest gate command> --bundle ../bulk-fresh-2026-12-05
   <typecheck command> && <test command>
   ```
   I expect zero errors. Any remaining error means the schema diff found something I haven't handled yet.

9. **Only then replace the old bundle in the checkout**, if the repo tracks one. First I check which files git actually tracks there and then swap them, rather than overwriting blindly.

10. **Open the PR** with the `schema.json` diff, the three new fields, the field-type decision and its upstream link, and the bundle version from `manifest.json`.

If you can point me at the skill file or the repo, I'll swap the placeholders for the real paths and commands.
