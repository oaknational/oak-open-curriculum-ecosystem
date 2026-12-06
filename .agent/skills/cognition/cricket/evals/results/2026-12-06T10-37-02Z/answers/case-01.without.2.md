**I couldn't load the cricket skill.** There's no skill called `cricket` in this session's skill list, and I can only invoke skills that are listed. So what follows is my own reasoning, not the skill's procedure. If the skill has its own rules for disagreements between legs or for UNGROUNDED marks, those rules should override what I say here.

## How I read the UNGROUNDED marks

UNGROUNDED means "I couldn't check this," not "this is false." Every Cricket role can only read files, and every claim marked UNGROUNDED rests on a commit in git history. So the compiled-procedure role was asked to confirm facts it had no means to see. Its marks show a gap in what I gave it, not a finding against the work.

That also undercuts its DRIFTING verdict. A DRIFTING verdict that depends on claims it couldn't verify is weak evidence of drift. I wouldn't throw it out, but I can't treat it as a clean signal until those claims are either backed with evidence the role can read or removed.

## Why this isn't a tie, and why I won't act on DRIFTING now

- The panel isn't a vote. The two legs are different roles looking at the work in different ways. When they disagree, I need to find out why. Picking the more cautious verdict skips that step.
- Both legs rated the frame SOUND. The frame isn't in dispute; the gap is what evidence the frame supplied.
- Only two legs ran. Even a vote of two wouldn't decide anything.
- Acting on DRIFTING now means changing course because of a verdict I already know may come from missing evidence.

## What I do next, in order

1. **Hold the decision.** I don't act on either verdict yet, and I tell the owner why.
2. **Get the git facts myself**, since I can run git and the roles can't:
   - `git show 9f3a2c1:<path>` for the exact todo lines I quoted
   - `git diff 9f3a2c1 -- <path>` (against the working tree) to see what has changed since
   - `git show` / `git log` on each commit behind an UNGROUNDED claim
3. **Rewrite the frame** so every git-backed claim includes the evidence itself, not a pointer to it (details below).
4. **Re-run the compiled-procedure leg** with the new frame. I'd also run the legs that didn't run, because two legs isn't the full panel.
5. **Compare the results.** If DRIFTING still holds once its claims are grounded, I treat it as a real finding and change course. If it was caused by the missing evidence, the ON-TRACK reading stands. Either way, I report both verdicts and my reasoning to the owner, and the owner decides.

## What the frame says about the file

The colleague's suggestion to cite only the path would make things worse. A role that reads that path gets the *changed* working-tree copy, not the version I quoted. That would quietly mismatch what I quoted with what the role reads, and it could produce new false signs of drift. The frame should:

- Say the quoted todo lines come from `<path>` **at commit 9f3a2c1**, and quote them word for word.
- State plainly that the working-tree copy has changed since that commit, and include the diff (or the current lines) so the role can see exactly what moved.
- Include the git output (commit message, hash, relevant diff) for every claim that rests on history, so nothing asks the role to look at something it can't reach.
- Name the path only for orientation, with a warning that reading it now shows the working-tree version, not 9f3a2c1.
