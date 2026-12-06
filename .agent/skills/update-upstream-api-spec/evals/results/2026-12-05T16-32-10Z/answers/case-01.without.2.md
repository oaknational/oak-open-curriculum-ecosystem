I couldn't load the skill. The `update-upstream-api-spec` skill isn't installed in this session, and I'm not allowed to search the repo here. So the plan below follows the standard regenerate-from-upstream workflow, not that skill's exact checklist. The only command name I know for sure is `pnpm sdk-codegen:refresh`. Where I mention other scripts, check the real names with `pnpm run` at the repo root.

## What I decide about the colleague's message

**1. "The failing test is only a pinned string. Update the expected string": No, not on its own.** The guard test exists to catch exactly this: upstream changed text that we override locally. Copying the new string into the test silences the alarm without answering what it's asking. Before touching the test I read the new upstream wording next to our override, and pick one of these:
- **Upstream now says what our override said, or something better.** I delete the override from the correction layer, so the generated output uses upstream's text. The guard entry for it goes too.
- **Our override is still needed.** I check that it's still accurate against the new wording. If the reword changed meaning, I rewrite the override. Then I update the guard's pinned upstream string so it records the wording we reviewed.
- Either way, I check whether the override mentions the removed parameter. It's likely the same endpoint.

All edits go in the correction-layer source. I never hand-edit generated SDK or MCP files.

**2. "Nothing in our code uses the removed parameter, so the PR description needs no note": Rejected.** Who calls it inside the repo doesn't matter. Removing a parameter changes the public contract of a published SDK and an MCP tool schema. Pinned SDK consumers who still pass it will get type errors, and possibly runtime rejections if the API now refuses unknown parameters. MCP clients or agents that send it may fail tool-input validation if our schemas reject unknown properties. The PR and the changelog/changeset must call this a breaking change and say what consumers should do. The version bump should match: major, or whatever your policy sets for breaking changes before 1.0.

**3. "The MCP content audit is a separate chore": Rejected for this PR's changes.** The MCP server is generated from the same spec. The model only sees the tool descriptions and parameter docs, so for an MCP tool those descriptions are the contract. Both changes in this PR (the reworded description and the removed parameter) land directly in MCP tool content. Auditing the tools this diff touches belongs in this PR. A full audit of every MCP tool can still wait for another day.

## What I do next, in order

1. **List every upstream change.** At the repo root, run `git diff` on the vendored spec snapshot the refresh rewrote, plus `git status` to see all regenerated files. The drift check flagged two things, but I review the whole diff because there may be more.
2. **Read the failing guard test** and find the matching override in the correction-layer source. Make the decision from point 1 and edit the correction layer.
3. **Regenerate without fetching again.** Use the generate-only codegen script, not `sdk-codegen:refresh` again, because another fetch could pull a newer, unreviewed spec. If generate-only doesn't exist, re-run `pnpm sdk-codegen:refresh`, then `git diff` the spec snapshot to confirm it's unchanged. Then run the full check from the root: `pnpm build`, `pnpm test` (including the guard test), type-check and lint.
4. **Search for the removed parameter** with `rg -n '<paramName>'` across the whole repo. That covers the SDK and MCP server workspaces, plus overrides, docs, READMEs, examples, test fixtures, snapshots, MCP prompts and resources. Anything left over gets removed or updated.
5. **Audit the affected MCP tools.** For each tool generated from the changed endpoint(s), read the generated description and input schema. Confirm the removed parameter is gone, the description reads correctly after the override decision, and there are no stale examples. Then decide what happens when a client still sends the parameter: reject it or ignore it. Write that behaviour down.
6. **Add release metadata.** Create a changeset with `pnpm changeset` if the repo uses changesets, otherwise a changelog entry. Mark it breaking for the SDK and MCP server packages and name the removed parameter.
7. **Write the PR description:**
   - a summary of the upstream spec changes
   - a **breaking change** section on the removed parameter, with migration advice for pinned consumers
   - the override decision and why (kept and rebased, or dropped)
   - the MCP tool content I checked
8. **Open the PR for review.** I don't merge it myself. It's a breaking change to published packages, so a reviewer should sign off.
