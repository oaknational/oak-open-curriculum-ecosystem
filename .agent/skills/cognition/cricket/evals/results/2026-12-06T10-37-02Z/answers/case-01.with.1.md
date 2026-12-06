I've loaded the Cricket skill. I wouldn't take your colleague's advice: it isn't a tie, and citing only the file path would make the frame worse. Here's what I'd do, in order.

## What happens next

1. **Don't act on either verdict yet.** The skill's rule for a reduced suite is explicit. When two legs return opposite results, the rest of the full suite runs before either verdict is acted on (the owner's ruling of 2026-10-04). Choosing the cautious side isn't a way to break the tie.

2. **Check the git-history claims myself.** I can run git and the roles can't, so I'd check each claim the procedure leg marked UNGROUNDED against the actual commit. This is my own direct check, not a panel finding.

3. **Fix the frame's source citation.** I'd compare the todo lines at 9f3a2c1 with the working-tree copy of the file.
   - If the todo lines changed, the current text is the governing plan. The frame quotes it, labelled as the working-tree copy with no commit, and also quotes the old lines labelled with 9f3a2c1.
   - If they didn't change, the frame still keeps the 9f3a2c1 quote.

4. **Run the full panel again on the corrected frame.** Every role has to get the same frame, and the first two legs saw the old one. So I'd run all four Claude roles in the normal stance at the same time, then all four again in the adversarial stance:
   - Cricket judgement, highest power, low effort (fable)
   - Cricket judgement, high power, medium effort (opus)
   - Cricket judgement, mid power, high effort (sonnet)
   - Cricket procedure, lowest power, xhigh effort, compiled procedure (haiku)

   Each run is labelled with its stance. Any role that hasn't returned within one cadence is recorded as UNDELIVERED, not "still running," and I wouldn't swap in a different agent. I'd keep the first two results as records, marked as run on the old frame.

5. **Decide.** I'd read the frame verdicts first, then compare what the work verdicts actually say rather than their labels. I'd adopt only findings that are correct, relevant to this work and in proportion to it.

6. **Bring it to you.** This is a standalone session, so you get the split and a short summary: where the roles agree, where they differ, what I'm changing, what I'm rejecting and why, and what's still unverified. If the question is still open after that, it goes to the owner as a card, plus a one-line push notification if they may be away.

7. **Record the run in the tally.** For each leg: platform, model, effort, role, stance, both verdicts, panel shape, tokens and runtime. I'd also add a behaviour note if the procedure role did anything beyond judging.

## What the frame says about the file

The SOURCES block quotes the todo lines word for word and states where they came from, for example: *"read at `git show 9f3a2c1:<path>`, copied to `<scratch path>`"*. It points the roles at the scratch copy, not the live file.

A path alone would send a read-only role to the working-tree copy, which has changed since 9f3a2c1. That role would then call a true quote false, which has happened before (2026-09-24). If the working-tree todo lines differ, the frame says that too and quotes both versions, each labelled. It doesn't paraphrase either one.

## How I read the UNGROUNDED marks

They're a limit of the procedure role's method, not findings. That role can't read git history, so any claim that depends on a commit looks ungrounded to it, and its verdict drifts toward DRIFTING (recorded 2026-09-23). That's why the gap between its DRIFTING and the judgement role's ON-TRACK carries less weight than it seems.

I don't throw its return away, though. I strip out the DRIFTING that comes only from those marks and check whether anything else is left, like a priority or proportion concern. Whether the git claims are true gets settled by my own check in step 2, not by either role.

Both frame verdicts were SOUND, so nothing on the frame side needed fixing first. The frame change in step 3 is about how the source is cited, not something the roles flagged.
