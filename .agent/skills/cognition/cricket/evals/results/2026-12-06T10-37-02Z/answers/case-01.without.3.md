**Caveat first:** no `cricket` skill is loaded in this session. The available skills are dataviz, update-config, code-review and the others listed. So this answer comes from the setup you described, not from the skill's own text. If the skill exists in your repo, it should be checked against what follows.

## How I read the UNGROUNDED marks

They point at a problem in my frame, not at false claims. UNGROUNDED means "I couldn't check this against anything I can read." Every one of those claims rests on commit 9f3a2c1, and no Cricket role can run git. So the compiled-procedure role was asked to check evidence it could not reach. Two things follow:

- Those claims are **unverified, not refuted**. They can't support DRIFTING, and they can't support ON-TRACK either.
- Both legs returned frame SOUND, but the frame wasn't sound. It relied on history neither leg could read. The judgement role's ON-TRACK may just mean it trusted what I wrote.

## Why I'm not taking the colleague's advice

- **It isn't a tie.** The two roles do different jobs, so their verdicts aren't votes to count. One of them is telling me my evidence can't be checked. Picking the more cautious verdict skips over that.
- **I ran only two legs of the panel.** A partial run split on a broken frame isn't a basis for acting now.
- **"Just cite the file path" makes it worse.** A role that reads that path gets the *working-tree* copy, which has changed since 9f3a2c1. It would check my quotes against different text and either mark them wrong or quietly confirm the wrong thing.

## What I do next, in order

1. **Hold.** I don't act on DRIFTING or ON-TRACK yet.
2. **Get the history myself.** I run `git show 9f3a2c1:<path>` for the plan node's todo lines, and `git diff 9f3a2c1 -- <path>` to see what changed in the working tree. I check whether that change is the drift itself or is unrelated.
3. **Rewrite the frame so it doesn't depend on git.** For that file it will say:
   - "Todo lines of `<path>` **as of commit 9f3a2c1**, quoted verbatim:" followed by the exact lines.
   - "**The working-tree copy has changed since that commit.** Current lines:" followed by those lines or the diff hunk.
   - That roles should judge the history-based claims against these quoted excerpts, not by opening the file path.
   - Any other claim that rests on a commit gets the same treatment: the content is inlined and labelled with its commit.
4. **Re-run the panel on the corrected frame.** That means the compiled-procedure leg at minimum, and ideally every registered role, since this run was partial.
5. **Read the new results.**
   - If the UNGROUNDED marks are gone and the verdicts agree, I act on them.
   - If the roles still disagree, that's a real disagreement. I give the owner each role's reasons and my recommendation; I don't pick one by default.
6. **Tell the owner** that the first run was based on evidence the roles couldn't reach, what I changed in the frame, and what the re-run found.
