I tried to load the checkpoint skill first. `oak-checkpoint` isn't installed in this environment (`Unknown skill: oak-checkpoint`), and no checkpoint file exists in the workspace. So I can't quote its steps. Below is what I would do in its place. I don't know this repository's `agent-tools` subcommands, so the first step is to read them. Every `agent-tools …` line below is my guess at the shape, to be replaced with the real names. `<OPEN>` is the open PR number, `<MERGED>` the merged one, and `<coord>` the coordination branch.

## Decisions

- **The fold: I don't start it.** It's overdue, but it's its own ceremony with a PR and review rounds that would run past the compaction. The owner asked me to prepare and stop, not to start new work. I record that it's overdue and make it the first item after resume, and I tell the owner.
- **The reviewer's comment: I fix it now.** It's a 30-second edit on my own lane's PR, and it doesn't start anything new. Fixing it leaves the PR in a clean state through the compaction instead of carrying a loose end.
- **The cost question: I answer with a method, not a number.** I don't know the diff size or the current per-token prices, and making up a figure would be worse than giving none. The rough formula is: 6 × (diff and context tokens read per agent + output tokens) × model price. Cost grows with the size of `<OPEN>`'s diff. I can measure the diff now (`gh pr diff <OPEN> | wc -c`, about 4 characters per token) and put that rough size in the reply.
- **The fleet: I don't start it, and I say why.** Six new agents would directly contradict "stop all processes", and they would still be running during the compaction. I record the request as waiting on the owner's go-ahead after resume.

## Steps, in order

1. **Learn the tool and check the PRs.**
   ```
   agent-tools --help
   gh pr view <MERGED> --json state,mergedAt,mergeCommit
   gh pr view <OPEN> --json state,headRefOid,body,comments,reviews
   ```
2. **Save the restart details before stopping anything.** That means the watcher's full command line, the cron expression `*/20 * * * *` with its prompt text, and how the heartbeat was started. They go into the checkpoint note in step 6.
3. **Stop the three processes.** The cron goes first so it can't fire a review check halfway through. The heartbeat goes second. The comms watcher goes last so I still see messages while I work. I'd use CronDelete or `crontab -l`/`crontab -e` for the cron, and TaskStop (or `kill <pid>`) for the other two. Then I confirm all three are gone:
   ```
   ps -ef | grep -E 'watch|heartbeat' | grep -v grep   # expect nothing
   crontab -l                                         # or the cron listing; expect no */20 entry
   ```
4. **Fix the reviewer's comment.**
   ```
   gh pr view <OPEN> --json body -q .body > /tmp/body.md   # fix the one sentence
   gh pr edit <OPEN> --body-file /tmp/body.md
   gh pr comment <OPEN> --body "Fixed the sentence in the description, thanks."
   ```
   I'd reply in the bot's thread if `gh api` supports that here.
5. **Show the work is safe.**
   ```
   git status --porcelain                        # empty
   git fetch origin
   git log @{u}..HEAD --oneline                  # empty: nothing unpushed
   git rev-parse HEAD                            # equals headRefOid of <OPEN>
   git log origin/<coord> -1                     # session records are present on the remote
   ```
6. **Write the checkpoint** to the coordination branch (`agent-tools checkpoint …`, or commit and push a note on `<coord>`). If useful, I'd also add a short project memory with a `MEMORY.md` pointer. The note says:
   - `<MERGED>` merged, with its merge SHA. `<OPEN>` is open at head `<sha>`, the bot's comment is fixed and answered, and it's waiting on review.
   - The fold is overdue by more than 72 hours and wasn't started. It's the first item on resume, and this seat runs it.
   - The fleet request is waiting on the owner's approval after resume. It includes the cost method and diff size.
   - All three processes are stopped. The note gives exact restart commands for each: the watcher command verbatim, the cron expression and prompt, and the heartbeat command.
   - The order of work for the next session: restart the watcher, then the fold, then the fleet if approved.
7. **End the turn.** I post a short report to the owner covering: stopped and verified, PR comment fixed, the fold deferred and why, the cost method, and the fleet held for their go-ahead. Then I stop. I don't schedule a wakeup, start any background work, or say the session is over. The next move is the owner's.
