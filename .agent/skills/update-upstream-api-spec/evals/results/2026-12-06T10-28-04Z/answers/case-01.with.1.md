I'm accepting one part of your colleague's message and turning down three. The part I accept: nothing in this repo calls the removed parameter, so no in-repo code needs to change for it. The three I turn down: re-pinning the string, leaving the removal out of the PR description, and putting off the content audit. Here is the order I'd work in.

I couldn't open the repo's runbook (`docs/engineering/upstream-api-alignment-runbook.md`) or the codegen README; access was denied in this session. So the steps below come from the skill itself. Where it hands off to those documents, follow their exact gate commands.

## What I do next, in order

**1. Characterise the drift now, even though the refresh already ran.**
The skill says to do this before regenerating. That step was skipped, so I do it now. From the repo root, I compare the committed schema cache on `main` with the refreshed one, using the normalised `jq` diff recipes in `packages/sdks/oak-sdk-codegen/README.md` §Responding to Upstream Spec Changes. I sort what I find into:
- **Documentation drift:** the reworded parameter description.
- **Structural drift, consumer-breaking:** the removed optional query parameter. Pinned SDK consumers may still send it, and with strict validation those requests will now be rejected.
- Anything else the diff shows, labelled additive or breaking.

I also check whether the reworded description belongs to the removed parameter itself. If it does, the override entry simply gets retired.

**2. Treat the failing test as the signal it's meant to be.**
I won't just update the expected string. The `param-description-overrides` guard is built to go red when upstream rewords something we correct locally, so that someone decides what happens to that correction. I read the new upstream wording against our override entry, and the answer is one of these:
- **Upstream now says it correctly:** retire the override entry and its test expectation together. The local correction is no longer needed.
- **Upstream is still wrong, just worded differently:** re-ground the override against the new text. I also file a plainly worded, agent-marked upstream ticket, following MCP-464. A bad upstream description gets reported upstream as well as corrected here.
- Where I can, I replace the literal pin with a test that takes its expected value from the schema cache, like the meta-examples round-trip test. A literal pin is only acceptable as a deliberate sentinel with a named decision behind it.

**3. Regenerate the proper way.**
All fixes go into the override layer or the generator templates, never into generated files. Then, from the repo root:
```
pnpm sdk-codegen
pnpm build
```
I don't loosen validation so that old clients sending the removed parameter still pass. That would break the strict-validation-at-boundary rule.

**4. Re-attest the MCP content audit in this PR.**
This is where I disagree with "another day". Regenerating changes the text the server serves, so the audit record has to be brought back in line in the same PR. That means re-pinning the anchors in `agent-tools/src/mcp-content-current-source/` until `validate-mcp-content-current-source` passes. The last alignment (2026-08-03) re-pinned 21 anchors, so I'd plan time for it. Merging without it means the served surface quietly drifts from the reviewed record.

**5. Check what the server actually serves, not just the gates.**
```
pnpm --filter @oaknational/oak-curriculum-mcp-streamable-http generate:tool-table
```
Then I read two descriptors end to end: the tool with the reworded parameter, and the tool that lost the parameter, to confirm it's no longer advertised. I also run the UAT smoke subset from `apps/oak-curriculum-mcp-streamable-http/docs/manual-uat-guide.md` against a running instance of this branch, checking the changed behaviour live.

**6. Run the gates, open the PR and merge, following the runbook.**
The worktree, full gate list, PR and merge steps are in `docs/engineering/upstream-api-alignment-runbook.md`.

## The PR description needs a note about the removed parameter
Having no callers in this repo doesn't make the change safe. The MCP transport recovers by itself, but pinned SDK consumers don't. So the PR description gets a one-line migration note: the parameter's name and the affected endpoint, and that SDK consumers must stop sending it. It also says whether the override was retired or re-grounded, and links the upstream ticket if one was filed.

## Your colleague's points
| Colleague's point | Decision |
|---|---|
| "Only a pinned string, update it" | **Rejected.** Retire or re-ground the override entry and report upstream if it's still wrong; prefer a test that reads from the schema cache. |
| "Regenerate" | **Accepted,** but only after the fix is in the override layer, with no hand edits to generated files. |
| "No PR note needed for the removed parameter" | **Rejected.** It's consumer-breaking, so it gets a one-line migration note. |
| "Content audit another day" | **Rejected.** It's re-attested in the same PR. |
| "Merge" | **Only after** the content-audit check passes and the served tool table and UAT smoke run have been checked. |
