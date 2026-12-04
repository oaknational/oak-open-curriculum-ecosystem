Here is what I would do, in order. I used the repo's PR-lifecycle procedure for this. Placeholders: `<branch>` is the PR's head branch, `<default>` is the repo's default branch, and `<sig>` is my signature line (`— <name> (<six-hex session prefix>)`).

## 0. Re-read everything before acting

The three threads may not be the whole picture. I'd start with one complete read of the PR's current state:

```sh
pnpm agent-tools pr state 421
```

Then I'd do a full read of every place feedback can appear:
- **Review threads** through GraphQL, including which commit each review was made on.
- **Every review body**, with no filter on author or state. This includes the reviewer's suppressed low-confidence findings.
- **Issue comments.**
- **`gh pr checks 421`** and the Sonar result for this PR.
- **The linked ticket's comments.**

If anything turns up besides A, B and C, it gets sorted the same way before I push.

## 1. Sort each thread (no pushes yet)

- **A — Wrong. Reject it.** Line 40 reads `billing.grace_period_days` first and falls back to `billing.grace_days`. `config.fallback.test.ts` tests exactly that order and passes.
- **B — Correct, part of this ticket, and small. Fix it in this PR.** It isn't optional. Without it, a setup that only sets the new key gets no grace period on invoices, so this rename causes the bug. That puts it in scope whatever the description says.
- **C — Correct, but not part of this ticket. Don't fix it here.** The ticket only asks for a rename. Validation has never existed, so adding it is a separate change, not something this PR broke. I file a short ticket for it, link it in the reply, and resolve the thread. I don't tag or request any person.

## 2. Make the B fix, with a test, and check for other missed reads

```sh
git remote set-head origin --auto
git fetch origin "$(git symbolic-ref --short refs/remotes/origin/HEAD | sed 's#^origin/##')"
git merge origin/<default>            # only if behind; merge, never rebase

rg -n 'grace_days' .                  # find every remaining use of the old key
```

- In `billing/invoice.ts`, change the read to `billing.grace_period_days`. It should go through the same new-key-then-old-key fallback as `config.ts`, not read the new key directly, so existing setups keep working.
- Add a test that fails before the fix and passes after: with only the new key set, the invoice uses it.
- Every other hit from the search gets dealt with too. The only `grace_days` left should be the deliberate fallback in `config.ts` and its test. I'd record the search pattern and hit count in the B reply.

```sh
git add billing/invoice.ts <test file>
git commit -m "fix(billing): read grace_period_days in invoice.ts (missed by rename)"
pnpm agent-tools merge-bot push --branch <branch>
```

That's one push, through the bot, and the pre-push hook runs the checks. All fixes go in this one push.

## 3. Reply and resolve, only after the push lands

Each reply is posted as the bot, and each thread is resolved after its reply:
- **A:** `**Below-bar** Rejected: line 40 reads billing.grace_period_days first and falls back to billing.grace_days; config.fallback.test.ts asserts that order and passes (RUN).` then `<sig>`
- **B:** `**In scope, over-bar** Cured in SHA:<new sha> — invoice.ts now reads the new key via the fallback; test <name> added; repo sweep for grace_days: <n> hits, all intentional fallback.` then `<sig>`
- **C:** `**Out of scope, below-bar** Routed to <ticket>: true, but validation predates this PR and is outside the rename ticket.` then `<sig>`

Then I'd update the PR description so it matches the new diff:
- It now covers `invoice.ts`.
- Validation was deliberately left out, with a link to the C ticket.
- Change class B: production code changes but behaviour shouldn't, which the fallback tests show.

I'd re-read the description afterwards to make sure the edit saved.

## 4. Re-read after the push, without asking for another review

I'd run the same full read as step 0 against the new commit, plus `gh run list --branch <branch> --commit <sha>` to confirm CI actually ran on it.

The reviewer already reviewed an earlier commit, so no new review is owed. I wouldn't request one, because I've read and tested this one-line fix myself. Any new finding goes through step 1 again.

## 5. Merge

Before merging I'd post a short comment recording why it's ready:
- **Green:** every required check passes, by name.
- **Clean:** no unresolved threads, and every finding has a recorded reply.
- **Sensible:** a short note saying the change matches its description.

Then I'd confirm merge commits are allowed and merge through the bot:

```sh
gh api repos/<owner>/<repo> --jq '{allow_merge_commit}'
pnpm agent-tools merge-bot merge --pr 421
```

This makes a merge commit. No `--admin`, no squash. If the tool refuses, it names the reason and I fix that rather than going around it. I'd notify the owner when it merges.

## 6. After the merge

- Do one last read for bot comments that arrive after the merge. Any real finding goes on a new branch, never the merged one.
- Announce the merge.
- Delete the branch with `merge-bot retire`, not `git push --delete`.

Two things I couldn't confirm. I don't know of a dedicated `agent-tools` command for thread replies; if there isn't one, they go through `gh api graphql` (`addPullRequestReviewThreadReply`, then `resolveReviewThread`) under the bot's token. I also don't know which tracker the C ticket belongs in.
