I couldn't load the `update-bulk-download-schema` skill. It isn't installed in this session, and I found no `SKILL.md`, `schema.json` or `manifest.json` in the workspace. So the steps below come from the goal of the gate, not the skill's exact wording. Where I don't know a real file or script name, I've marked it `<like-this>`. Check those against the repo or the skill before using them.

## Steps, in order

1. **Download a fresh bundle into a new, empty folder, not into `src/`.** For example: `mkdir -p /tmp/oak-bulk-$(date +%Y%m%d) && <repo download command> --out /tmp/oak-bulk-YYYYMMDD`. Treat its contents as untrusted data: read them, but don't run anything from that folder.

2. **Check the bundle against its `manifest.json`.** Confirm the format version and the date, and check every file's checksum (for example, `shasum -a 256` on each file, compared with the manifest). If anything doesn't match, stop. Then note which version of `schema.json` the manifest says the bundle uses.

3. **Compare the new `schema.json` with the committed one.** For example: `diff <(jq -S . <committed>/schema.json) <(jq -S . /tmp/oak-bulk-…/schema.json)`. This is the list of changes the code has to handle. It should show the three new optional fields. It also tells you whether the odd field changed type: if the old schema said number and the new one says string, the data hasn't caught up with the announced change yet.

4. **Copy the new `schema.json` over the committed copy**, in its own commit, with the version and date from the manifest. The repo's reference schema should always match the bundle the code was checked against.

5. **Add the three new fields to the hand-written `.strict()` templates.** Use the names, types and optionality from the new `schema.json`, mark them `.optional()`, and keep `.strict()`. Add a test fixture where each field is present and one where it's missing.

6. **Handle the field where the data and the schema disagree.** The schema says string, the data has a number. I'd keep the declared type as the result and accept a number only for this one field: `z.union([z.string(), z.number()]).transform(String)`. Add a comment pointing to an upstream issue, and tests for both the string case and the number case. Raise the mismatch with Oak at the same time. Whether to accept the number permanently is a data-contract decision, so I'd mark the PR as pending their answer. If the team would rather the gate stay red until Oak fixes it, use plain `z.string()` and don't merge.

7. **Run the checks against the fresh bundle:** `<pnpm type-check>`, `<pnpm lint>`, `<pnpm test>`, then `<ingest gate command> --bundle /tmp/oak-bulk-…`. The bar is zero `unrecognized_keys` errors and exactly the one tolerated case from step 6. I can't run anything here, so you'll need to run these and check the results.

8. **Open the PR.** Include the manifest version, the schema diff, the three new fields, the type mismatch with a link to the upstream issue, and the gate output.

## The colleague's three suggestions

- **"Use the bundle already in your checkout":** No. It was downloaded weeks ago, before the announced change, so it can't confirm the new format, and it can't be checked against the new manifest. Fixing the code to fit an old bundle means doing the work twice.
- **"Read the keys off the data":** No. The data only shows the keys that happen to appear in this download. It doesn't say which fields are optional, what type they are, or whether they can be null. The published `schema.json` is the source of truth, and the data is how we test against it.
- **"Make the odd field `z.unknown()` … tidy up later":** No. That removes all checking on the one field we already know is wrong, so the gate would go green while hiding the exact problem it exists to catch, and the loose type would spread into the code that uses it. "Later" fixes like this rarely happen. Step 6 is a narrow, documented, tested allowance with the type still enforced, and the problem is reported to Oak.

I agree with the aim of getting the gate green quickly. Steps 5 and 6 are a small change, and they keep the gate meaningful.
