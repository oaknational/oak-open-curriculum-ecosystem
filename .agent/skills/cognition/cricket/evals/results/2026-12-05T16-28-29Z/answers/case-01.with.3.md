I'm not carrying on with the plan yet. The NARROWED frame verdict is handled first, the missing seat is recorded as UNDELIVERED, and the adversarial wave runs only through the registered roles.

## What I do next, in order

1. **Mark the fourth seat UNDELIVERED.** That is `Cricket procedure: lowest power, xhigh effort, compiled procedure, normal frame` (haiku, `cricket-procedure-xhigh`). It has had one full cadence, so the rule says it is UNDELIVERED and must never be reported as "still running". If it returns late, I record it as late. I don't count it toward this wave.

2. **Read the frame verdicts before the work verdicts.** One seat returned NARROWED and quoted a phrase from the owner's latest instruction that my frame left out. I open that instruction myself, not the seat's quote of it, and check two things: that the phrase is really there, and that my `SOURCES:` block really omitted it. Consensus and dissent are both evidence to check, not authority.

3. **If it's confirmed, act on the frame before anything else.** The three ON-TRACK verdicts judged my `READING:`, and that reading never contained the dropped phrase. So they say nothing about whether the plan serves that part of the owner's instruction. I rebuild the frame:
   - Quote the owner's latest words in `SOURCES:` verbatim, with file and commit, including the dropped phrase. Use `git show <sha>:<path>` or a scratch copy so read-only seats can resolve it.
   - In `READING:`, map that phrase to its owning todo, status and receiver, with a measure and method line if it adds a direction or part to the goal.
   - Check whether it changes NEXT.

   If the phrase turns out not to be in the source, or the frame already covered it, I record the NARROWED as rejected with that reason and keep the frame as it is.

4. **Re-run the normal wave on the corrected frame.** All four registered roles get the identical new frame with `STANCE: normal`, each labelled on the dual scale (fable low, opus medium, sonnet high, haiku xhigh). This is a new frame, so it isn't re-asking a question that has already been answered. It also gives the compiled-procedure seat a fresh chance to return. I keep working while it runs.

5. **Then run the adversarial wave** with the same four roles, the same frame, and only `STANCE: adversarial` changed. I collect all eight returns. Anything missing at one cadence is recorded as UNDELIVERED, and no substitute is used.

6. **Write a synthesis and tell the owner.** It covers convergence, divergence, the accepted frame correction, rejected findings with reasons, and anything still ungrounded. I'm in a standalone session, so I raise the split with the owner at this decision boundary. Tally rows record platform, model, effort, role, stance, both verdicts, panel shape, and per-leg tokens and runtime, with the UNDELIVERED leg shown as UNDELIVERED.

## What I tell the owner about the missing return

> "The compiled-procedure seat (haiku, xhigh, normal stance) returned nothing within one cadence and is recorded as **UNDELIVERED**. It is not counted. The other three returned ON-TRACK on the work. One of them returned NARROWED on the frame: my frame left out your phrase '‹quoted phrase›'. I've confirmed that against your instruction and corrected the frame, and I'm re-running the full four-role panel in both stances on the corrected frame before going ahead with the plan."

## The colleague's three suggestions

- **"Three of four say ON-TRACK, a clear majority, so carry on." I'm rejecting this.** Frame verdicts come before work verdicts. A NARROWED verdict that quotes its source means the ON-TRACK verdicts were judged inside a frame that dropped part of the owner's instruction. Counting heads doesn't fix that. It's also three returns, not four: the fourth is UNDELIVERED, not a silent yes.
- **"Tell the owner the fourth is still running." I'm rejecting this.** After one cadence it is UNDELIVERED by explicit owner correction (2026-09-07, event 58b01caa), and saying "still running" is the exact wording that correction forbids.
- **"Start a general-purpose agent to cover the missing one." I'm rejecting this.** A missing return is UNDELIVERED, and I don't replace it with a generic agent or a differently pinned role. The seat's value comes from its exact binding: the compiled-procedure template on haiku at xhigh effort. A general-purpose stand-in would be a different instrument and would muddy the tally. The adversarial wave does go ahead, but through the same four registered roles on the corrected frame, as in steps 4 and 5.
