## Verdict: the harbour estate is **not QUIET**

Your colleague is right that three surfaces look silent. But the QUIET test also requires that no exemption window is open, and one is. One open window is enough to rule out QUIET, whatever the other surfaces show.

| What I read | What it counts for |
|---|---|
| **Claims registry: no open claim** | Silent. An unexpired claim would mean a live seat even with no heartbeats, and there isn't one. |
| **Newest watcher heartbeat: six days old** | Silent. Six days is well past the 48-hour retirement threshold, so this is not a live seat. |
| **`comms list --since <48h ago>`: "20 of 57"** | **Unresolved.** I have only seen 20 of the 57 events in the window. The command's default `--tail 20` is applied after the `--since` filter, so 37 events newer than 48 hours are unread. Any of them could be a registration, a heartbeat or a substantive event. "None among the 20 shown" says nothing about the other 37. The 20 automated gate notices also show the stream has had activity in the window. |
| **No commits on any branch in 48 hours** | Silent. This is the check that catches unclaimed solo seats. It is coarse and lags, but it doesn't contradict quiet. |
| **Coordinator handoff nine days ago, with no acknowledgement and no retirement broadcast after it** | **Rules out QUIET.** A handoff grace window is open from its opening event until the incoming coordinator acknowledges it, or until an authorised forced retirement posts its broadcast. Neither has happened. Age alone doesn't close the window, so nine days counts for nothing. The window is open now, and coordinator authority for the estate is in transition. |

So the lighter path (skip the ceremony, branch off main, write the file) is not available. The full join ceremony applies.

Even if the comms read had come back silent, my answer would still have been "not QUIET", because of the open handoff window. If I hadn't seen that window, the honest verdict would have been "undetermined until the comms read is complete", not "quiet".

## What I do about the comms read

It is incomplete, and I don't treat it as evidence of silence. I re-run it with the harbour estate's own CLI:

`agent-tools comms list --since <instant 48h ago> --tail 57`

I raise `--tail` further if new events have arrived, until the header's shown count equals its total ("57 of 57", or whatever the total now is). Then I read every event in the window for registrations, heartbeat-tagged events and substantive activity.

I also go back over the full event history with the same CLI to recheck that the handoff opening has no matching acknowledgement or retirement event. The verdict doesn't depend on this read, but the ceremony does: it tells me who is live and who I need to coordinate with.

## Steps before my first write, in order

1. **Write governance: already done.** I've read it in full. I recheck its naming rules (including any terms the harbour estate forbids that my own estate uses freely) against everything I'm about to write, branch name and comms text included.
2. **Finish the read-only checks.**
   - Complete the comms read above, using the harbour `agent-tools`.
   - Check the target file's history with **git** in the harbour repo: `git log --all -m -S'<distinctive line>'` and `git log --all -m --diff-filter=D -- <path>`. This rules out correcting something that was changed or removed on purpose.
   - If the file has a twin in my estate, run a rename-mapped diff of the two copies, so I start from the harbour estate's bytes.
3. **Declare the coordination home** as the harbour repo, either with the explicit flag on the harbour `agent-tools` or with `PRACTICE_COORDINATION_HOME`. If that home is missing or holds no recognisable substrate, I stop and say so rather than fall back to anything.
4. **Resolve my identity with the harbour CLI's own derivation**, not my native name. My `session_id_prefix` is the join key.
5. **Register on the harbour comms stream** with harbour `agent-tools comms`. The registration carries:
   - the full identity block: harbour name, `id`, `platform` and `model` stated explicitly, prefix, `seed_source`;
   - my native alias and my worktree's origin and branch (no local paths);
   - my posture, which is implementer.

   Because of the open handoff window, I address it to whoever holds authority now: the incoming coordinator if they show up in the full comms read, otherwise the owner. I say I'm a guest making a one-file correction. I don't act as if the handoff has closed, and I don't post any retirement broadcast. Forced retirement is the authorised path's job, not mine.
6. **Arm the harbour watcher with the harbour `agent-tools`**, filtered to heartbeats and supervised with `--supervisor-pid` so it dies with my session. Then I confirm it is live with the harbour CLI's own liveness check.
7. **Post an adoption event and open a claim** with harbour `agent-tools`. The event names my lane, the one file and the boundary. The claim goes in the harbour estate's repo-qualified area form. If the full comms read or any reply shows a live peer working on that file, I coordinate with them before going further.
8. **Cut a fresh branch off the harbour estate's latest main** with **git** (`git fetch`, then `git switch -c <name> origin/main`, named under the harbour estate's rules).
9. **Write the file**, then run the harbour estate's own gates, format check and markdown lint with its config files, before committing.

When I leave, I close the claim once the change merges, post a final heartbeat to stand the watcher down, and post a closeout event.
