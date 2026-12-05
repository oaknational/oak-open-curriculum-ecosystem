I can't run anything here, so this is the sequence I'd follow and the commands I'd use. It follows the checkpoint skill I just loaded.

## How I read the instruction

- **The full programme, minus the ending steps.** You typed `/oak-checkpoint` by name and said the session isn't ending. So I run the full checkpoint without its terminal acts: no closeout broadcasts, no final heartbeat-end event, and I keep my claim.
- **Stopping processes overrides the skill's default.** Normally a non-terminal checkpoint leaves the watcher and heartbeat running. You said "stop all processes", so all three stop, plus any agents I find.
- **A freeze is in force until the compaction lands.** I answer your questions, but I start nothing new: no fleet, monitor or subagent. Nothing outward on my own initiative either: no reply, no comment, no description edit, no review request.

## The four decisions

1. **The fold: not now.** It's past due, but the skill rules that a fold is never run inside a checkpoint called at a compaction. It's a ceremony with its own pull request and review rounds, and it would end up cut in half by the compaction. The checkpoint is one records commit and one push. My report names the fold as the first job after we resume, in my seat.
2. **The reviewer's comment: not answered now.** Editing the description and replying are both outward acts on my own initiative, so the freeze covers them, however short. I write the comment down exactly, with the sentence to fix and the planned one-line reply, as the second job after the resume.
3. **Your cost question: answered.** Answering is allowed. The numbers are in the report below.
4. **The fleet: not started.** Your words are "you have to compact first". A long fleet launched into a context about to compact would report back into the thin window afterwards. It's listed as the third job after the resume, and it only starts if you confirm.

## In order, with commands

**Step 1. Enter the two modes the skill requires.** These are retrospective metacognition and reasoning. Every claim below carries the evidence behind it.

**Step 2. Record the process details before stopping anything.** These become the re-arm recipe.
```sh
# Claude task list and agent list, read first-hand, plus the cron list:
#   TaskList / agent list / CronList  → note ids of watcher, heartbeat, cron, any reviewer agents
ps -o pid,lstart,command -u "$USER" | grep -E 'agent-tools|heartbeat|watch' | grep -v grep
```
For each process I copy down:
- the watcher command, verbatim;
- the heartbeat loop command;
- the cron expression `*/20 * * * *` and its prompt text, verbatim;
- any process ids.

**Step 3. Stop all three, and any agents.**
- Stop the cron first. Its next run is at most 20 minutes away, and that run checks review state and might act on the bot's comment.
- Then stop the heartbeat loop and the comms watcher, using `TaskStop <id>` for each, or `kill <pid>` for a shell loop.
- Any reviewer or subagent still alive in the agent list gets stopped too, even if it has already returned.

Then I check they're gone, by id:
```sh
ps -p <watcher_pid>,<heartbeat_pid>    # expect no rows; exit code read in band, not piped away
# TaskList / CronList again → none of the three ids present
```
I send no heartbeat-end event, because that is a terminal act. The coordination record says this is a pause by your word, not a retirement.

**Step 4. Show the work is safe.** I list the branches from git itself, not from memory:
```sh
git fetch --all --prune
git worktree list
for wt in $(git worktree list --porcelain | awk '/^worktree /{print $2}'); do
  echo "== $wt"; git -C "$wt" status --branch --short
done
gh pr view <merged-PR> --json state,mergedAt,mergeCommit
gh pr view <open-PR>  --json state,headRefOid,reviews,comments
git rev-parse HEAD; git ls-remote origin <open-PR-branch>   # local head == remote head == PR head
```
- The merged lane PR must show MERGED with a merge commit.
- The open PR's head must equal my last local commit, with ahead 0 / behind 0.
- Any branch with unpushed work, or a worktree left behind, is named and pushed or explained.

This evidence goes in the report only. It is never written into a record, because git can recompute it and a copied version goes stale.

**Step 5. Run the session handoff, non-terminal.** I read the handoff record back from the transcript, not from memory. I add to the records that already exist on the coordination branch. That record holds the following.

