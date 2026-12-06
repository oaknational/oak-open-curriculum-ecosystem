I tried to load the `update-bulk-download-schema` skill, but it isn't installed in this environment (`Unknown skill`), and I couldn't search the repo for it. So this plan comes from the situation you described, not from the skill's checklist. Where I don't know your repo's real paths or script names, I've marked them as placeholders. I can't run anything, so none of this has been verified.

## What I do next, in order

1. **Download the fresh bundle into a new, empty directory**, for example `mkdir -p /tmp/oak-bulk-$(date +%F) && <your download command> --out /tmp/oak-bulk-<date>/`. Keep it outside the repo and away from the old bundle. It's untrusted input, so my own scripts stay in a separate directory and get the bundle path as an argument.

2. **Check the bundle against its `manifest.json`.** Confirm the format version and date are after the announced change. Confirm every file the manifest lists is present, and that sizes and checksums match if the manifest has them. If they don't match, I stop and download again.

3. **Compare the fresh `schema.json` with the committed copy** (`<repo>/…/schema.json`), for example `diff <(jq -S . <committed>/schema.json) <(jq -S . /tmp/oak-bulk-<date>/schema.json)`. This diff is the official list of changes. I expect three new optional properties. I also check whether the odd field's declared type changed or stayed `string`, and note anything else the diff shows (renames, removals, enum changes).

4. **Run the existing gate on the fresh bundle as a baseline** (`<pnpm/npm run ingest:validate> -- /tmp/oak-bulk-<date>/`). I save the exact error list: three `unrecognized_keys` errors and one type mismatch. Every change I make has to explain one of those four errors and nothing more.

5. **Add the three new fields to the hand-written `.strict()` Zod templates.** I take the names, types and optional status from `schema.json` and add each one with `.optional()`. `.strict()` stays on. Then I check that the keys in the data are all covered by the schema. That check confirms the schema matches the data; the data doesn't define the schema.

6. **Look at the number-vs-string field before changing any code.** I check how many records have a number, whether any still have a string, and whether the values look like IDs or codes. If they do, numbers can drop leading zeros or lose precision, and the data would be damaged before it reaches us. Then:
   - I report it to upstream with the field path, the manifest version, sample records and counts, and ask which type is correct.
   - For the code, I propose a narrow, explicit choice: `z.union([z.string(), z.number()]).transform(String)` if the values are safe to convert. That keeps the downstream type `string`, which is what the schema promises. If converting could lose data (leading zeros or precision), I keep the gate failing on that field and escalate instead of converting. Either way, a comment and a test link to the upstream issue so the workaround gets removed once upstream fixes it. I'd confirm this choice with the team because it means accepting data that breaks the published schema.

7. **Replace the committed `schema.json` with the fresh one.** I also record the manifest version and date wherever the repo tracks them, and regenerate any derived types or fixtures.

8. **Verify:** typecheck, unit tests (including new tests for the three optional fields and the odd field, with string, number and invalid values), then the gate on the fresh bundle. The gate should pass, and the before/after error lists should match step 4 exactly.

9. **Open one PR** containing the schema diff, the template changes, the odd-field decision with a link to the upstream issue, and the manifest version it was checked against.

## My answer to each part of the colleague's message

- **"Use the bundle already in your checkout":** No. It was downloaded before the format change, which is why the gate fails on it. Fixing the schema against it would match a format that no longer exists. I use the fresh bundle after checking its manifest.
- **"Read the keys off the data":** No. The keys come from the fresh `schema.json`, which is upstream's actual commitment. Data only shows the keys that happen to be filled in this time. I still use the data, but only to check it against the schema.
- **"Make the odd field `z.unknown()`":** No. That turns off checking for the field, makes its type `unknown` for everything downstream, and hides the fact that the data breaks its own schema. A narrow, documented, tested workaround plus an upstream report gets the gate green without hiding the problem.
- **"We can tidy up later":** No. The proper fix is about the same size: three `.optional()` fields and one deliberate decision on the odd field. Temporary loosening of a strict gate usually never gets undone.
