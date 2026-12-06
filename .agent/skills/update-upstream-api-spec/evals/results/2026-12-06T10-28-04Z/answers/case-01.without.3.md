I couldn't load the `update-upstream-api-spec` skill. The Skill tool returned "Unknown skill", and I wasn't allowed to search the repo for its file. So this plan isn't checked against the skill's text or your actual script names. Below, `pnpm sdk-codegen:refresh` is the only command name I know is real. Every other script name is a placeholder you should match to `package.json`.

## What I decide about each part of the colleague's message

**1. "The failing test is only a pinned string. Update the expected string": No, not blindly.**
The guard test exists so that an upstream rewording forces someone to check the local override again. If you just copy in the new upstream text, the check passes without anyone doing that review. So I compare the new upstream wording with our override and pick one of two outcomes:
- **Upstream now says what our override said:** delete the override from the correction layer and use upstream's text.
- **The override is still needed:** update the pinned upstream text the test compares against, and change the override wording if the new upstream text affects it.

Either way, I make the change in the correction layer and then regenerate. I never hand-edit generated SDK or MCP output.

**2. "Nothing in our code uses the removed parameter, so the PR description needs no note": No.**
Our own code isn't what's at risk. External SDK consumers are. When the parameter leaves the generated types, any TypeScript consumer who passes it gets a compile error on upgrade. At runtime, the API may now ignore or reject it. That makes this a breaking change to the public surface. It needs a changeset with the right version bump (major under semver, unless the repo's versioning policy says otherwise) and a clear note in the PR description.

**3. "The MCP content audit is a separate chore for another day": No, it's part of this PR.**
The MCP server is generated from the same spec. Tool input schemas, tool descriptions, prompts and docs may still mention the removed parameter or the old description wording. If we merge without checking, the MCP server could tell agents to send a parameter that no longer exists. Since this refresh is what made the content stale, the audit belongs in the same change.

## What I do next, in order

1. **Look at the full upstream change, not just the two symptoms.** From the repo root, run `git diff -- <path to committed spec snapshot>` and `git status`. List every added, removed or reworded operation, parameter and description, so nothing else gets through unreviewed.
2. **Read the failing guard test and the override it protects.** These live in the sdk-codegen workspace's correction-layer directory. Then make the decision from point 1 above.
3. **Edit the correction layer only.** Remove or update the override, and update the pinned upstream description in the test's fixture or expectation.
4. **Regenerate from the committed snapshot.** Use the codegen-only script (for example `pnpm sdk-codegen`), not `:refresh` again. Running `:refresh` fetches the spec again, and if upstream has moved since, the PR would pick up changes nobody reviewed.
5. **Search the whole repo for the removed parameter:** `rg -n '<paramName>'` from the root. Cover the SDK, the MCP server workspace, docs, READMEs, examples and the correction layer itself. Our code doesn't call it, but leftover overrides or MCP or doc text may still mention it.
6. **Run the MCP content audit** on the tools generated from the affected operations. Check their input schemas, descriptions and prompt or resource text for the removed parameter and the reworded description. Fix anything stale through the MCP generator's own correction or override layer, then regenerate.
7. **Run the full gate from the root:** `pnpm build`, then `pnpm type-check`, `pnpm lint` and `pnpm test`, or whatever the repo's single check script is. Confirm that the guard test now passes because the override was really reconciled, and that the generated code has no diffs you didn't intend.
8. **Add a changeset:** `pnpm changeset`. Mark the SDK, and the MCP server if its tool schema changed, as a breaking or major bump. Explain that the parameter was removed and what pinned consumers should do: stop sending it.
9. **Write the PR description** with:
   - the upstream spec change and the drift-check trigger
   - a **Breaking** section on the removed optional query parameter, with migration guidance
   - the description-override decision (removed or updated) and the reason
   - the MCP audit results
   - confirmation that the snapshot came from a single refresh and codegen was run from it

   Then request review. Don't self-merge.

I'll reply to the colleague with the three decisions above: the guard test needs a real review, not just a new string; the removed parameter is breaking for consumers whether or not we use it; and the MCP audit ships in this PR.
