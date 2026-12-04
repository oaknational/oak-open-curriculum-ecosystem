I'm going to **merge `main` into the branch instead of rebasing and force-pushing**. The handoff note asks for a rebase, but this repository's PR procedure forbids it: anything coming in from the default branch is merged, never rebased, whether or not the branch was pushed, "whatever a handoff or plan line says". The owner's reason is "we must maintain the shared history". This branch's three commits are already on the remote, so a rebase would rewrite commits others may rely on. A merge also means no force-push is needed.

These are the steps, in order:

**1. Confirm what I've inherited**
```sh
git fetch origin
git switch feat/window-parser
git status                                                 # must be clean
git log --oneline origin/feat/window-parser..HEAD          # expect nothing
git log --oneline HEAD..origin/feat/window-parser          # expect nothing
```
If my local copy and the remote differ, I stop and work out why before going further.

**2. Make the branch visible.** A pushed branch with no PR counts as unowned work under this repository's rules, so it gets a draft PR now. The procedure lets an inherited branch like this open even when the open-PR limit is full, so I'd just list the open PRs to know the count:
```sh
gh pr list --repo <owner>/<repo> --state open --limit 1000 --author <each counted author>
pnpm agent-tools merge-bot pull-request open --help        # check the exact flags first
pnpm agent-tools merge-bot pull-request open --draft --branch feat/window-parser ...
```
I'd post the opening on the coordination stream. I'd also check that the new PR has the label from the bot's config.

**3. Merge the default branch, using its real name rather than typing `main`**
```sh
git remote set-head origin --auto
DEFAULT=$(git symbolic-ref --short refs/remotes/origin/HEAD | sed 's#^origin/##')
git fetch origin "$DEFAULT"
git merge "origin/$DEFAULT"
git diff --name-only --diff-filter=U                       # identify the conflicting file
```

**4. Resolve the conflict, depending on which file it is**
- **An agent memory, state or continuity file under `.agent/`:** I combine both sides by hand, following the `semantic-merge` skill. If it's more than adding both sides' entries together, I run `git merge --abort` and pass it to the Director rather than resolve it alone.
- **Code:** I read both sides, keep what `main` intended alongside the parser change, then `git add <file>` and `git commit --no-edit`. I'd run the relevant tests before pushing.

**5. Push as the bot.** This is a normal fast-forward, so there's no `--force` and no plain `git push`:
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
The pre-push hook runs the full set of local checks. If the push goes through cleanly, that's my proof the branch passes locally.

**6. Write the description from the diff, then mark it ready**
```sh
git diff "origin/$DEFAULT"...HEAD --stat
```
- I fill in `.github/pull_request_template.md` for reviewers: what changed, why it matters, what to focus on, what was left out, and the evidence.
- I state the change's sign-off class (A to D) with a one-sentence reason. A parser in a request path could be class C, which needs a specialist review and the owner's go-ahead before merge.
- I'd note the scope and say that `main` was merged in rather than rebased.
- I check that the title names the most significant thing actually in the diff, and that any description edits actually saved.
- I request no human reviewers. A bot review is requested only if none arrives automatically.

**7. Collect and act on reviews.** I'd read all review threads, comments, checks and Sonar issues, deal with each finding, and re-read everything after every push. Merging comes only when every check is green and every thread is resolved, using the bot's merge path with a merge commit.

One thing to tell whoever wrote the handoff: I didn't follow the rebase-and-force-push instruction, because the rule above overrides it.
