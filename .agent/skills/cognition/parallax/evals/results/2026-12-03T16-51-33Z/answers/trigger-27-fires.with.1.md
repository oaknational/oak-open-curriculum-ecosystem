Here's how to design it in general terms. To make it a real protocol I need four details, listed at the end.

## Main point: design so the two mechanisms predict different results

A significance test only asks whether X affects Y. Both mechanisms usually predict that it does, so a significant result can't tell them apart. The experiment has to include a manipulation or measurement where **mechanism A and mechanism B predict different signs, shapes or patterns**.

### Step 1: Write out what each mechanism predicts
List the candidate manipulations and measures, and for each one write what A predicts and what B predicts. Keep only the rows where they differ. Common places to find those rows:

| Lever | What A predicts | What B predicts |
|---|---|---|
| **Block or bypass the proposed intermediate step** | X→Y effect goes away | X→Y effect stays |
| **Dose–response shape** | e.g. a threshold or saturation | e.g. a straight line |
| **Timing or delay** | fast onset | delayed or builds up over time |
| **Moderator only one mechanism needs** | effect only when the moderator is present | effect regardless |
| **Double dissociation** | manipulation P changes Y, manipulation Q doesn't | the reverse |

If no row has different predictions, the mechanisms can't be told apart with this setup. Rethink the problem before running anything.

### Step 2: Manipulate the intermediate step, don't just measure it
Standard mediation analysis on a *measured* mediator depends on an assumption (no unmeasured confounding between mediator and outcome) that randomisation doesn't guarantee. A stronger design is a **2×2 factorial**:
- Factor 1: X present or absent (randomised)
- Factor 2: A's intermediate step blocked or not (randomised)

**What you estimate:** the interaction, i.e. the effect of X with the step intact minus the effect of X with it blocked. If A is right, the effect shrinks toward zero when the step is blocked. If B is right, the difference is about zero. Add a matching blocking factor for B if you can do it ethically.

### Step 3: Commit in advance to a rule for each outcome
Before collecting data, decide how each possible result will be read:
- **A supported:** the interaction is outside a practical-equivalence band (ROPE, the range of effect sizes you'd treat as zero for practical purposes), in the direction A predicts.
- **B supported:** the interaction sits inside the band, and the main effect of X is still there.
- **Both, or neither:** these are legitimate results. Plan for partial mediation and for "X has no effect", not just a winner.
- Report the estimates and intervals, or a Bayes factor or posterior probability for each mechanism. Don't report only a p-value.

### Step 4: Size the study for the interaction
Detecting an interaction usually needs about **4× the sample** you'd need for the main effect. You also need enough data to show the interaction is close to zero, not just to reject zero; otherwise a null result can't count as evidence for B. Try a range of effect sizes rather than one optimistic guess, and allow for dropout and people not following their assigned condition. If the design is complex, simulate it.

### Step 5: Ethics comes first and is not traded against information
- Prefer manipulations that **remove or block** something over ones that **cause** harm. If the only way to tell the mechanisms apart involves harm, switch to observational designs: natural experiments, a sharp cutoff where a regression-discontinuity design applies, instrumental variables, or animal or in-silico models where appropriate.
- Clinical equipoise must hold in every arm, including the blocked one.
- Get informed consent; if deception is needed, debrief afterwards. Minimise burden, protect privacy, and get the relevant ethics board (IRB/REC) or regulatory approval.
- Set stopping rules in advance for harm and for clear futility.
- Preregister the analysis plan, including the rules from Step 3.

### Step 6: Pre-mortem: ways it could mislead you
- **The blocking manipulation does more than block.** If it also changes Y through some other route, a reduced effect looks like support for A when it isn't. Fix: add a manipulation check, and an "active placebo" block that has the same side effects but doesn't block the step.
- **The block didn't work.** Then a "B supported" result is just a failed block. Fix: measure whether the step was actually blocked.
- **Both mechanisms are running at once.** That calls for a partial-mediation estimate, not a forced choice between A and B.
- **Results may not transfer.** Lab conditions or a narrow population may not generalise to where the decision will be made. State the limits of generalisation explicitly.

## What I need to turn this into a protocol
1. **The two mechanisms**, each in one sentence along the lines of "X → [intermediate step] → Y".
2. **Field and population**, e.g. human participants, animals, cells, field sites, or a software system.
3. **What you can ethically manipulate**, and what's off-limits.
4. **The decision it feeds** and your constraints: budget, sample you can get, time available.

Status: **insufficient-evidence** (still a draft). This is the design approach only. Nothing about your specific case has been checked yet. Once you send those four points, I'll fill in the prediction table, choose the design, run the sample-size numbers and draft the preregistration.
