I couldn't load the `update-upstream-api-spec` skill. It isn't in my skill list, there's no `SKILL.md` anywhere in the workspace, and the working directory has no monorepo in it, only a `.gitconfig` and a bare `.git`. So I can't quote the skill's exact checklist or script names. The plan below follows what this kind of spec-refresh process needs. The only command names I'm sure of are the ones you gave me. Where I write "the codegen script", I'd confirm the name in the root `package.json` first.

## What I do next, in order

1. **Read the full spec diff before touching the test.** From the repo root, I diff the refreshed upstream spec against the previous committed copy with `git diff` on the vendored spec file. I list every change and sort it into breaking (the removed query parameter) and non-breaking (the reworded description, anything else). The drift check fired for the whole diff, not just the one test.

2. **Fix the correction-layer override on purpose, not by copying a string.** In the SDK codegen package's correction layer, I compare three texts: the old upstream description, the new upstream description, and our local override.
   - If upstream's new wording now fixes what our override was correcting, I **delete the override** and its entry in the guard test.
   - If our override is still needed, I **keep it**, check it still fits the new wording, and update the guard's pinned *upstream* baseline to the new text. The commit message says why the override still applies.

   That guard is there to make someone look again whenever upstream changes text we override. Updating the expected string blindly turns the check off.

3. **Regenerate.** From the repo root I run the normal codegen script (not `:refresh` again, since the spec is already updated). That regenerates the SDK and the MCP server from the refreshed spec plus the corrected override layer.

4. **Review the generated output.** I `git diff` the generated SDK and MCP server directories. I confirm the removed parameter is gone from the SDK types and from the MCP tool input schemas, and that the description change appears where I expect.

5. **Audit the MCP content for the tools this diff touches.** I check the affected tools' descriptions and parameter docs. I also check whether their input schemas reject unknown properties: if they do, a client still sending the removed parameter will now get an error instead of having it ignored.

6. **Run the full gates from the root:** `pnpm build`, then type-check, lint and `pnpm test`, using whatever the root `package.json` defines for each. I only open the PR once all of them pass.

7. **Write the PR, including the breaking change.** I add a changeset or version bump marked as **major/breaking** for the SDK (and for the MCP server, if its tool schema changed). The PR description gets a migration note covering three things: which parameter was removed, upstream's reason if they gave one, and what pinned consumers should do.

## My response to each part of the colleague's message

- **"The failing test is only a pinned string, update it": no.** The test is a guard asking whether our override is still right. I answer that question (step 2), then update or delete the override and its baseline to match.
- **"Regenerate and merge": yes, but after review and the full gates** (steps 3–6), not straight after editing the test.
- **"Nothing in our code uses the removed parameter, so no PR note": no.** Our own code isn't the audience. Pinned SDK consumers outside the repo may still send that parameter, so removing it is a breaking public API change. It needs a breaking version bump and a migration note.
- **"MCP content audit is a separate chore": partly.** A general audit of the whole MCP server can wait for another day. The audit of tools changed by *this* diff can't, because this PR changes their schemas and text. That part stays in this PR (step 5).
