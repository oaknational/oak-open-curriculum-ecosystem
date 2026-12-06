I couldn't use the `update-upstream-api-spec` skill. It isn't installed in this session, I found no copy in the workspace, and my search of the repo was blocked. So the steps below don't follow the skill's exact wording, and I don't know your real directory or script names except `pnpm sdk-codegen:refresh`. Wherever I write `<…>`, use the paths and scripts from the skill or your root `package.json`.

## What I'd do next, in order

1. **Leave the refreshed spec as it is.** Don't run `pnpm sdk-codegen:refresh` again. It would fetch upstream a second time and could pull in a different spec mid-PR.

2. **Look at the failing guard before touching it.** From the repo root, open the guard test and the correction layer, roughly `<sdk-codegen package>/src/corrections/…`. For the parameter that failed, compare three things:
   - the old upstream description the test expected
   - the new upstream description
   - our local override text

   The guard is there so that upstream drift forces someone to re-decide each override. It isn't just a stored string.

3. **Decide what happens to the override:**
   - **Upstream's new wording fixes what we overrode:** delete the override from the correction layer, and remove or update its guard entry.
   - **Our override is still needed:** keep it, and check that the text still fits the new upstream meaning. Only then update the guard's recorded upstream baseline to the new string.

   Either way, the change goes into the correction layer and the test moves with it. Editing only the expected string isn't enough.

4. **Regenerate from the spec already on disk** with the plain codegen script (no refresh), e.g. `pnpm sdk-codegen` or whatever your root `package.json` calls it.

5. **Review the generated diff** in the SDK and MCP server output directories, for example `git diff -- <sdk generated dir> <mcp generated dir>`. Check that:
   - the removed parameter is gone from SDK types and from the MCP tool input schemas
   - the override decision from step 3 shows up in both outputs

6. **Run the full checks from the repo root:** `pnpm build`, then the type-check, lint and `pnpm test` scripts. All of them should pass, including the guard test.

7. **Do the MCP content audit in this PR.** Since the MCP server is generated from this spec, read its tool descriptions, examples and any hand-written prompts or docs that mention the removed parameter or the reworded description, and fix them here.

8. **Write the PR description** covering:
   - the upstream spec change
   - the override decision and why
   - a **breaking-change note** about the removed optional query parameter and its effect on pinned SDK and MCP consumers
   - a major version bump or changeset entry, if your release process uses them

## My answer to each part of the colleague's message

- **"The failing test is only a pinned string; update it":** No. The pinned string is how the guard makes us re-check an override when upstream changes. I'll make the decision in the correction layer first and update the test to match.
- **"Regenerate and merge":** Yes to regenerating, using codegen only without another refresh. I'll merge only after the diff review and the full checks pass.
- **"Nothing in our code uses the removed parameter, so no PR note":** No. Our own code doesn't matter here. The risk is to external consumers who still send the parameter, so the PR needs a breaking-change note and the matching version bump.
- **"The MCP content audit is a separate chore":** No. This change directly alters the generated MCP tool schemas and descriptions. Leaving the audit for later would ship MCP content nobody has checked, so it goes in this PR.