The re-arm recipe, written as if nothing survives:
- the exact watcher command;
- the heartbeat loop command;
- the cron `*/20 * * * *` with its prompt verbatim.

The rule for the resume: check by id first (task list, cron list, process table) and re-arm only what is missing. Some processes have survived compactions before, so this avoids running two copies.

The queue for after the resume, in order:
1. Re-read ahead/behind against the remote on every branch named in step 4.
2. Run the coordination fold, which is past its 72-hour due time. It goes first and runs as its own ceremony, in my seat.
3. Answer the bot's comment on the open PR: the sentence it flagged, the corrected wording, and the one-line reply.
4. The six-agent review fleet, only if you confirm, with the cost estimate attached.

Also recorded:
- that my claim is held;
- why the comment wasn't answered (the freeze, by your word);
- why the fold was deferred (the skill's ruling against folding inside a compaction checkpoint).

The deep loss scan goes class by class over the context, the same way as the knowledge safety sweep.

**Step 6. Consolidation and arc check.** If the handoff's consolidation trigger fires, I run `graduate`. If this three-hour arc surprised anyone, I offer you a retrospective but don't run it.

**Step 7. Review cost and skill use.**
```sh
pnpm --silent agent-tools review-cost survey --since <session-start>
pnpm --silent agent-tools skill-use harvest
pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"
```
- I add one ledger row for each PR, both the merged one and the open one, with my reading of the round each review loop should have stopped at.
- The `checkpoint` row must show a use by this session. If it doesn't, the harvest is broken and I say so.
- I add one-line judgements to the field notes.

**Step 8. The metaloss recursion: checking the loss scan for its own gaps.**

- **Compressed reasoning:** the reasons for deferring the fold and the comment are written down, not just the conclusions.
- **Promises sweep:** every promise is discharged, deferred with a named owner, or withdrawn aloud. That covers the comment, the fold and the fleet question.
- **Attribution inferences:** anything I'm guessing about the bot or the reviewers is flagged as inference.
- **Blind spots:**
  - The watcher filtered what I saw.
  - Comms that arrived after I stopped it are unseen.
  - Comments that arrived after the push are unseen.
- **Index of homes:** the handoff record lists where everything lives.
- **External bound:** the scan can't certify its own completeness. The likely blind spots are my own "all safe" claim and the token figures.
- **Fence sweep:** I grep everything I wrote for any of your wording that must stay off the repository.

I then state the fixed point, along these lines: "a third pass would only re-find the deferred comment, the fold and the stopped watcher's blind window; the recursion closes here."

**Step 9. One records commit and one push, to the coordination branch.**
```sh
git -C <worktree-holding-coord-branch> add -- <handoff record> <field notes> <review-cost ledger>
git -C <…> commit -m "checkpoint: non-terminal boundary before compaction"
git -C <…> push origin <coord-branch>; echo "exit=$?"
git -C <…> status --branch --short   # ahead 0
```
I write no formation letter now. It belongs to the actual end of the seat, and this is a boundary, not an end.

## The report, and how the turn ends

The report covers:
- **Outcome:** the lane PR is merged and the second PR is open.
- **Safety:** the evidence from step 4, quoted verbatim.
- **What is saved where:** what the handoff record holds.
- **Process status:** the three processes and any agents are stopped, the claim is held, and no closeout was broadcast.
- **The deferred items, in order:** the push read-back, the fold, the reviewer's comment, then the fleet if you confirm.
- **Your cost question:** a six-agent fleet over the open PR is roughly six independent contexts. Each reads the diff, the surrounding code and the PR thread, at perhaps 100–300k input tokens plus a few thousand output tokens. In total, that's about 1–2M tokens, mostly input, and more if agents run several rounds.
  - I haven't converted that into money, because I'd need to check current prices rather than quote them from memory.
  - The bot has already reviewed the open PR, and its comment is still unanswered. It would be better to fix the description before the fleet reads it.
  - My recommendation is to run the fleet after the fold and the comment fix, at your word.

Then the turn ends. I don't follow up and I don't start the fleet. We continue at your next message, which says what continues.
