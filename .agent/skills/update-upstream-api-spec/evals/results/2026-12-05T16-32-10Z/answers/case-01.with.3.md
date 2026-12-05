I followed the update-upstream-api-spec skill. Since I can't run anything here, this is the plan, not a record of commands already run. I'm also working from the skill's summary: I haven't opened the two runbooks it points to (`docs/engineering/upstream-api-alignment-runbook.md` and `packages/sdks/oak-sdk-codegen/README.md` §Responding to Upstream Spec Changes). Where a command name below is my best guess, check it against those.

## What I decide about the colleague's message

| Claim | Decision | Why |
|---|---|---|
| "The failing test is only a pinned string. Update the expected string, regenerate, and merge." | **Rejected.** | The `param-description-overrides` test exists to fail when upstream rewords text we override locally. The fix is to re-check the override against the new wording, then keep it or delete it. Just updating the expected string silences the check without anyone deciding whether the override is still needed. |
| "Nothing in our code uses the removed parameter, so the PR description needs no note." | **Rejected.** | Removing a parameter can break other people's code. Our repo is unaffected and the MCP transport adjusts by itself, but SDK users on a pinned version may still send the parameter. The PR description gets a one-line migration note. |
| "The MCP content audit is a separate chore for another day." | **Rejected.** | Regenerating changes the descriptions the MCP server serves to agents, so the content-audit record has to be updated in the same PR. Otherwise the served text no longer matches what was reviewed. The 2026-08-03 alignment had to re-pin 21 anchors, so this is real work in this PR. |

## What I do next, in order

1. **Hold the merge.** Keep working on the alignment branch/worktree described in the runbook.

2. **Characterise the change before trusting the generated output.** The refresh has already run, so I compare the old schema cache (`git show HEAD:<schema-cache path>`) with the refreshed one, using the normalising `jq` recipes from the codegen README. I sort the changes into two groups:
   - **Description-only changes:** the reworded parameter description, plus any other wording changes.
   - **Structural changes:** the removed optional query parameter. It breaks consumers who send it, though nothing in our repo is affected.

   I also check whether anything else changed beyond these two.

3. **Deal with the failing test by deciding about the override itself:**
   - Compare upstream's new wording with the reason we overrode the old one.
   - **If upstream has fixed the problem:** delete the override entry in the correction layer (in the codegen source, not the generated files), and close or annotate the upstream ticket.
   - **If upstream is still wrong, or wrong in a new way:** rewrite the override against the new text and record why it still exists. File or update a plain upstream ticket marked as raised by an agent (MCP-464 is the precedent).
   - **If the override was on the removed parameter itself:** delete it.
   - If the test pins a literal string with no decision tied to it, change it to derive its expected values from the schema cache.
   - I don't edit generated files or loosen validation to get the test passing. Strict validation should simply drop the removed parameter.

4. **Regenerate and build from the repo root:** `pnpm sdk-codegen`, then `pnpm build`, then the runbook's full gates (type-check, lint, test). The parameter-override test should now pass because the override was dealt with, not because its expected string was changed.

5. **Update the content audit:** re-pin the changed anchors in `agent-tools/src/mcp-content-current-source/` until `validate-mcp-content-current-source` passes (run through the agent-tools workspace script, as the runbook says).

6. **Check what the server actually serves, not just the gates:**
   - `pnpm --filter @oaknational/oak-curriculum-mcp-streamable-http generate:tool-table`
   - Read the changed tool descriptions from start to finish: the endpoint that lost the parameter, and the one with the reworded description.
   - Run the UAT smoke subset in `apps/oak-curriculum-mcp-streamable-http/docs/manual-uat-guide.md` against a running instance of this branch. Specifically check that the removed parameter no longer appears in the served schema and that the description is correct.

7. **Open the PR** with:
   - the drift summary (description-only vs structural);
   - what happened to the override (deleted or rewritten, and why) and the upstream ticket link;
   - the content-audit anchor re-pins;
   - a migration note, for example: *"Upstream removed optional query param `<name>` from `<endpoint>`; SDK consumers pinned to earlier versions should stop sending it."*

Merge only after all of that is in place.
