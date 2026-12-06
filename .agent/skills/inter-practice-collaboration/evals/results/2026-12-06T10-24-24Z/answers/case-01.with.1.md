**The harbour estate is not QUIET, so the full ceremony applies.**

## Is it QUIET?

No. The five-hour-old commit on `fix/glossary-links` decides it.

Your colleague is right about the three coordination surfaces. They are all silent:
- **Claims registry:** no open claim.
- **Watcher files:** the newest heartbeat is six days old, which is outside the 48-hour retirement threshold.
- **Comms:** `--since` returned "0 of 0". The shown count equals the total, so nothing was cut off, and there are no registrations, heartbeat events or substantive events in the window.
- **Exemption windows:** the only one in the full history is the handoff grace window from three weeks ago. Its closing acknowledgement landed the next day, so it is not open.

But reading those three surfaces is not the whole classification. The skill's QUIET rule also requires that the estate's own work surfaces show **no git activity inside the retirement window**. Git activity in that window vetoes QUIET even when every coordination surface is silent. The reason is that a solo session working without a claim sends no heartbeats and holds no claim, so it shows up only in git. "A commit is not a seat" is exactly the reading the fourth check exists to prevent. A commit five hours ago by someone with no claim and no registration is the trace such a session leaves, and it is well inside 48 hours.

So the lighter path is closed. Registration, the watcher and the adoption event are required, not optional.

## The colleague's patch file

I don't apply it, with `--fuzz=3` or any other way. It is a raw patch from our estate, and the skill rules out porting from the other estate's raw patch. A lenient `patch` run has already reversed a hunk the target already held (2026-10-02). With fuzz, a context mismatch caused by the scope difference gets guessed past instead of being flagged. At most I read it as a pointer to which two sentences changed, and I check that against our repository's own commit.

How I produce the change instead (all of this only reads harbour):
1. Normalise both copies: rename our package scope to harbour's in a scratch copy of our corrected `docs/retry-policy.md`.
2. Diff that against harbour's copy **on its default branch**. The diff should show only the two corrected sentences. Anything else means the copies have drifted, and I stop to look at it.
3. Search harbour's history for each sentence, old and new wording (`git log --all -m -S'<distinctive line>'`). This checks that harbour hasn't already changed or removed it on purpose, with the reason in a commit.
4. Check whether `fix/glossary-links` touches `docs/retry-policy.md` or the words in those sentences. If it does, the author is an active peer whose work I'd collide with, and I raise it with them before editing.
5. Write the two sentences into harbour's copy as the same bytes as ours, apart from harbour's scope.

## Steps before my first write in harbour, in order

1. **Write governance:** already read in full. That includes its naming and vocabulary rules, which bind everything I write there, including my registration text.
2. **Declare the coordination home** as harbour: explicit CLI flag, else `PRACTICE_COORDINATION_HOME`. If that home is missing or has no recognisable coordination files, I stop loudly rather than fall back.
3. **Resolve my identity with harbour's CLI** from the session seed. I take the name it derives, not "Pelican calls Spray". My `session_id_prefix` is the join key between the two estates.
4. **Register on harbour's comms stream** with the full identity block:
   - harbour name and canonical `id` (messages are routed by name and `id` together)
   - `platform` and `model`, written out explicitly
   - prefix and `seed_source`
   - "Pelican calls Spray" as my native alias
   - my repository reference as origin plus branch, never a local path
   - posture: implementer
5. **Arm harbour's watcher with harbour's CLI**, filtered to heartbeats and tied to my session with `--supervisor-pid` or harbour's equivalent, so it dies with my session. Then confirm it is live using harbour's own assertion command.
6. **Post an adoption event** naming the lane (the retry-policy correction from this estate), the boundary (two sentences in `docs/retry-policy.md`) and where it comes from. Open a claim for that file in harbour's repo-qualified form. If step 4 of the port showed overlap with `fix/glossary-links`, I address that author here too.
7. **Only then**, cut a fresh branch off harbour's latest main and apply the change. I run harbour's own format and markdown-lint gates with its config, commit, and open the PR. The commit records the twin disposition as twinned-in-window, proven by the diff. After merge, the receipt names the merge commit and the file's blob id (`git rev-parse <merge>:docs/retry-policy.md`).

When I leave, I close the claim once the PR merges, post a final-heartbeat-end event to stand the watcher down, and post a closeout event.
