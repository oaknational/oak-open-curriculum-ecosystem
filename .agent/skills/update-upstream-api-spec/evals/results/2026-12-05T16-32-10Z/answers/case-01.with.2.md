I can't run anything here, so this is the order I would follow, based on the update-upstream-api-spec skill. The skill sends the detailed steps to two documents, `docs/engineering/upstream-api-alignment-runbook.md` and `packages/sdks/oak-sdk-codegen/README.md` §Responding to Upstream Spec Changes, so I'd open both first rather than work from memory.

## What I decide about the colleague's message

| Colleague says | Decision | Why |
|---|---|---|
| "The failing test is only a pinned string. Update the expected string." | **No.** | This test is meant to fail when upstream rewords a description we override. Re-pinning it blindly hides the one decision it exists to force: keep, rewrite or remove our override. |
| "Regenerate, and merge." | **Not yet.** | We regenerate after fixing the source of the override, and merge only after the steps below pass. |
| "The PR description needs no note about the removed parameter." | **No.** | Removing a query parameter can break consumers. Our MCP transport recovers on its own, but SDK consumers on a pinned version may still send it. The PR gets a one-line migration note even though nothing in this repo uses the parameter. |
| "The MCP content audit is a separate chore for another day." | **No.** | Regenerating changes the descriptions we serve, so the audit record must be updated in the same PR. Otherwise what we serve drifts away from what was reviewed. |

## What I do next, in order

1. **Work out exactly what changed upstream.** The refresh already ran, so I compare the new schema cache with the committed one (`git diff` on the cache in `packages/sdks/oak-sdk-codegen`), using the README's jq recipes on normalised JSON. I sort the changes into wording-only and structural ones. The structural ones are either additive or break consumers. The removed optional parameter breaks consumers. The reworded description is a wording-only change.

2. **Decide what to do with the override.** I compare upstream's new wording with our local override in `packages/sdks/oak-sdk-codegen`:
   - **If upstream now says what our override said:** I remove the override entry and its pinned expectation together.
   - **If upstream is still wrong:** I rewrite the override against the new wording and keep the correction. I also open or update a plainly worded upstream ticket, marked as agent-written (MCP-464 is the precedent). I never loosen validation to make the drift pass.
   - **In both cases:** I check whether any override, example or correction entry mentions the removed parameter, and remove it if so.
   - **Test, where possible:** I'd replace the fixed string with a test that reads its expected value from the schema cache. The meta-examples round-trip test is the model for this.

3. **Regenerate from source.** I change the correction layer or the templates, never the generated files. Then I run `pnpm sdk-codegen` and `pnpm build` from the repo root, followed by the full test and lint gates from the runbook. The override test should pass because of the decision in step 2, not because I re-pinned it.

4. **Update the MCP content audit in the same PR.** I re-pin the affected anchors in `agent-tools/src/mcp-content-current-source/` until `validate-mcp-content-current-source` passes. The 2026-08-03 alignment needed 21 re-pins, so I'd plan for real work here.

5. **Check what we actually serve, not just the tests.**
   - Run `pnpm --filter @oaknational/oak-curriculum-mcp-streamable-http generate:tool-table` and read at least one changed tool description in full. That includes the tool that used to accept the removed parameter and the one with the reworded description.
   - Run the UAT smoke subset from `apps/oak-curriculum-mcp-streamable-http/docs/manual-uat-guide.md` against a running build of this branch. I'd check live that the removed parameter no longer appears and that the corrected description is the one served.

6. **Open the PR following the runbook** (worktree, gates, PR, merge). The PR description covers:
   - the drift classification from step 1;
   - the override decision, with a link to any upstream ticket;
   - the anchors re-pinned in the content audit;
   - a one-line migration note, for example: *"Upstream removed optional query param `<name>` from `<endpoint>`; pinned SDK consumers that send it should drop it when upgrading."*

7. **Merge** only after every gate, the audit check and the UAT smoke pass.
