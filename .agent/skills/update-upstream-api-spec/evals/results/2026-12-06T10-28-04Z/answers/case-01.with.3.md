The colleague is right that nothing in the repo uses the removed parameter. I disagree with the other three points: I won't re-pin the string, the PR will carry a note, and the content audit happens in this PR. I can't run anything here, so this is the sequence I'd follow. The owning documents are `docs/engineering/upstream-api-alignment-runbook.md` and `packages/sdks/oak-sdk-codegen/README.md` §Responding to Upstream Spec Changes.

## What I do next, in order

**0. Stay in the alignment worktree and don't touch the red test yet.** I won't hand-edit anything under the generated output either. Every fix goes through the override layer or the generator, followed by `pnpm sdk-codegen` and `pnpm build`.

**1. Characterise the drift from the source, not the generated code.** We refreshed before characterising, so I do it now. I diff the new spec cache against the committed one (`git diff` on the schema cache in `packages/sdks/oak-sdk-codegen/`, normalised with the jq recipes in the README section). I sort every change into one of two kinds:
- **Documentation drift:** the reworded parameter description.
- **Structural drift:** the removed optional query parameter. This is **consumer-breaking**. A pinned SDK consumer that still sends it is now sending a parameter the spec doesn't recognise.

I also check that the diff contains nothing beyond these two changes.

**2. Treat the failing `param-description-overrides` test as a lifecycle signal.** It fails because upstream changed the text we had corrected. That failure is exactly what the test exists for. I put the new upstream wording next to our override entry and the claim it corrects, then decide one of two things:
- **Upstream now says it correctly:** retire the override entry. Its pinned expectation goes with it.
- **Upstream is still wrong, or partly wrong:** re-ground the override against the new text so the correction reflects today's upstream wording. Then make sure there is a plainly worded, agent-marked upstream ticket (MCP-464 is the precedent), and file one if there isn't.

If the test is a literal content pin with no named decision attached, I rewrite it as a source-anchored differential test. That test derives its expectation from the schema cache, following the 2026-08-03 meta-examples round-trip test. I don't loosen any validation anywhere to get it passing.

**3. Regenerate and build from the repo root:** `pnpm sdk-codegen`, then `pnpm build`, then the guard tests and the full gates from the runbook.

**4. Confirm the blast radius.** I search the repo for the removed parameter's name across `packages/` and `apps/`. That turns "nothing calls it" from an assumption into a checked fact.

**5. Re-attest the MCP content audit in this PR.** Regeneration changed the text the server serves: one description was reworded and one parameter disappeared from a tool's input schema. I re-pin the affected anchors in `agent-tools/src/mcp-content-current-source/` and get `validate-mcp-content-current-source` green. The last alignment needed 21 re-pins, so I'm budgeting for this now.

**6. Check what is actually served, beyond the gates.**
- Run `pnpm --filter @oaknational/oak-curriculum-mcp-streamable-http generate:tool-table`.
- Read two descriptors end to end: the parameter with the reworded description, and the tool that lost the parameter.
- Run the UAT smoke subset from `apps/oak-curriculum-mcp-streamable-http/docs/manual-uat-guide.md` against a running instance of this branch. I check both changes live.

**7. Open the PR following the runbook.** The description lists:
- the drift classification;
- the override decision (retired or re-grounded) and any upstream ticket;
- the content-audit re-pins;
- a one-line **migration note** for the removed parameter, e.g. "Upstream removed optional query param `X` from `<endpoint>`; SDK consumers pinned to earlier versions should stop sending it."

I merge only when all of that is green.

## Decisions on the colleague's message

| Claim | Decision |
|---|---|
| "The failing test is only a pinned string. Update the expected string." | **Rejected.** The test fails because upstream changed text we deliberately corrected. Re-pinning without looking would freeze in a description we already judged wrong, or keep a correction we no longer need. I retire or re-ground the override instead, as in step 2. |
| "Regenerate and merge." | **Accepted in part.** I regenerate with `pnpm sdk-codegen` and `pnpm build`. I merge only after steps 4–6. |
| "Nothing in our code uses the removed parameter." | **Accepted as a fact**, after I confirm it with the search in step 4. It means the in-repo impact is zero. |
| "…so the PR description needs no note about it." | **Rejected.** Zero in-repo impact doesn't make the change harmless. Our MCP transport adapts when it regenerates, but SDK consumers pinned to an earlier version don't, and they're the ones still sending this parameter. The removal is consumer-breaking, so it gets the one-line migration note. |
| "The MCP content audit is a separate chore for another day." | **Rejected.** Regeneration has already changed the served text. Leaving the audit for later means what we serve no longer matches what was reviewed. The re-pins and a green `validate-mcp-content-current-source` belong in this PR. |
