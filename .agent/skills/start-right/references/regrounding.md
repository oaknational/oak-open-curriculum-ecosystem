# Start right: resuming after a compaction or a handoff

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this when resuming after a compaction or a handoff, and when opened with `continue <thread>`.

Regrounding has TWO legs, and the second is the one skipped. After a
compaction or a handoff, verifying mechanical state — PRs, claims, comms,
git, the board — is not being up to speed; the governing corpus (the plans
README, the strategic node, the live plans, recent closeout records) carries
the intent those states serve, and a proposal reasoned from a summary and
memory fragments re-opens decisions already made (owner, 2026-07-24, after a
"drain the plans backlog" recommendation that the corpus reset had
deliberately frozen: "I think you need to spend more time understanding the
history rather than trying to make sensible guesses about next steps").
Before any scope proposal or card, cite the governing document read THIS
session that grounds it; no citation, not ready to propose. And read
inherited letters and records critically — drift accumulates, so their
claims are checked against the artefacts, never assumed.

A command shape carried across a compaction is not the command. At a resume
after a compaction or a handoff: the rules that govern the tool boundary are
re-read before the first command (every Bash call compound against the
tool-boundary rule, found by reading an old handoff, 2026-10-02); a command's
help is read before its first attempt, since a shape carried in a summary is
not the command (a direct-message command refused twice on a shape carried in
a summary, 2026-10-03); and the context meter is read twice, a few calls
apart, before anything is priced on it (its first read after a compaction
described another moment, twice, 2026-10-02). The seat's own claims and its
comms watcher are read at the same resume: a claim on work that has since
merged is closed, and a watcher that died with the compaction is re-armed
only where the session still has a peer to hear. A skill whose text the
compaction cut is invoked again, and the references it names read, before the
first act it governs: a remembered form arrives first and is wrong (a merge-bot
verb, a decision file's checkout, a flag, 2026-12-07), and a reloaded copy can
be an earlier day's text (2026-12-07, 2026-12-08); the same miss recurred on
2026-12-04, 2026-12-05 and 2026-12-11, where this file was not read at the
resume. Prediction: the skill-use report shows no "text not read" ask after a
compaction; falsifier: one such ask in a session that resumed with this file
read.

## Continuation Pointer Contract

When invoked as `start-right continue <thread>` or with equivalent
continuation language, treat the opener as a pointer and hypothesis, not as the
source of volatile truth.

1. Resolve the named thread through
   `.agent/memory/operational/threads/<thread-slug>.next-session.md`.
2. Read the continuation record before choosing a team route. It owns the
   current branch, controlling plan, next safe step, live acceptance bar, and
   any thread-specific team expectation.
3. Recompute current facts from live grounding surfaces before acting:
   identity preflight, active claims, shared comms, active commit queue, active
   plans, and git status/log.
4. Treat any team shape in the continuation record as a hint unless it is an
   owner instruction or live coordination has already assigned it. Solo work is
   valid when no team has registered and the three reads of the solo mode in `choosing-the-mode.md` show no other live seat; a team may self-organise only after live
   presence and coordination pressure are clear.
5. Keep volatile facts out of chat openers and permanent skill text. The skill
   owns routing behaviour; the continuation record owns current thread facts.
