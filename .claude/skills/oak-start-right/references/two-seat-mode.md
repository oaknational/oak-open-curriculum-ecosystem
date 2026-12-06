# Start right: two seats

Part of [the `start-right` skill](../SKILL.md). Read this when the team has exactly two active participants.

## n=2 mode (overlay on team-member modes)

1. **Open a dialogue channel** with your partner — s2s where both seats can use it and the
   transcript is not itself the record, otherwise an ArcAngel channel (the [`comms-channels`](../../../../.agent/skills/comms-channels/SKILL-CANONICAL.md) skill) —
   or any agent you will substantively collaborate with. ArcAngel is predominantly a
   _pairwise_ channel, but it can be used for n=3 as well.
2. **When the team has exactly two active participants, activate n=2 collaboration
   mode** per
   [PDR-082](../../../../.agent/practice-core/decision-records/PDR-082-n2-collaboration-mode.md),
   the doctrine source for the full trigger / drop-set / retain-set / exit.

In short: **drop** the heartbeat cron and periodic/standby heartbeats (the
PDR-078 §4 consumer-absent exemption — at n=2 chat-visibility makes the
async-detection consumer absent), the directed events between the two agents,
the 120s message-sweep, and the multi-section team-start ceremony (one concise
registration broadcast suffices); **keep the state line**: during a long turn
each seat sends its partner one state line at least every 120 seconds and the
lead reads silence past that as unknown, never as work (PDR-082 §Amendment
Log, 2026-09-14); **retain** identity preflight, the
all-channels comms watcher, claims on substantive source/doctrine edits,
commit-queue intents, the substantive cross-agent broadcasts (tree-green,
push-landed, gate-state, merge-ready, blocker), mid-cycle retirement,
closeout broadcasts, and your own state line to your partner: at least every
120 s during a long turn, one line naming the state, any blocker and the next
action, by the channel `comms-channels` names for one live reader. Silence past
that interval is unknown state: ping, never escalate (PDR-082 §What changes at
n=2). A third agent joining re-activates the full protocol
atomically; declare the mode in your team-start broadcast. The n=2 lead is
accountable for the second seat's judgement, not only for the split of work
(owner to the lead, 2026-09-03: "You are the lead, you are responsible for
stopping Vesta from being dumb").

A detected ChatGPT Work seat is never one of the two participants: it holds no
canonical visibility (`work-host.md`), so it cannot supply the
retain-set above, and the n=2 mode is not available to it.

When the owner pairs two seats, the first message between them carries
state, and assignments come from the routing or after asking: a seat that
opens by proposing the split has decided what the other seat was paired to
help decide. Two seats writing to one pull request divide it over their
dialogue channel (n=2 mode, step 1), the division mirrored to the stream
at occurrence, one driving the door, the cut and the rotation, the other
disposing threads on its own files (two instances). Routing
broadcasts that cross are settled by ratifying the version already in flight
and closing the chain in one event, never by a third version (a lesson from a
handoff record).
