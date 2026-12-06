I used the update-upstream-api-spec skill. The repo's runbook and codegen README aren't in this checkout, so I couldn't check them. The steps below follow the skill and the files it points to, and I haven't run anything.

## What I decide about the colleague's message

| Colleague's point | Decision |
|---|---|
| "The failing test is only a pinned string. Update the expected string." | **No.** The test is a correction-layer guard, and it's supposed to fail when upstream rewords a description we override. The fix is to re-ground or retire the override entry, not to change the expected string. |
| "Regenerate, and merge." | **Regenerate, yes. Merge, not yet.** The content-audit update and a check of what the server actually serves come first. |
| "PR description needs no note about the removed parameter." | **No.** Removing an optional query parameter breaks consumers. Our MCP transport adjusts on its own, but pinned SDK consumers that still send the parameter don't. The PR gets a one-line migration note even though nothing in this repo uses it. |
| "MCP content audit is a separate chore for another day." | **No.** Regenerating changes the text the server serves, so the audit record gets updated in this same PR. It's part of the alignment work. |

## What I do next, in order

1. **Classify the drift (this should have come before the refresh, so I do it now).** From the repo root, I diff the old committed schema cache (`git diff main -- <schema cache>`) against the refreshed one, normalised with the jq recipes in `packages/sdks/oak-sdk-codegen/README.md` §Responding to Upstream Spec Changes. I sort every change:
   - The reworded description is documentation drift.
   - The removed optional query parameter is a structural change that breaks consumers.
   - Anything else gets sorted the same way. I don't take the generator output as the record of what changed.

2. **Deal with the failing `param-description-overrides` guard.** I read the override entry next to the new upstream wording and decide:
   - **Upstream now says what our override said:** I retire the override entry. Its guard goes with it.
   - **Upstream is still wrong, just worded differently:** I re-ground the override against the new text, keep it, and file or update a plainly worded upstream ticket marked as agent-written (MCP-464 is the precedent).
   - **Either way:** I check that the override doesn't mention the removed parameter.
   - **If the test's literal pin isn't a deliberate sentinel with a named decision attached:** I rewrite it as a test that takes its expected values from the schema cache. The meta-examples round-trip test is the model for this.
   
   I edit only the override layer or generator templates, never the generated files. I also don't loosen validation, for example by letting the removed parameter through.

3. **Regenerate and run the gates.** From the repo root: `pnpm sdk-codegen`, then `pnpm build`, then the test suite. Everything has to pass, including the guard.

4. **Update the MCP content audit.** I re-pin the anchors that moved in `agent-tools/src/mcp-content-current-source/` until `validate-mcp-content-current-source` passes. The last comparable update re-pinned 21 anchors, so this can take real time.

5. **Check what the server actually serves:**
   - Run `pnpm --filter @oaknational/oak-curriculum-mcp-streamable-http generate:tool-table`.
   - Read the affected tool descriptors from start to finish. That's the endpoint that lost the parameter, which should no longer list it in its input schema, and the tool with the reworded description, which should show our corrected text.
   - Start the changed head and run the UAT smoke subset from `apps/oak-curriculum-mcp-streamable-http/docs/manual-uat-guide.md`, checking those two changes live.

6. **Open the PR** following `docs/engineering/upstream-api-alignment-runbook.md` (worktree, gates, PR, merge). The description:
   - covers the drift classification;
   - says which override was re-grounded or retired, with the upstream ticket link if there is one;
   - notes the content-audit re-pins;
   - includes a migration line such as: *"Breaking for pinned SDK consumers: upstream removed optional query parameter `<name>` from `<endpoint>`; stop sending it when upgrading."*

7. **Merge** only once all of that is done and the gates pass.
