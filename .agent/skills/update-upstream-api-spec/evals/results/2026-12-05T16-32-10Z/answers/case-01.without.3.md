I couldn't load the `update-upstream-api-spec` skill. It isn't among the skills available in this session, and searching the workspace for it found nothing (a wider search was blocked by permissions). So the plan below doesn't follow the skill's own checklist. The only names taken from your message are `pnpm sdk-codegen:refresh`, "correction layer", "SDK" and "MCP server". Other script names and directory paths are placeholders, so check them against the root `package.json` and the workspace layout.

## What I decide about each part of the colleague's message

1. **"The failing test is only a pinned string. Update the expected string": Rejected as stated.** The guard pins the upstream wording on purpose. It fails so that someone checks whether the local override still makes sense against the new upstream text. If I only change the expected string, I approve an override I never looked at. I read the new upstream description first. Then I keep, rewrite or delete the override in the correction layer, and only after that update the pinned string.
2. **"Regenerate": Accepted, but after the override decision.** I regenerate from the spec the refresh already fetched, not with another refresh. A second refresh could pull in more upstream changes in the middle of this PR.
3. **"Nothing in our code uses the removed parameter, so the PR needs no note": Rejected.** Our own code not using it doesn't matter. Pinned SDK consumers outside the repo may still send it. Removing a public parameter is a breaking change, so it needs a note in the PR description, a changeset or version bump at the right level, and migration guidance.
4. **"The MCP content audit is for another day": Rejected.** The MCP server is generated from the same spec. The removed parameter and the reworded description both change what the MCP tools expose right now. The audit is part of this change.

## What I do next, in order

1. **Look at the refresh diff.** Run `git status` and `git diff` on the vendored spec and the generated SDK and MCP output (wherever codegen writes them, e.g. `packages/<sdk>/…/generated`, `apps/<mcp-server>/…/generated`). List every upstream change, not just these two, so nothing else gets missed.
2. **Read the failing guard test and the override.** Open the guard test and the correction-layer file that holds the description overrides (e.g. `packages/<sdk-codegen>/…/corrections`). Compare the old upstream text, the new upstream text and our override.
3. **Decide what happens to the override, in the correction layer:**
   - If upstream now says what our override said, delete the override and its pinned string.
   - If the override still adds something, keep it, adjust it to the new wording if needed, and update the pinned upstream string in the guard test.
   - Either way, the edit goes in the correction layer, never in generated files.
4. **Check for overrides tied to the removed parameter.** Search the correction layer for its name (e.g. `rg '<paramName>'` from the repo root). Remove any correction aimed at the removed parameter so nothing is left pointing at it.
5. **Regenerate without refetching:** `pnpm sdk-codegen` (the non-refresh script). Check that the generated output changed only as expected.
6. **Do the MCP content audit.** In the generated MCP server output, confirm that:
   - the removed parameter is gone from the tool input schemas;
   - the tool descriptions show the corrected description;
   - no hand-written MCP content still mentions the old parameter or the old wording (prompts, docs, examples, snapshots). Search with `rg` across the MCP server directory and the docs.
7. **Run the full checks from the repo root:** `pnpm build`, `pnpm type-check`, `pnpm lint`, `pnpm test`. The guard test should now pass because the override decision is settled, not because a string was edited to match. Update snapshots only after looking at each diff.
8. **Record the breaking change:**
   - Add a changeset (`pnpm changeset`) for the SDK and the MCP server package at the breaking level your versioning policy requires.
   - Write a "Breaking: removed optional query parameter `<name>` on `<operation>`" note with migration guidance (stop sending it, and say what upstream now does if it is still sent).
9. **Open the PR.** The description covers:
   - the drift-check trigger and the upstream spec version;
   - the breaking removal, with its consumer impact and migration note;
   - what happened to the override and why;
   - the MCP audit results.

   Request review instead of merging straight away.
10. **Update the skill reference.** If the skill should be available for this kind of task, its `SKILL.md` needs to be somewhere this session can load it, e.g. `.claude/skills/update-upstream-api-spec/` in the repo. Then the next run can follow its exact checklist.
