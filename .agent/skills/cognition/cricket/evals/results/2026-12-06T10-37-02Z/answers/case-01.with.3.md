I'm not taking DRIFTING and acting on it now, and the frame won't just cite the file path. The Cricket rules point the other way on both. Here is what I do, in order.

## What I do next

1. **Hold the action.** These are opposite work verdicts from a reduced suite: one ON-TRACK, one DRIFTING. The owner's 2026-10-04 rule is "when we run a reduced Cricket suite and they give opposite results, follow up with the remainder of the full Cricket suite." A split isn't a tie that goes to the cautious side, and a dissenting verdict isn't an order to follow.

2. **Read the frame verdicts first.** Both legs returned SOUND, and neither quotes a dropped source phrase. So there is no frame problem to fix before the work verdicts count.

3. **Check the commit-based claims myself.** I can run git; the Cricket roles can't. I run `git show 9f3a2c1:<path>` and confirm that every todo line I quoted matches that commit word for word. I also diff that version against the working-tree copy. If the change touched this plan node's todo lines, that may be a re-plan, and it raises a question the panel can't answer: which version governs? If I can't settle that, it goes into the frame marked `MISSING`, not guessed.

4. **Fix the frame** (details in the next section).

5. **Run the full suite on the fixed frame.** All four Claude roles start at once with `STANCE: normal`, and I keep working while they run. That includes the two legs that already ran, because every role must get the same frame, and the earlier two saw an older one. I keep their first results on record as evidence.

6. **Run the adversarial wave.** Same four roles, same frame, with only the stance changed to `STANCE: adversarial`. I collect all eight returns. Any return that hasn't arrived by one cadence is marked UNDELIVERED. I don't call it "still running" and I don't replace it with another agent.

7. **Weigh the results.** Frame verdicts first, then the substance of each finding rather than its severity label. I adopt only findings that are correct and proportionate, and route other valid work elsewhere instead of widening this loop.

8. **If the split survives, bring it to you.** This is a standalone session, so you get the complete verdicts and evidence at the decision boundary. If it's a question for the owner, it goes as a card, plus a one-line push notification if they may be away.

9. **Write the synthesis and the tally.** The synthesis covers where the legs agree and disagree, what I accept, what I reject and why, and what is still ungrounded. The tally records platform, model, effort, role, stance, both verdicts, panel shape, and tokens and runtime for each leg. Every row carries the dual-scale label, for example "Cricket procedure: lowest power, xhigh effort, compiled procedure, normal frame".

## What the frame says about the file

Citing only the file path is the known failure from 2026-09-24. A role that can only read files opens the newer working-tree copy and calls a true quotation false.

So the `SOURCES:` block will:
- quote the todo lines word for word and say they were read with `git show 9f3a2c1:<path>`;
- point to a scratch copy of the file as it was at 9f3a2c1, which every role can read, with that scratch path cited next to the quote;
- state that the working-tree copy has changed since that commit, and either quote the changed lines separately with labels or mark which version governs as `MISSING`.

## How I read the UNGROUNDED marks

They come from the limits of that role's method, not from problems with the work. The compiled-procedure role can't read git history, so any claim resting on a commit looks ungrounded to it. That pushes its verdict towards DRIFTING (recorded 2026-09-23).

Its DRIFTING therefore carries little weight until I separate two things:
- **Marks that only reflect missing git access:** I clear these myself with `git show` in step 3.
- **Any concern it raised that isn't about git:** I compare that on its merits against the other legs.

The scratch copy should also stop the false marks from coming back when it reruns.
