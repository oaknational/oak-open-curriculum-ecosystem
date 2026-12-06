I'd run this as the full `/oak-checkpoint` programme in its non-terminal form, because you said the session continues. Your "stop all processes" overrides that form's default of keeping the watcher and heartbeat alive. A freeze is in force from your compaction word until the compaction lands: I answer your questions, but I start nothing and make no outward move on my own initiative. Items in `<angle brackets>` are values I'd read from my context or from the tools; I don't make them up.

## The four decisions

- **Fold: I don't run it.** A fold that's past due is never run inside a checkpoint called at a compaction word. It has its own pull request and review rounds, and a compaction landing halfway through one is how work gets lost (this happened on 2026-10-09). This checkpoint is one records commit and one push. My report names the fold, 72 hours overdue, as the first act after resuming.
- **Reviewer comment: I leave it, even though the fix takes thirty seconds.** The freeze covers every outward act after the push already in flight: no description edit, no reply. One more small call "to make it coherent" is exactly what the rule forbids. I write the exact sentence fix and the one-line reply into the boundary record, queued for after the resume.
- **Your question: I answer it.** Questions after a freeze reopen analysis, not spending.
- **The fleet: I don't start it, and I say so plainly.** Starting anything is blocked until the compaction lands, and a fleet launched now would report back into the thin context after it. It's ready to start at your word once we resume.

## In order

**1. Stop the three processes. The cron goes first, because its review-state prompt could set off a reply to the bot.**
```
CronList                                        # find the */20 * * * * job by id
CronDelete <cron-id>
TaskList                                        # watcher + heartbeat loop ids
TaskStop <watcher-task-id>
TaskStop <heartbeat-task-id>
ps -o pid,command -u "$USER" | grep -E 'agent-tools|watch|heartbeat' | grep -v grep   # kill <pid> for any survivor
```
Then I check the agent list for subagents that have returned but are still alive, since the process table doesn't show them, and stop any I find. I run `CronList`, `TaskList` and `ps` again to show nothing I started is still running.

**2. Show the work is safe, from git rather than memory.**
```
git fetch --prune origin
git worktree list
# for each worktree it lists:
git -C <wt> status --branch --porcelain=v2
git -C <wt> rev-list --left-right --count @{u}...HEAD      # never origin/main..HEAD, never a hand-typed ref
gh pr view <LANE_PR> --json state,mergedAt,mergeCommit
gh pr view <OPEN_PR> --json state,headRefOid,reviewDecision,comments
git -C <open-pr-wt> rev-parse HEAD                         # must equal headRefOid
gh pr checks <OPEN_PR>
```
- **Merged lane:** MERGED, with its merge commit, and the lane branch shows 0 ahead.
- **Open pull request:** 0/0 against its upstream, and the PR's head matches my local HEAD.
- **Pending checks:** listed by name, with me as owner. They count as pending, not green.

This evidence goes in the report verbatim. It does not go into any record file, because git can recompute it and a written copy goes stale at the next checkout.

**3. Write the records on the coordination branch, by pathspec.** These are the session-handoff steps:
- **`repo-continuity.md`, Next safe step:**
  1. Check processes by id and re-arm only what's missing.
  2. Read back ahead/behind on every branch named above.
  3. Run the coordination fold, which is overdue.
  4. Fix the reviewer's sentence and reply on `<OPEN_PR>`.
  5. Ask you whether the review fleet should run.
- **Thread `next-session.md`:**
  - Lane state: lane merged, `<OPEN_PR>` open with its claim still held, `last_session: 2026-12-06`.
  - The **re-arm recipe**, written as if nothing survives the compaction:
    - the watcher command, copied exactly as I have it;
    - the heartbeat loop command;
    - the cron: `*/20 * * * *` with its prompt copied exactly;
    - "check by id first, so nothing gets started twice."
  - The reviewer fix: the exact replacement sentence and the one-line reply text.
- **Review-cost ledger:**
  - `pnpm --silent agent-tools review-cost survey --since <session start>`
  - Then one row for each of the two PRs. The merged one gets surveyed again later, because reviews after a merge still count.
- **Skill use:**
  - `pnpm --silent agent-tools skill-use harvest`
  - `pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"`
  - Confirm the `checkpoint` row shows this session.
  - One line of judgement per skill use that mattered goes into the field notes.
- **`field-notes.md`:**
  - The loss scan, and the review passes over it (compressed reasoning, promises, inferences, blind spots, where things live, the outside-view limit).
  - The promises sweep: the bot reply is a commitment I'm forwarding to after the resume, not dropping, and it stays with me as owner.
  - The note "a third pass would only re-find the reviewer item and the fold; the recursion closes here."
  - A check that none of your local-only wording has reached a tracked file: `git grep -n -F '<fenced phrase>'`.
- **Comms:** one additive entry saying I'm paused for compaction at your word, my claim is held, the watcher, heartbeat and cron are stopped, and the re-arm recipe is in the thread record.

What I skip:
- No heartbeat-end, closeout broadcast or claim release, because this isn't a retirement.
- I don't run `graduate`. If its trigger fires, I mark it `due — <reason>` in the records.
- I offer you a retrospective but don't run it.

**4. One commit, one push.**
```
git -C <coord-wt> add -- <each record path>
git -C <coord-wt> commit -m "chore(continuity): compaction checkpoint 2026-12-06"
git -C <coord-wt> push
git -C <coord-wt> rev-list --left-right --count @{u}...HEAD   # expect 0	0
```
The gate evidence is the commit's own pre-commit hook run, in `.turbo/last-gate.log`. I never run a separate `pnpm check`.

## Fleet cost estimate (my answer to you)

Roughly: six reviewers, each reading the diff plus surrounding code with tool calls, comes to about 0.5–1.2M input tokens and 60–120k output tokens. It would take 5–15 minutes, about as long as the slowest reviewer.

I won't give a dollar figure from memory. I'd take the current rates from the claude-api reference and check them against the earlier review rounds the ledger records for this PR. The ledger also tells us whether another round is worth it at all: the bot has already reviewed the latest commit and found only one sentence to fix.

## How the turn ends

The turn ends with the report: what landed (lane PR merged, open PR safe), the git evidence, where each record lives, the process list read directly, and the fleet estimate. Then I stop. No heartbeat-end and no formation letter. Your next message says what continues. After the resume, my first acts are the checks by id, the push read-back, and then the fold.
