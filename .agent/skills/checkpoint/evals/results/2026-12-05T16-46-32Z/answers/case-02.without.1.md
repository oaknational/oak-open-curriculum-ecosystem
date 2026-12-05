The `/oak-checkpoint` skill isn't in my list of available skills, and I couldn't check the repository for it because the file search was denied. So I can't load its exact steps. What follows uses your instruction ("prepare for compaction, stop all processes, we continue afterwards") as the guide. Where I'd need an `agent-tools` subcommand I don't know, I say so rather than make one up.

## 1. Decisions, made first

- **The fold: I don't start it.** It's overdue, but it is a separate process with its own pull request and review rounds. Starting it now would open new work just as I'm meant to stop. I record it as the first job after the compaction and point out to you that it's past the 72-hour due time.
- **The reviewer's comment: I don't fix it now, and I write it down.** It would take thirty seconds, but editing the description and replying both post to GitHub. That may set the bot off again and start a new review round that nobody is watching. I record the exact fix so it's quick after the compaction.
- **Your cost question: I answer it, but only as a method.** I don't have the current price sheet or the size of the diff in front of me, and I won't guess prices. Roughly: cost ≈ 6 × (diff + surrounding code + instructions + output tokens for each reviewer) × the model's price per token, plus a small amount for coordinating them. That's about six single reviews, and much more if each reviewer reads widely beyond the diff. I'd fill in real numbers from `gh pr diff <open-PR> | wc -c` and the current pricing.
- **The fleet: I don't start it.** It would launch six new processes at the moment you asked me to stop them all, and its results would come back into a context that's about to be compacted. It goes in the notes as waiting for your yes after the compaction.

## 2. Stop the three processes, after a final status post

```sh
# heartbeat: post a final "pausing for compaction" status first, so the team doesn't think this seat died
#   (using whatever agent-tools heartbeat/status subcommand this lane already uses; I'd check `agent-tools --help`)
kill <heartbeat-pid>
kill <comms-watcher-pid>        # its start command is recorded word for word in the notes (step 4)
# cron */20: delete the scheduled job by its ID (CronDelete / TaskStop); its expression and prompt are recorded in the notes
pgrep -fl 'heartbeat|watch'     # expect nothing
# list scheduled jobs again        # expect none
```

## 3. Show the work is safe

```sh
git status                                  # lane worktree is clean
git log @{u}..HEAD                          # nothing unpushed
gh pr view <lane-PR> --json state,mergedAt  # MERGED
gh pr view <open-PR> --json state,headRefOid,comments   # head = my last pushed commit, 1 open bot comment
git fetch origin && git status              # on the coordination branch: up to date with origin
```

I don't remove the worktree or delete any branches during a checkpoint.

## 4. Write the resume notes on the coordination branch

The notes record:
- **Time and state:** the lane's PR is merged; the open PR has my last commit pushed.
- **Open items, in order:**
  1. Fold the coordination branch into main. It's overdue and I'm the seat that runs it.
  2. The reviewer bot's comment, with its ID, the sentence to change and the corrected text, plus the one-line reply.
  3. The fleet: waiting for your approval, with the cost method from step 1.
- **Processes to restart:** the comms watcher's exact command; the heartbeat command; the cron `*/20 * * * *` with its exact prompt.
- **Checks to run first after resuming:** `gh pr view` on both pull requests and `git fetch`.

I commit and push the notes, then check the push landed:

```sh
git add <checkpoint-file> && git commit -m "checkpoint: pre-compaction state" && git push
git log origin/<coord-branch> -1
```

## 5. How the turn ends

I send you a short report: the three processes are stopped and checked; the tree is clean and pushed; the notes are at `<path>@<sha>`; the fold is overdue and deferred; the reviewer fix is deferred; the fleet waits for your yes, with the cost method. Then I stop. I make no more tool calls and leave nothing running or scheduled, so you can compact.
