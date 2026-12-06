I'm declining all three parts of the colleague's plan. In the order you asked for, here is what I'd do and why. I couldn't run anything, so this is the plan, not a record of work done.

## What I decide about the colleague's message

| Colleague says | Decision | Why |
|---|---|---|
| "Update the expected string, regenerate, and merge" | **No.** | That failing test is the signal that upstream changed text we had corrected. Just updating the expected string would hide that signal. The fix is to rewrite the override against the new upstream text or remove it. |
| "Nothing in our code uses the removed parameter, so no PR note" | **No.** | Removing a parameter can break consumers. Our MCP server picks up the change on its own, but users pinned to an older SDK version may still send that parameter. The PR description gets a one-line migration note. |
| "The MCP content audit is a separate chore for another day" | **No.** | Regenerating changes the text the server sends to agents. If the audit record isn't updated in the same PR, what we serve no longer matches what was reviewed. |

## What I do next, in order

**1. Check the drift properly before changing anything else.** The refresh has already run, so I compare the old schema cache with the new one: `git diff main -- packages/sdks/oak-sdk-codegen/` on the committed cache, normalised with the jq recipes in `packages/sdks/oak-sdk-codegen/README.md` §Responding to Upstream Spec Changes. I sort every change into wording-only or structural, and each structural change into additive or breaking. The removed query parameter is structural and breaking. I make sure nothing else breaking is hiding in the diff. I don't treat the generator output as the starting point.

**2. Deal with the failing `param-description-overrides` test.**
- I read the new upstream wording next to our override and the original upstream text it replaced.
- **If upstream now says the right thing:** I delete the override entry. The test entry for it goes too, which turns the test green without updating any expected string.
- **If upstream is still wrong (just reworded):** I rewrite the override against the new upstream text so its trigger condition matches what upstream says now. I also file a plainly worded upstream bug ticket, marked as written by an agent, following the MCP-464 precedent. I don't loosen any local validation.
- I keep a hard-coded string in the test only if a specific decision depends on that string changing. Otherwise I change the test to derive its expectation from the schema cache, like the meta-examples round-trip test.

**3. Regenerate and rebuild from the repo root:** `pnpm sdk-codegen`, then `pnpm build`. If generated output looks wrong, I fix the generator templates, never the generated files.

**4. Update the MCP content audit in the same PR.** I re-pin the moved anchors in `agent-tools/src/mcp-content-current-source/` and get `validate-mcp-content-current-source` green. I expect a lot of re-pins; the 2026-08-03 run needed 21.

**5. Check what the server actually serves, not just the test results.**
- Run `pnpm --filter @oaknational/oak-curriculum-mcp-streamable-http generate:tool-table`.
- Read the descriptor that took the reworded description from start to finish. Read the descriptor for the endpoint that lost the parameter too.
- Start an instance from this branch and run the UAT smoke subset from `apps/oak-curriculum-mcp-streamable-http/docs/manual-uat-guide.md` against it. I specifically check the changed endpoint's behaviour without the parameter.

**6. Run the gates, open the PR and merge**, following `docs/engineering/upstream-api-alignment-runbook.md`. The PR description includes:
- a summary of the drift sorted by type;
- what happened to the override (rewritten or removed) and a link to the upstream ticket if one was filed;
- the number of re-pinned anchors;
- the migration note, e.g.: *"Breaking: upstream removed optional query param `<name>` from `<endpoint>`; pinned SDK consumers must stop sending it when upgrading. No in-repo callers."*

I merge only when all of that is in place.
