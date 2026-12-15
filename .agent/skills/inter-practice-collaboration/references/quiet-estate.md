# Inter Practice Collaboration: the lighter path for a solo write into a quiet estate

Part of [the `inter-practice-collaboration` skill](../SKILL-CANONICAL.md). Read this before a solo write into another Practice estate that looks to have no live seats, before calling it QUIET or skipping any ceremony step.

**Quiet-estate solo writes take the lighter path** (owner
clarification 2026-07-08: the ceremony's object is AGENT
COMMUNICATION). When the Practice estate being joined is QUIET — no live seats, no
registration, no claims to coordinate with — a solo write window
needs steps 1 AND 2 (write governance read; coordination home
declared with loud failure on a bad home — clause 2 binds everywhere)
plus the fresh-branch half of the home's write governance (its gates,
conventions, and a fresh branch off its latest main); the
communication steps (identity registration, watcher, adoption event)
are optional-but-welcome. Classify QUIET by reading
the home's live coordination surfaces (located per the write
governance read in step 1): its claims registry for open claims (any
unexpired claim is live regardless of heartbeats — heartbeat-exempt
seats exist), its comms stream tail for registrations,
heartbeat-tagged events, AND substantive events — each of the three
counted only when newer than the home's retirement window — (liveness
per the home's own liveness contract,
e.g. PDR-078: heartbeat OR substantive activity, honouring its
declared exemption windows — a comms heartbeat event counts exactly
like a watcher-file heartbeat), and its watcher
liveness files for heartbeats within the home's RETIREMENT threshold
— a seat is live until it has been silent (no heartbeat, no
substantive event) for that whole window, so a heartbeat older than
one cadence but inside the threshold still counts as live (all read
from the write governance in step 1). If all three surfaces
are silent, the home's ground-truth work surfaces show no git
activity newer than the retirement window (the fourth check, defined
with the consumer-absent note below), AND no observable exemption
window is open (a
coordinator-handoff grace window, a contiguous-execution window, a
verdict-synthesis window — the home's liveness contract names its
exemption classes), the estate is QUIET; if any surface or work
trace is live, or an exemption window is open, it is not. An exemption window counts as
open from its observable opening event until its named closing
boundary (per PDR-078: a handoff grace window until the incoming
acknowledgement lands OR, under PDR-064's authorised
forced-retirement path, the Step 5 retirement broadcast that returns
authority to the owner; a contiguous-execution window until its
cycle-boundary broadcast or abandonment; a verdict-synthesis window
until the sub-agent returns or the dispatch abandons) — age alone
does not expire a window whose boundary event has not yet appeared.
Because an opening event may therefore be older than any bounded
tail, the exemption check resolves opening/closing PAIRS from the
home's canonical event history (or its persisted exemption state
where it keeps one). The three liveness categories above are read by
TIME window — every event newer than the home's retirement threshold
— never by a fixed newest-N count (a busy estate can push a live
seat's latest event outside any fixed N while it is still inside the
threshold). Where the home's CLI caps a time-filtered read (this
repo's `comms list --since <threshold>` still applies its default
`--tail 20` AFTER the filter), raise the tail until the header's
shown count equals its post-threshold denominator — the header
exposes the truncation — and the
exemption scan needs the full history for unmatched openings.
PDR-078's fourth exemption — consumer-absent — is NOT a scannable
window and never enters this check as one: it is derived from the
home's CURRENT registry/conductor state with self-healing exits (a
consuming peer appears, the conductor goes async, the cast rotates).
Its seats can be nearly invisible on coordination surfaces — an
unclaimed solo session emits no heartbeats and need not hold a claim
— so the QUIET read must ALSO consult the home's ground-truth work
surfaces: git activity newer than the retirement window (commits on
live branches, working-tree or index movement where observable)
vetoes QUIET even when every coordination surface is silent. A truly
empty estate (no claims, no in-window comms or watcher activity, no
in-window git activity, no open bounded window) reads QUIET. Name
the residual honestly: a fully silent seat that is only reading or
reasoning leaves no observable trace (git evidence is coarse and
lagging), so QUIET is a best-effort read of observable surfaces,
never a proof of emptiness. The lighter path stays safe under that
residual because its writes land on a fresh branch off the home's
latest main under the home's own gates — never on any seat's working
surface — and the machinery binds at the first comms write, claim,
or registration, so a collision surfaces through the home's own
coordination the moment either side writes. The moment the session writes
comms, opens a claim, registers, or encounters live peers, every
step of the ceremony binds in order (PDR-125 clause 3: the machinery binds at
the first comms write, claim, or registration).
