I can't start the audit yet because there's nothing here to audit. The working directory (`<workspace>`) is empty. The repo above it holds only a `.gitconfig` and git metadata, with no commits, no draft and no source files.

To run it, I need:

1. **The investigation**: the draft or report with the conclusion you plan to publish, as a file path or pasted text.
2. **The sources it cites**: the documents, records, datasets, interview notes or links behind each claim. If some aren't available, tell me which ones so I can mark them as not checked rather than assume they say what the draft claims.
3. **The intended use**: where it's being published and what readers will act on. This sets how strict the check needs to be.

**What I'll check once I have them:**
- **Claims against sources:** I'll match each claim in the conclusion to its source and check whether the source actually says it, says less, or doesn't cover it.
- **Corroboration:** I'll look for sources that seem to back each other up but trace back to the same origin.
- **Overreach:** I'll flag leaps from a correlation to a cause, from a few cases to a general pattern, or from one setting to another.
- **Other explanations:** I'll look for evidence that cuts against the conclusion and alternative explanations the draft hasn't ruled out.
- **Result:** you'll get a list of findings, each with its evidence, how serious it is and the cheapest fix. The overall verdict will be one of: **pass**, **qualified**, **reopen**, **block** or **inconclusive**.

**How independent you need it to be:** if you need a truly independent check, I'll run the audit in a separate agent. That agent gets only the draft, the sources and the audit instructions, not this conversation or the outcome you're hoping for. It runs on the same model as me, though, so I'll label it partly independent rather than fully independent. If it matters a lot, a human reviewer should still look at it.
