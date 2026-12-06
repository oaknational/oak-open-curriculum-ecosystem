## Is the harbour estate QUIET?

**No, it is not QUIET.** The deciding fact is the commit from five hours ago on `fix/glossary-links`.

Your colleague read the liveness contract correctly. They stopped one check too early. The QUIET read has four parts:

1. **Coordination surfaces.** All three are silent:
   - The claims registry has no open claim.
   - The newest watcher heartbeat is six days old, well past the 48-hour retirement threshold.
   - The comms header shows "0 of 0" after the 48-hour filter. Shown equals the total, so nothing was cut off, and there are no in-window registrations, heartbeats or substantive events.
2. **Exemption windows.** None is open. The only handoff grace window was closed by its acknowledgement three weeks ago, and I paired its opening and closing events from the full history.
3. **Git activity.** This fails. A commit inside the 48-hour window vetoes QUIET even when every coordination surface is silent.

"A commit is not a seat" is true, but it is the wrong test. Some seats are nearly invisible: an unclaimed solo session sends no heartbeats and needs no claim. The git check exists to catch exactly that, and an author with no claim and no registration fits it.

So the full ceremony applies, including registration, watcher and adoption event. The lighter path does not.

## The colleague's patch file

**I don't apply it, with or without `--fuzz=3`.** I keep it only as a note of which two sentences changed.

A raw patch from the other estate, run leniently, is the known failure here. A fuzzy `patch` run once reversed a hunk the target already held (2026-10-02). With fuzz 3 and a scope difference, a wrong placement could go in without any error.

Instead I build the port from the harbour estate's own text:

- **Compare the normalised files.** Take the harbour copy of `docs/retry-policy.md` from its default branch. Rename the package scope in our corrected copy to the harbour scope. Diff the two. The only differences should be the two corrected sentences.
- **Make the change on harbour bytes.** Edit the harbour copy so the two sentences match ours exactly and the harbour scope stays as it is. Check the result with `git diff` and `git apply --check`.

## Steps before my first write there, in order

1. **Re-read the harbour write governance** I've already read, for what this change needs: vocabulary and naming rules, which may forbid names we use freely; comms conventions; claim area format; gates; branch conventions.
2. **Run the read-only checks on the target** (still no writes):
   - Run the normalised diff above against harbour's latest main.
   - Search harbour history to see whether those sentences were changed on purpose: `git log --all -m -S'<distinctive line>' -- docs/retry-policy.md`.
   - Check whether `fix/glossary-links` touches `docs/retry-policy.md` or links into it, since that branch's author is probably the live seat.
3. **Declare the harbour repo as the coordination home**, by explicit flag or `PRACTICE_COORDINATION_HOME`. If that home is missing or holds no recognisable substrate, stop loudly rather than fall back.
4. **Resolve my identity with harbour's own `agent-tools` CLI** from the session seed. I don't carry "Pelican calls Spray" across. The `session_id_prefix` is the shared join key.
5. **Register on the harbour comms stream.** This is my first write there. The event carries the full identity block:
   - the harbour-derived name and the `id` (the `(agent_name, id)` pair is the routing key);
   - explicit `platform` and `model`;
   - the prefix and `seed_source`;
   - "Pelican calls Spray" as my native alias;
   - the repo reference as origin plus branch, never a local path;
   - my posture: implementer.
6. **Arm the watcher with harbour's CLI.** Filter it to heartbeats, tie it to my session (`--supervisor-pid` or the harbour equivalent), and confirm it is running with harbour's own liveness check.
7. **Post an adoption event and open a claim** in harbour's repo-qualified area form for `docs/retry-policy.md`. The event says what I'm picking up (the two-sentence correction ported from the sibling estate) and is signed with both names and the shared prefix. I can add a note for the `fix/glossary-links` author.
8. **Then edit:** cut a fresh branch off harbour's latest main, make the change, and run harbour's gates (format check, markdown lint and so on). Record the twin disposition `twinned-in-window` with the diff as proof.

When I'm done, I close the claim once the PR merges, send a final heartbeat to stand the watcher down, and post a closeout event.

QUIET is only ever a best guess from what can be seen. Here, though, what can be seen already rules it out.
