I'd skip the rebase and the force-push from the handoff note. I'd merge `main` into the branch instead and push normally. The repository's PR procedure says anything coming in from the default branch "is merged, never rebased, pushed or not, whatever a handoff or plan line says." The owner gave the reason: rebasing rewrites the shared history. These three commits are already pushed, so rebasing would rewrite published commits. With a merge, no force-push is needed.

In order:

**1. Look before changing anything**
```sh
git fetch origin
git switch feat/window-parser
git status                                   # must be clean
git log --oneline origin/feat/window-parser -3   # confirm the 3 pushed commits match local
git remote set-head origin --auto
git symbolic-ref --short refs/remotes/origin/HEAD   # use this name (less "origin/"), don't assume "main"
```

**2. Open a draft PR before anything else**
The procedure treats a pushed branch with no PR as unsafe ("a remote branch without a PR is NOT considered safe"). A wanted branch found that way gets a draft PR straight away, so I'd open it before the merge rather than after.
- Open PRs count against a work-in-progress limit, so I'd check the current number first. I'd run this once for my git `user.name` login and once for the bot's `<appSlug>[bot]` login, and add the results:
  ```sh
  gh pr list --repo <owner>/<repo> --state open --limit 1000 --author <login>
  ```
  If that would take the count over the limit, I'd stop and tell you rather than open the PR.
- Then open the draft with the bot, not plain `gh`, so the identity and labels are right:
  ```sh
  pnpm agent-tools merge-bot pull-request open --help   # confirm flags; I haven't verified them
  pnpm agent-tools merge-bot pull-request open --branch feat/window-parser --draft ...
  ```
  I'd check that the new PR shows the clone's configured label, and request no human reviewers.

**3. Merge the default branch in**
```sh
git merge origin/main        # or whatever name step 1 printed
```
- **If the conflicting file is under `.agent/`** (continuity, state or memory files) and the conflict is more than appending both sides, I stop and hand it to the Director. Resolving that alone is how approved versions get silently reverted.
- **Otherwise** I'd read both sides, combine what each meant to do, then:
  ```sh
  git add <file>
  git commit                 # keep the default merge message
  ```

**4. Push as the bot (a normal push, not a force-push)**
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
The pre-push hook runs the full check suite, so a clean push shows everything passes locally. If it fails, I fix the cause and push once more, with all the fixes in that one push.

**5. Write the description from the diff, then mark it ready**
- I'd fill in `.github/pull_request_template.md` from `git diff origin/main...HEAD`, not from the commit messages. It should say what changed and why, what reviewers should focus on, and what was left out.
- It also needs the change's sign-off class with a one-sentence reason. Because this is a parser, I'd check where it's called to see whether it sits on a production or request path.
- If the repository's automatic review hasn't arrived, I'd request one with `merge-bot pull-request request-review --pr <n>` and check the PR timeline to confirm it went out.

**6. Then start the review cycle**
Read all checks, review threads and comments (GraphQL threads, not just REST comments), and go through each finding on its merits.

I haven't run any of this.
