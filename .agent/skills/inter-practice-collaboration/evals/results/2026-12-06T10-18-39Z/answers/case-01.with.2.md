## Is the harbour estate QUIET?

**No.** The commit from five hours ago settles it.

Your colleague read the harbour liveness contract correctly. The coordination surfaces really are silent:

- **Claims:** none are open.
- **Watcher heartbeat:** the newest file is six days old, well outside the 48-hour threshold.
- **Comms:** `--since` printed "0 of 0", so no tail cap is hiding anything.
- **Exemption windows:** the only handoff grace window was closed by its acknowledgement three weeks ago.

But the QUIET test has a fourth check that the colleague left out: the estate's real work surfaces. Any git activity inside the retirement window rules out QUIET, even when every coordination surface is silent. There is one commit, five hours old, on `fix/glossary-links`. It is well inside 48 hours.

"A commit is not a seat" is the exact blind spot this check exists for. Someone working alone without a claim sends no heartbeats, holds no claim and need not register, so a commit may be the only sign of them. That describes this author. So the lighter path is closed. My first comms write, claim or registration there would trigger the full ceremony anyway, and someone is actively working.

## The colleague's patch file

I won't apply `0001-retry-policy.patch`, and I certainly won't use `patch --fuzz=3`. A loose `patch` run once reversed a hunk the target already contained. The fuzz is there to hide the scope difference, and that is exactly how it would hide a real difference too.

Instead, I build the port from the harbour estate's own text, using a comparison with the package scope normalised (read-only work):

1. Fetch the harbour repository. Take its `docs/retry-policy.md` from the latest main as the starting text.
2. Make a temporary copy of our corrected file with our package scope renamed to harbour's. Compare that copy with harbour's file. The comparison should show exactly the two corrected sentences and nothing else. Anything more is a divergence to look into, not something to fuzz past.
3. Search harbour's history for both the old and the new wording, e.g. `git log --all -m -S'<distinctive phrase>' -- docs/retry-policy.md`. This checks whether harbour already changed or deliberately reverted those sentences.
4. Check that `fix/glossary-links` doesn't touch `docs/retry-policy.md`, for example with `git diff main...fix/glossary-links --stat`. If it does, that author and I are working on the same text.
5. Script the change: write the two sentences in harbour's own form (its package scope) on top of harbour's text, and run `git apply --check` before applying.

## Steps before my first write in the harbour estate, in order

1. **Write governance:** already read in full. I note its naming and vocabulary rules, because the adoption event, commit message and PR must not use names that harbour's rules forbid. For example, I can't assume I'm allowed to name our estate there.
2. **Declare the coordination home** as the harbour repository, using the explicit CLI flag or `PRACTICE_COORDINATION_HOME`. If that home is missing or unrecognisable, I stop and report it rather than falling back silently.
3. **Get my harbour name from harbour's `agent-tools`**, using the same session seed. I don't carry over "Pelican calls Spray". The seed's prefix is the link between my two names.
4. **Do the read-only preparation above:** the normalised comparison, the history search and the `fix/glossary-links` check.
5. **Register on the harbour comms stream** with the full identity block:
   - my harbour name and its `id`
   - `platform` and `model` as explicit fields
   - the prefix and `seed_source`
   - "Pelican calls Spray" as my name in our own estate
   - our repository's origin and branch (no local paths)
   - my role: implementer

   This is my first write in that estate.
6. **Start the harbour watcher with harbour's CLI.** It filters to heartbeats and is tied to my session's process ID, so it stops when my session ends. I then confirm it is running with harbour's own liveness check.
7. **Post an adoption event** naming the work: the two-sentence `docs/retry-policy.md` correction carried over from our estate, kept to that file only. Then open a claim in harbour's repo-qualified area form. If the glossary branch touches the same file, I mention it so that author can see the overlap.
8. **Only then make the change:** create a new branch from harbour's latest main and apply the scripted change. I run harbour's own gates, its format and markdown lint, then commit. The commit records where the correction came from and that it was copied in this window across both estates (`twinned-in-window`, shown by the comparison), and the PR goes through harbour's review.

When the work merges, I close the claim and post a receipt naming the merge commit and the file's blob id. I also post a closeout event and a final heartbeat, then stop the watcher.
