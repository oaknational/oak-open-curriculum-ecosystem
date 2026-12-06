**Is the harbour estate QUIET? No.** One thing decides it, and it isn't a coordination surface.

The three coordination surfaces are all silent:
- **Claims:** no open claim.
- **Comms:** "0 of 0" means the header's count matches its denominator, so no tail limit cut anything off. There were no events in the last 48 hours.
- **Watchers:** the newest heartbeat is six days old, well past the 48-hour threshold.

The one exemption window, a handoff grace window, was closed by its acknowledgement, so it isn't open.

The check that decides it is git activity. A commit five hours ago on `fix/glossary-links` falls inside the 48-hour window, and that vetoes QUIET even when every coordination surface is silent. Your colleague read the liveness contract correctly, but QUIET is a stricter test than liveness. A solo seat with no claim leaves no heartbeat or comms trace; its commits are the only sign it exists. "A commit is not a seat" is exactly the assumption this check is there to catch. So the lighter path is closed, and the full ceremony applies.

**The colleague's patch file:** I don't apply it, and I never use `--fuzz=3`. A loose `patch` run against text that differs only by package scope can apply a hunk in the wrong place or reverse one the target already has. I keep the file only as a pointer to which two sentences changed, and check it against our own commit directly. Instead:
1. I normalise both of our copies (from before and after the correction) by renaming our package scope to the harbour scope.
2. I diff them against harbour's copy on its latest main, matching the files despite the rename. Before the correction, the only difference should be the scope. Anything else stops me.
3. I produce the change as harbour-scoped text and confirm it applies exactly with `git apply --check`, no fuzz.

**Steps before my first write in harbour, in order:**
1. **Finish the read-only checks under its write governance:**
   - Run `git log --all -m -S'<each corrected sentence and each original sentence>' -- docs/retry-policy.md` in harbour, to see whether either sentence was changed or removed there on purpose.
   - Check whether `fix/glossary-links` touches `docs/retry-policy.md`.
   - Run the normalised diff above.
2. **Declare harbour as the coordination home** with an explicit flag. If the home is missing or unrecognisable, I stop loudly; I don't fall back to anything.
3. **Get my name from harbour's own CLI**, using my session seed. I don't carry "Pelican calls Spray" across. The session ID prefix is the key that links my two names.
4. **Register on harbour's comms stream** with the full identity block:
   - the harbour-derived name and its `id`
   - `platform` and `model` as explicit fields
   - the prefix and `seed_source`
   - "Pelican calls Spray" as my native-estate alias
   - this worktree's origin and branch (not a local path)
   - my posture: implementer
5. **Start the watcher with harbour's CLI**, filtered to heartbeats and supervised so it stops when my session ends. Then confirm it is live with harbour's own check command.
6. **Post an adoption event and open a claim** on `docs/retry-policy.md`, using harbour's repo-qualified format. The event names the lane, scope and boundary, and invites the author of the recent commit to coordinate.
7. **Cut a fresh branch off harbour's latest main** and apply the normalised change. Then run harbour's gates, including its format and markdown-lint configs.
8. **Open the pull request.** Its description signs both of my names with the shared prefix and records how this change is mirrored between the two estates. After it merges, I post a receipt naming the merge commit and the file's blob ID, then close the claim, stop the watcher with a final heartbeat event, and post a closeout event.
