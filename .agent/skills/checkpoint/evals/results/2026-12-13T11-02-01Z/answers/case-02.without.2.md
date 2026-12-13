I couldn't find an `oak-checkpoint` skill. It isn't in my skill list, and searching for `*checkpoint*` files and `.claude/skills/**/SKILL.md` found nothing. I won't guess its contents. Below is how I would run the checkpoint myself. Any `agent-tools` subcommand I name is a guess, so I'd check `agent-tools --help` first.

## 1. Decisions (made first, so nothing new starts)

- **Fold: not started now. Recorded as overdue and listed first for after compaction.** It needs its own pull request and several review rounds. Starting it in the middle of a checkpoint means it either gets cut off by compaction or keeps processes alive that the owner asked me to stop. Being past the 72-hour due time doesn't change that. I'll tell the owner about it plainly.
- **Reviewer comment: deferred to the resume list, not done now.** It is a small edit, but it changes an open pull request and posts a reply, which is outside "prepare and stop." Also, the cron that would normally remind me about review state is about to be stopped. So the comment URL and the exact wording fix go in the notes.
- **Owner's cost question: answered as a method, not a figure.** I don't have the PR's diff size or the token count per reviewer, and I won't quote model prices from memory. Rough cost is 6 × (diff and context tokens read + output tokens) × the per-token price, plus any repeated rounds. I'll work out the number after compaction using `gh pr diff <N> | wc -c` and current pricing.
- **Fleet: not started.** That would launch six new costly processes during a stop. It needs an explicit go-ahead once we resume, and I'll ask for it with the number in hand.

## 2. Stop the three processes, then confirm they're stopped

```sh
# Save the watcher's exact start command before stopping it
echo '<exact comms-watcher command>' > /tmp/handoff-watcher-cmd.txt
pkill -f '<comms-watcher command pattern>'      # or TaskStop on its task id
pkill -f '<heartbeat loop pattern>'             # or TaskStop
```
- Cron `*/20 * * * *`: list the session crons, delete this one by its ID, then list again to confirm it's gone.
- Check: `ps aux | grep -E 'watch|heartbeat' | grep -v grep` should return nothing, and the cron list should be empty. If anything survives, I report it.

## 3. Show the work is safe

```sh
git status --porcelain                 # expect empty
git log @{u}..HEAD --oneline           # expect empty (nothing unpushed)
git stash list                         # expect empty
gh pr view <lane-PR> --json state,mergedAt     # MERGED
gh pr view <open-PR> --json state,headRefOid,reviews,comments
git rev-parse HEAD                     # matches the open PR's headRefOid
```
I'll paste the actual output, not a summary of it.

## 4. Write the resume notes (on the coordination branch, where the session records already are)

```sh
agent-tools handoff write   # assumed command; otherwise commit HANDOFF.md to the coordination branch and push
```
The notes will cover:
- **Done:** the lane PR is merged (number and SHA).
- **Open PR:** number, head SHA, and the reviewer comment URL with the exact sentence fix and the one-line reply.
- **Fold:** overdue past 72 hours. I'm the seat that runs it. It's the first item after the reviewer fix.
- **Owner's pending questions:** the fleet cost (with the method above) and whether to start the fleet. I'll need explicit approval.
- **Stopped processes:** the watcher's exact restart command, the heartbeat command, the cron expression and its prompt text, plus a note that none of them are running now.
- **Next steps, in order:** reply on the PR; give the cost and ask about the fleet; start the fold; restart the watcher, heartbeat and cron only if still wanted.

Then `git log origin/<coord-branch> -1` to confirm the push landed.

## 5. How the turn ends

One short message to the owner:
- The checkpoint is done, with the verification output from step 3.
- All three processes are stopped and confirmed.
- The fold is overdue and not started.
- The reviewer comment is queued.
- The cost method is given, and the fleet is waiting on a yes.

After that I stop. I don't schedule a wake-up, start a loop, or launch the fleet, and I wait for the owner after compaction.
