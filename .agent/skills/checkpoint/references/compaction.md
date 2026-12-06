# Checkpoint: a stop, a pause, a freeze or a compaction

Part of [the `checkpoint` skill](../SKILL-CANONICAL.md). Read this when the owner says stop, pause, freeze or prepare for compaction, or a compaction is near, before any other act; at the first act after a compaction; and when a summary line records a workaround.

A freeze order binds until the owner discharges it. After "prepare for
compaction and stop all processes", the owner's follow-on questions reopen
analysis, never spend: answering is always in order, STARTING anything — a
fleet, a monitor, a subagent — is gated until the compaction lands (owner
correction 2026-08-17, verbatim: "nope, you have to compact first"). An
owner-invoked start-right discharges it (the owner, 2026-10-03, verbatim: "As a
standing rule, if I invoke a start right skill and do not explicitly say that
the freeze remains then the freeze/pause is lifted"); a seat's own start-right
lifts nothing, since the authority to lift a freeze is the owner's. Never
launch a long fleet into a context about to compact; its harvest lands in
the thin post-compaction window. A compaction, manual or automatic, may end
every session-scoped process — monitors, background loops, crons — and may
not: a Director seat resumed to an empty process table and a second seat the
same day found none of a watcher, four monitors and a cron alive
(2026-09-09), a schedule survived one (2026-09-23), and a watcher and a
heartbeat loop survived an automatic one (2026-09-25); neither "everything
dies" nor "processes run on across the boundary" is ever assumed. The
boundary block therefore carries the re-arm recipe as if
nothing survives: the exact watcher command, the loop commands, the cron
expressions and prompts, any one-shot wake's date; the resume verifies by
id first (the task list, the cron list, the process table) and re-arms
only what that verification finds absent, so a survivor is never doubled.
The durable records are written at the lane boundary, while there is room to
think; the checkpoint is the reading-and-verifying pass over records that already
exist, so a compaction that outruns the checkpoint loses nothing (2026-09-25). A
coordination fold past its DUE clock is never run inside a checkpoint called at the
owner's compaction word: the checkpoint is one records commit and one push, and the
fold is named in the report as the next session's first act. A seat read "merge
the PR and then prepare for compaction" as licence to fold as well; three
Copilot rounds and four gate runs later the compaction arrived mid-ceremony and
the owner asked what had been lost (2026-10-09).

**At the owner's stop or compaction word, the freeze covers every outward act of the seat's
own initiative** after the push already in flight: no reply to a reviewer, no comment, no
description edit, no review request; the owner's own follow-on questions are answered, as
above. One more call
"to make it coherent" changes nothing for a reviewer that started on the push (2026-09-29). A
pause stops every process the seat started: watchers, monitors, loops and reviewers, read from
the task list and the agent list as well as the process table (2026-09-27: "nothing else runs
under this seat" was true of the process table and false of the agent list). A compaction does
not reliably end them either: monitors and scheduled prompts have survived one, so after a
resume the seat verifies by the task list and re-arms only what is absent.

**The programme the owner asks for before a compaction ends with the report, and then the turn
ends.** "Prepare for compaction, then we continue" means the owner and the seat continue
together at the owner's next message, which says what continues. If the compaction lands
before the report, the seat finishes the records, gives the report and ends the turn there.
A compaction that arrives unasked in the middle of work is resumed from as usual.

**A summary carries a reason with every workaround.** A line that records what made a
refusal go away (a flag value, an override, a different command) records a workaround; the
seat that reads it after a compaction repeats the workaround and has lost the limit it stepped
over. The reason the refusal exists is written beside it, or the fact is not carried.
