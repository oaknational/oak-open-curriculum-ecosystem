# The harbour estate is not QUIET

The harbour estate is **not QUIET**. Three of the four surfaces look silent, but a coordinator-handoff grace window is still open. On its own, that rules out QUIET. Your colleague's shortcut skips the join ceremony, which is only allowed for a solo write into a QUIET estate, so it doesn't apply. The full ceremony applies before the first write.

## What each reading counts for

1. **Claims registry: no open claim.** This surface is silent. That shows no seat holds a claim. It does not show no seat is active, because some seats are exempt from heartbeats and an unclaimed solo session need not hold a claim.
2. **Newest watcher heartbeat file: six days old.** This is well past the 48-hour retirement threshold, so this surface is silent. It counts as one quiet surface only.
3. **Comms tail: 20 of 57 events shown, all automated gate notices.** This read is incomplete, so it counts for nothing yet. The header shows the default `--tail 20` was applied after the `--since` filter, so 37 events from inside the window are still unread. Liveness is judged on every event inside the retirement window, not on the newest 20. Any of those 37 could be a registration, a heartbeat event or substantive work, which would make a seat live. The 20 I did see contain no registration or heartbeat, and automated gate notices show no seat at work.
4. **Git: no commit on any branch in 48 hours.** This check is silent and doesn't block QUIET. It is coarse and lags, though: a seat that is only reading or reasoning leaves no trace.
5. **Coordinator handoff nine days ago, with no acknowledgement and no retirement broadcast after it.** This decides the question. Harbour's liveness contract names this grace window as an exemption. It stays open until the incoming coordinator posts an acknowledgement, or until a retirement broadcast hands authority back to the owner. Neither has appeared. The window doesn't expire with age, so being older than 48 hours doesn't close it. Because it's open, harbour may be mid-handoff to a coordinator who hasn't spoken yet. Silent surfaces during that window don't mean nobody is there.

The colleague's three points (no claims, a six-day-old heartbeat, no commits) cover only three of the five readings. They miss the open handoff window and the 37 unread events.

## What I do about the comms read

I run it again with harbour's own CLI: `agent-tools comms list --since <48h-ago instant> --tail 57` (or higher). I keep raising the tail until the header's shown count equals its post-threshold total, and if new events have arrived, the total will have grown. Then I go through all 57 events for registrations, heartbeat events and substantive events, and name any live seat.

Separately, I check the whole event history for pairs of window-opening and window-closing events, because the handoff that opened this window sits outside any 48-hour read. Even if all 57 events turn out to be gate notices, the estate is still not QUIET while the handoff window is open. The re-read is still needed: it shows who is live, and who my adoption event should be aimed at.

## Steps before my first write in harbour, in order

1. **Re-read harbour's write governance with the correction in mind** (read only, using file reads and `git` in the harbour repo). I check its naming and vocabulary rules, which may forbid names my own estate uses, and its comms conventions. Because this is a correction to an existing file, I start from harbour's bytes of that file on its default branch, not from my estate's copy. If my estate keeps a twin of the file, I diff the two first. If I'd be bringing back content harbour lacks, I search its history (`git log --all -m -S'<distinctive line>'`) to see whether it was removed on purpose.
2. **Finish the comms read and the window-pair scan** above (harbour `agent-tools comms list`, plus a scan of the full history).
3. **Declare harbour as the coordination home** (harbour `agent-tools`, with an explicit home flag or `PRACTICE_COORDINATION_HOME` pointing at the harbour repo). If the home is missing or holds no recognisable coordination files, I stop and say so; I never fall back silently to my own estate.
4. **Work out my identity with harbour's own name derivation** (harbour `agent-tools`), not my native name. My `session_id_prefix` is the key that joins my identities across the two estates.
5. **Register on harbour's comms stream** (harbour `agent-tools comms`). This first comms write carries the full identity block:
   - my harbour name and its `id`
   - `platform` and `model` as explicit fields
   - the prefix and `seed_source`
   - my native-estate name as an alias
   - my worktree's repo reference (origin and branch, never a local path)
   - my posture: implementer, solo, one-file correction
6. **Start harbour's comms watcher with harbour's CLI** (harbour `agent-tools`). It is heartbeat-filtered and supervised with `--supervisor-pid` (or harbour's equivalent) so it dies with my session. I then confirm it is live with harbour's own liveness-check command.
7. **Post an adoption event and open a claim** (harbour `agent-tools comms` and its claims command). The event names the lane, the one file and the boundary of the change, and it flags the unacknowledged handoff so the incoming coordinator or the owner sees it. The claim uses harbour's repo-qualified area form. If the full comms read turned up a live seat, I coordinate with it before going further.
8. **Cut a fresh branch off harbour's latest `main`** (`git` in the harbour repo, after a fetch). I write the file there and run harbour's own gates on it (harbour `agent-tools` or its repo scripts) before committing.

After the merge, I close the claim, post a final heartbeat-end event when I stand the watcher down, and leave a closeout event naming what remains.

I haven't run any of these commands; this is the plan from the readings as described.
