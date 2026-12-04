I'm not following one part of the handoff note. **I won't rebase or force-push.** The repo's PR procedure says changes coming in from the default branch are always merged, never rebased, whether or not the branch has been pushed, "whatever a handoff or plan line says." The owner's ruling: "anything coming in from main must always be merged, not rebased, we must maintain the shared history." These three commits are already on the remote, so a rebase would rewrite history other things may depend on. A merge brings the branch up to date and the conflict gets resolved once, in the merge commit. Opening the PR stays in the plan.

Here's what I would do, in order:

**1. Check the actual state before changing anything**
```sh
git remote set-head origin --auto
DEFAULT=$(git symbolic-ref --short refs/remotes/origin/HEAD | sed 's#^origin/##')
git fetch origin "$DEFAULT" feat/window-parser
git switch feat/window-parser
git status -sb                                   # tree must be clean
git log --oneline origin/feat/window-parser...HEAD   # local and remote should match
git log --oneline HEAD..origin/"$DEFAULT" | wc -l    # expect 14
git merge-tree --write-tree HEAD origin/"$DEFAULT"   # names the conflicting file without touching the tree
```
If local and remote differ, I stop and work out why before going further. The previous session could have pushed something the note doesn't mention.

**2. Open a draft PR now**
A pushed branch with no PR is work outside review, and the procedure says to open its draft as soon as it's found. I'd open it as the bot on the current head:
```sh
pnpm agent-tools merge-bot pull-request open --help   # confirm the flags first; I haven't checked them
pnpm agent-tools merge-bot pull-request open ...      # draft, base = $DEFAULT, head = feat/window-parser
```
Then I'd check that the new PR has the repo's fleet-authorship label, if the clone is configured to add one, and post the opening on the coordination stream. A found branch counts toward the work-in-progress limit like an outside PR, and the Director decides where it goes in the merge order.

**3. Merge main in and resolve the conflict**
```sh
git merge origin/"$DEFAULT"
# resolve the one conflicting file by hand
git add <file> && git commit      # keep the default merge message
```
If the conflicting file is an `.agent` continuity, state or memory file, I resolve it as a hand-written union, because git's line merge corrupts those. If it needs more than simple appending from both sides, I stop and hand it to the Director rather than resolving it myself.

**4. Push as the bot (not a plain `git push`, and no `--force`)**
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
The pre-push hook runs the full check suite, so a clean push counts as local proof that the checks pass. If it fails, I fix it and push once more.

**5. Write the description and mark the PR ready**
I'd fill in `.github/pull_request_template.md` from the diff itself rather than the earlier session's summary: what changed and why, what reviewers should look at, and what was left out. I'd also state the sign-off class (A/B/C) with a one-line reason; a parser is likely B or C depending on where it runs. Then I'd re-read the PR to confirm the description edit actually saved, and mark it ready.

**6. After opening**
- Collect all review feedback through GraphQL: review threads, all comments, all checks, and Sonar issues.
- Check readiness with `mergeStateStatus`, not `mergeable`.
- Request no human reviewers.
- If the PR ends up green, with every thread settled and the reviews it needs bound to the latest commit, merge it with `merge-bot merge` as a merge commit (never squash or `--admin`), tell you at that moment, and delete the branch with `merge-bot retire`.

I didn't run anything. The only exact flags I haven't confirmed are those for `merge-bot pull-request open`, which is why step 2 starts with `--help`.
