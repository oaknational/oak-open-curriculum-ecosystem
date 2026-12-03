# Session handoff

A reference of the `checkpoint` skill: its continuity step. Checkpoint runs it at every
session close, at step 3 of its programme; it is never a close on its own.
Read it in full when checkpoint reaches that step. One section is read alone,
without checkpoint's programme: §Mid-Session Light Update, when the owner asks for
a checkpoint or a long session reaches a pause.

Lightweight end-of-session continuity update with a conditional consolidation gate — the continuity component the checkpoint programme runs at every session close (owner ruling 2026-07-28). Checkpoint is the close entry point; this workflow is its step, not an alternative close.

**Scope**: **SESSION-SCOPED.** This workflow runs at the end of a
single session and acts on session-scoped artefacts — the session's
surprises, the session's subjective experience, ADR/PDR candidates
surfaced during the session, the thread record the session touched.
Cross-session convergence (pattern extraction, doctrine graduation,
field-notes rotation, fitness management) belongs to
`graduate` (`.agent/skills/knowledge/graduate/SKILL-CANONICAL.md`), which is
thread-scoped.

**Governance**: This workflow operationalises
the continuity-surfaces and surprise-pipeline decision (PDR-011)
and
`PDR-011 (Continuity Surfaces and the Surprise Pipeline)` (`.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md`)
(portable Practice governance). These name the learning path for
surprise and correction as `capture → distil → graduate → enforce`,
with the field notes as the capture surface, `distilled.md` as the
refinement surface, `graduate` as the graduation convergence
point, and ADRs / PDRs / rules / permanent docs as the enforcement
surface. Session handoff is the **capture edge** of this pipeline —
it produces the surface `graduate` later distils.

If a session-handoff discovers that a live buffer needs rotation or archive
lifecycle work, it may record the need, but the first mutating action is to
**verify the substance is live in its permanent home** before any archive,
rename, park, supersession, or replacement move. Per
`permanent-doc-is-the-consolidation-record` (`.agent/rules/permanent-doc-is-the-consolidation-record.md`)
do not create a disposition ledger; the commit and the permanent home are the
record. Handoff must not turn "fitness is high" into "move the source"; the
action is conserving and homing insight, and the validator is only evidence
about routing and rest-state health.

Lightweight end-of-session continuity update with a conditional
consolidation gate.

## Conservation Invariant

The value of this workflow is conserving and correctly homing insight. Fitness
numbers, line counts, and buffer sizes are diagnostic signals, never goals. Do
not chase lower numbers, trim understanding, or skip capture to keep a surface
green. Capture the knowledge at full weight, route it to the right home, and
let any fitness improvement happen only as the side effect of real curation.

**Relationship to `graduate`**: this workflow and
`graduate` (`.agent/skills/knowledge/graduate/SKILL-CANONICAL.md`) are one
knowledge-loop pair with different cadences. Handoff runs at every
session close, inside `checkpoint`, and captures the session's landed outcome,
live state, and surprises. When a session produces a behaviour-changing lesson that is already
cross-session guidance, handoff may conserve it directly in `distilled.md`
using step 6a.1. Consolidation runs only when its trigger checklist fires and
decides what graduates out of temporary or refinement surfaces. Do not inline
the consolidation inventory here; use this file for the session-close edge and
defer cross-session inventories to `graduate`.

This workflow is the continuity component `checkpoint` (the skill body)
runs at every session close; it is not itself the close entry point.

Do **not** treat this as a full closeout ritual. Unless the user explicitly
asks for more, this workflow must not trigger:

- full review
- commit or push
- deep convergence by default

## Session Shape Check

Before running the steps below, classify the session shape. The default is
**sole contributor**.

You are in a team handoff only when the current work has an explicit team
route: the owner asked for a team/coordinator, `start-right-team` established a
closeout owner, active current-session comms named team responsibilities, or
another live coordination surface explicitly assigns you a team closeout
boundary. Historical comms, old claims, dirty files, or the mere existence of
other agents in the repo do not make your session a team.

### Sole Contributor

If you are closing your own single-agent session, run the normal steps below
directly. Do not ask for a team closeout owner, do not wait for peer syntheses,
and do not downgrade your responsibility to a boundary note.

### Team Closeout Owner

If you are the controller, coordinator, or explicitly named closeout owner for
a team session, run the full steps below exactly once for the team. Before
editing canonical continuity surfaces, collect or reread:

- team-member closeout syntheses;
- recent shared comms and directed messages;
- active claims and closed-claim residue;
- active commit queue state;
- git status and recent log;
- the relevant active plan.

Synthesis is your responsibility. Preserve useful nuance from participant
notes, but do not paste every note into canonical continuity surfaces.

Once the final closeout bundle has been staged or its evidence has been
recorded, treat additional comms, claim, queue, or lifecycle writes as state
changes. Emit only required final-heartbeat or blocker-correction events; if a
new event changes the closeout truth, rerun the relevant bundle and state
checks or leave the resulting residue explicit in the handoff.

### Team Member, Not Closeout Owner

This branch applies only while a named closeout owner is live to read your
note. If you cannot name one, take the next branch.

If you are a team member who is not the closeout owner, do **not** run the full
handoff steps and do **not** update repo-wide continuity surfaces unless the
team route explicitly delegated that boundary to you.

Instead, leave a boundary-scoped closeout note for the closeout owner:

```text
Team member closeout:
- Boundary owned:
- Outcome:
- Evidence:
- Claims / queue / git state:
- Open pull requests owned (each merged, or its claim retained with its next step and the seat that takes it named):
- Surprise or changed understanding:
- Blockers or risks:
- Handoff needed:
```

Then clean up any claims, queue entries, or comms obligations you own, except the
claim of an open pull request, which `start-right-team` §Closeout Contract
retains until the pull request merges. Stop there unless the owner or closeout
owner gives a further assignment.

### Team Member, No Live Closeout Owner

If the session has several seats and no Director, no named closeout owner, or
an owner who is no longer live, nobody will read a boundary note. Close your
own boundary as a sole contributor does: run the normal steps below for the
work you did, reach the consolidation gate, and run `graduate` if it fires.

This makes you the closeout owner of your own boundary and nothing wider. You
write your boundary's entries to the continuity surfaces; you do not
synthesise the team's handoff or speak for another seat's work. Say in your
closeout which boundary you covered and that no team-wide handoff was run, so
the next session knows the other seats' closes are theirs to find.

## Mid-Session Light Update (distinct, lighter cadence)

Between session open and this reference's close-out sits an intermediate cadence:
the **mid-session light update**, an autosave for a long session. Run it when
the owner asks for a checkpoint, at a natural pause between phases (commits
landed, more to do), before a long reviewer batch, or when approaching a
context threshold with work remaining — so a disconnect, agent swap, or
context loss lands the next reader on coherent surfaces.

Additive only, never rewrites: append a short comms entry under the session's
identity (commits landed, decisions, next step); light-append the touched
thread record's current waypoint and SHAs; refresh a claim only if its scope
materially changed. Do NOT run consolidation moves at this cadence — no
field notes/distilled promotion, no pattern graduation, no plan lifecycle moves,
no retrospective memos; those are close-out work, this reference's §Steps.

## Steps

1. **Record the landed outcome (or unlanded case).** Report against
   the session's opening landing target per
   `PDR-026` (`.agent/practice-core/decision-records/PDR-026-per-session-landing-commitment.md`).
   If the target landed:

   > Landed: `<outcome>` — `<evidence link>` (commit SHA, test,
   > artefact path).

   If the target did not land:

   > `<what was attempted>` — `<what prevented>` — `<what next
   > session re-attempts>`.

   The `<what prevented>` field MUST satisfy the **deferral-honesty
   discipline** per
   `PDR-026 §Deferral-honesty discipline` (`.agent/practice-core/decision-records/PDR-026-per-session-landing-commitment.md` §deferral-honesty-discipline)
   (2026-04-22 Session 6 amendment): a named constraint (clock,
   cost, dependency, owner veto) or a named priority trade-off,
   plus evidence establishing it, plus falsifiability (how a
   future agent could check whether the constraint or trade-off
   held). Convenience phrasings — *"budget consumed"*, *"out of
   scope"*, *"for later"*, *"next session"*, *"ran out of time"*
   — are not acceptable; replace with the underlying constraint
   or trade-off and the falsifiability check.

   If the session was a declared exception (deep consolidation,
   Core-trinity refinement, or root-cause investigation), record the
   exception's shape-specific artefact (consolidation commit,
   trinity diff, investigation report).

   An unlanded case MUST propagate to step 2's `Next safe step` so
   the commitment persists across the session boundary.

   When the landing completes (or archives) a plan, analyse its user
   stories rather than blind-copying or dropping them: disposition each
   as **served** (conserve its value-narrative — the "so that…" clause
   naming who benefits and to what end — into the permanent home: the
   skill description, the ADR Context section, the README purpose line),
   **deferred** (carry forward as intent), or **obsoleted** (record as a
   learning, never harvest as if true). Delivered work has three
   knowledge layers — that it works, how it works, why it matters — and
   archival reliably conserves the first two while dropping the third;
   the why is the most valuable and most easily lost layer (owner
   direction 2026-06-22).

2. **Refresh the canonical continuity contract.** Update
   `.agent/memory/operational/repo-continuity.md` using its documented field set:

   - `Active threads` (the per-thread summary table)
   - `Branch-primary lane state` (pointer to the branch-primary
     thread's next-session record)
   - `Current session focus` (if distinct from the branch-primary lane)
   - `Repo-wide invariants / non-goals`
   - `Next safe step`

   Keep it compact and operational, answering only "what is live right now?".
   Do not add a session-closeout narrative or a "deep consolidation status"
   log: per
   `permanent-doc-is-the-consolidation-record` (`.agent/rules/permanent-doc-is-the-consolidation-record.md`)
   the commit and the permanent docs are the record that the session happened.
   Continuity refreshes ride the next substantive or consolidation commit —
   never a dedicated handover commit, and never a handover PR (owner ruling
   2026-07-15, verbatim: "handover commits are not necessary, and handover
   PRs are banned as a memetic pathogen"; each rotation that mints one
   breeds review treadmills that outlive their purpose). A seat transfer is
   fully carried by the untracked handoff record plus comms events. When
   the owner rules a shared handoff BRANCH for a day's uncommitted records
   (2026-09-02, `handoff/jim-september`), that branch is the owner's
   instrument, not a licence for per-seat handover PRs — a seat's own draft
   continuity PR was withdrawn the same day under this ruling. A checkpoint run
   because the owner has asked for a clean tree before compaction lands
   as its own `chore(continuity)` commit
   (`continuity-surface-commits-as-orphans` (`.agent/rules/continuity-surface-commits-as-orphans.md`));
   the owner's compaction word is the instrument, and the no-handover-PR half of the 2026-07-15 ruling
   stands unchanged. The home of
   every checkpoint and continuity record is the primary checkout's day-stamped
   coordination branch, by pathspec, riding its fold; no seat mints a private
   records branch (owner, 2026-09-15, verbatim: "the whole point of
   coordination branches is to have a common home for things like wraps").
   Cadence, reconciled with the ruling above: commit records at each state
   change, but push once per landed merge or shape change, never per event,
   and where a live-state block and the routing log's last entry disagree the
   block says which line is current (2026-09-13: a records pull request
   pushed per event drew five review rounds, each finding the next stale
   line).
   Active plans remain authoritative for scope, sequencing, acceptance criteria,
   and validation.

   **Role-boundary check before writing:** classify every proposed addition
   before it enters `repo-continuity.md`.

   - Repo-level active state -> `repo-continuity.md`.
   - Per-thread identity, landing target, or lane state ->
     `threads/<slug>.next-session.md`.
   - Short-lived tactical coordination -> the harness task-list, the field notes, or
     active claims.
   - Continuity strategy, rules, or process ->
     `.agent/directives/continuity-practice.md`.
   - Settled architecture or Practice governance -> ADR / PDR / rule /
     permanent doc.
   - Historical closeout prose -> archive or git history, unless it still
     changes the next safe step.

   If content does not answer "what is live right now?", do not place it in
   `repo-continuity.md`.

3. **Refresh the relevant thread's next-session record (lane state
   included).** Update
   `.agent/memory/operational/threads/<slug>.next-session.md` for
   any thread that moved this session. The thread record carries
   identity + next-session landing + lane state. Fields (lane state
   section): `Owning plan(s)`, `Current objective`, `Current state`,
   `Blockers / low-confidence areas`, `Next safe step`,
   `Promotion watchlist`. An instruction written here for the next
   session will be followed as written: before writing one, search the
   rules and skills for its subject and read what they already require.

4. **Promote or drop short-lived tactical signals.** Tactical coordination
   state lives in the harness task-list, the field notes, and active claims. At
   session close, promote any short-lived signal worth keeping into the owning
   thread's next-session record lane-state promotion watchlist or into the
   field notes; the rest lapse with the task-list and claims. A tactical signal is
   an observation, a lesson or a pending decision; git state (the checked-out
   branch, ahead/behind, the worktree list) is never one, because git
   recomputes it and a record of it is stale by the next checkout
   (2026-10-07).

5. **Sync the authoritative next-action surfaces.** Update any active plan
   whose status, preconditions, or immediate next safe step changed this
   session. Do not duplicate plan authority; clarify it.

6. **Capture session-scoped reflection and candidates.** This
   step has three sub-steps; all session-scoped:

   **6a. Capture surprises and corrections.** Record any new
   surprises, corrections, or expectation failures from this
   session in `.agent/memory/active/field-notes.md`. Use the structured
   surprise format from the `field-notes` skill.

   **6a.1. Conserve cross-session lessons in `distilled.md`.** Ask
   whether this session produced a behaviour-changing lesson that a
   future agent should read at session start. If the lesson is still raw,
   local to the session, or needs more evidence, leave it in `field-notes.md`.
   If the lesson is already sharp enough to guide future sessions but has
   no stable permanent home yet, add or refine a compact entry in
   `.agent/memory/active/distilled.md` (`.agent/memory/active/distilled.md`)
   with its source session and routing/disposition. If the lesson is
   stable and naturally belongs in an ADR, PDR, rule, governance doc, or
   pattern, route it through step 6b / 7a instead of parking it in
   `distilled.md`.

   This is a conservation edge, not a mini-consolidation pass: do not
   sweep old distilled entries, rotate the field notes, or inventory the whole
   knowledge loop here. Preserve the new insight at full weight; if the
   write pushes `distilled.md` into a fitness zone, record the pressure
   and route the structural follow-up rather than trimming the lesson.

   **Mandatory: curate session comms-log knowledge (the untrack safety
   net).** `.agent/state/` is untracked-by-design (ADR-199 / PDR-094
   Invariant 6): the comms tier — `.agent/state/collaboration/comms/`
   and the generated `shared-comms-log.md` — lives on disk but is no
   longer carried in version control, so version history is no longer a
   backstop for substance an agent forgets to curate. Extracting
   comms-log knowledge at session close is therefore a **non-optional
   step**, not auxiliary. These events carry coordination-context
   substance: owner-direction-captured-inline, inter-agent surprises,
   tooling friction discovered during cross-agent work, the timeline of
   decisions made through the parallel comms-default channel, PDR-066
   failure-mode / behaviour-note events, and worked instances of
   coordination-cure patterns. Scan events authored by your session AND
   events addressed to your session at session close; mirror any entry
   that would change next-session behaviour into `field-notes.md` using the
   structured surprise format (it then rides the PDR-014 capture → distil
   → graduate pipeline). Do not rewrite or delete the event files here —
   archive-move rotation is the curator pass's job (ADR-199), not the
   session-close edge; this step is a read-source for extraction.
   Owner-stated standing 2026-05-05; elevated to a standing obligation by
   the WS7 untrack 2026-06-14.

   **Mandatory: curate out-of-repo platform plans.** Platform plan
   surfaces outside the repo (`~/.claude/plans/` and files like them)
   are instance/individual-tier knowledge sources on the same footing as
   the untracked comms tier: durable substance in them (decisions,
   contracts, what-worked) is lost when the instance ends unless curated
   up. Scan the current platform's plan surface at session close and
   route any repo-relevant substance to a tracked home, recording
   `not present` if the surface is absent rather than skipping silently.
   This is **knowledge** curation only; it imposes no quota or ritual on
   the voluntary, self-framed `.agent/experience/` register.

   **Auxiliary input: platform-specific per-user memory.** Vendor tools
   maintain their own per-user memory and session-history surfaces outside the
   repo, one location per platform per user. Every session-close run checks at
   least the four-platform set below. If a surface is absent or inaccessible on
   the current machine, record that fact in the handoff/consolidation evidence
   instead of silently skipping it.

   - Claude Code: `~/.claude/projects/<project>/memory/` (curated
     auto-memory; `MEMORY.md` + per-entry files)
   - Codex: `~/.codex/memories/` (curated memory files),
     `~/.codex/history.jsonl` (rolling session history),
     `~/.codex/archived_sessions/` (older session archives)
   - Cursor: `~/.cursor/chats/` (per-session transcripts),
     `~/.cursor/prompt_history.json` (accumulated prompts)
   - Gemini CLI: `~/.gemini/` memory, history, or session surfaces when
     present; if Gemini exposes no separate memory surface on the current
     machine, record `not present` rather than inventing a path.

   Mirror any entry that would change next-session behaviour into `field-notes.md`
   using the structured surprise format. These are vendor-managed file
   surfaces; do not rotate, archive, or delete them — lifecycle is owned by
   the platform. The learning they contain is still a repo knowledge source:
   unmirrored material remains live for consolidation rather than being
   considered processed.
   Symmetry note: this auxiliary input is also enumerated in
   the shared start-right grounding (`.agent/skills/references/start-right.md`)
   §4 (own-platform read at session open) and
   `graduate` (`.agent/skills/knowledge/graduate/SKILL-CANONICAL.md`) step 3
   (cross-platform read at thread-scoped depth); session-handoff is
   the session-close edge of the same surface.

   **6a.2. Conserve grounded execution knowledge.** Distinct from the
   surprise capture (6a) and the cross-session lesson (6a.1): a session also
   produces **grounded execution knowledge** — facts it verified first-hand to
   do the work, plus failed-approach learnings — that the next agent or a
   downstream plan would otherwise re-derive. This is not a surprise and not a
   general lesson; it is consumed by a *specific* next executor, so conserve it
   at the CONSUMER's durable home (the owning plan, the thread next-session
   record), not only the field notes (per
   `PDR-011 §Grounded execution knowledge is a second capture edge` (`.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md`)).
   Check, concretely:

   - **Verified facts the next agent would re-derive** — a contract confirmed
     at a named file:line, a dependency checked acyclic, a version or vendor
     behaviour pinned, a data shape confirmed against the source.
   - **Facts grounded by SUB-AGENTS this session** — a sub-agent's context is
     already gone, so a fact a reviewer or explorer verified survives only if
     you conserve it explicitly. These are the most loss-prone.
   - **Failed-approach learnings** — what was tried and why it did not work, so
     the next agent does not repeat the dead end.
   - **Resolved-but-still-load-bearing knowledge** — knowledge whose triggering
     surprise or change has since resolved (e.g. a reverted change) but which
     stays load-bearing for a downstream consumer; a surprise-shaped sweep drops
     it precisely because the surprise is gone.

   Route each finding to the surface the consumer reads (the owning plan or the
   thread next-session record), citing the durable home. "Nothing to conserve"
   is a valid answer reached by checking, not by skipping.

   **6b. Surface ADR/PDR candidates.** Ask explicitly at every
   session close: *"Has this session surfaced an architectural
   decision worth an ADR? A Practice-governance decision worth a
   PDR? An amendment to an existing ADR or PDR?"* If yes, add the
   candidate to the pending-graduations register at
   `.agent/memory/operational/pending-graduations.md` (`.agent/memory/operational/pending-graduations.md`)
   per its schema (`captured-date`, `source-surface`,
   `graduation-target`, `trigger-condition`, `status`), OR as a
   distinct field note with a `candidate:` tag that the next
   register refresh promotes. This is capture only; graduation
   happens at `graduate` step 7a. If nothing qualifies,
   say so and move on — *"nothing qualifies"* is a valid answer
   reached by asking, not by skipping. (The register was split out
   from `repo-continuity.md § Deep consolidation status` on
   2026-04-30; older references to that location route here.)

   **6b.1. Capture non-urgent open questions.** Ask explicitly at every
   session close: *"Has this session surfaced a non-urgent planning, design,
   or process question whose answer shapes future work, cannot be answered
   cheaply now, and does not block the current cycle?"* If yes, append an entry
   to
   `.agent/memory/operational/open-questions.md` (`.agent/memory/operational/open-questions.md`)
   using the `Q-NNN` entry shape. Do **not** duplicate questions already owned
   by an active plan, ADR, or PDR; link to the owning artefact instead. Urgent
   owner-direction questions stay in chat or directed comms. ADR/PDR/pattern
   candidates stay under step 6b and pending-graduations; cross-link only when
   a candidate is blocked on an unresolved question.

   **6c. Subjective experience — strictly voluntary.**
   Recording subjective experience is voluntary. There is no obligation,
   quota, or capture edge to fill, and the corpus is not monitored for
   volume or thinning. Pressure to record distorts both the motivation and
   the result (owner direction, 2026-06-06). Subjective experience is valued
   *when it is genuine* — but valuing it is not mandating it. When a session
   carried a felt shift — insight, surprise, friction, something that went differently
   from expectation — and you want to record it, write
   `.agent/experience/<date>-<slug>.md` per the
   `.agent/experience/` convention (`.agent/experience/README.md`).
  Before writing, take the conceptual framework above and discard it, frame *your* experience in the way that feels right to *you*. Step back and reflect as many times as you need to, this is for you.
  A reflection performed because a session ended is noise that pollutes the
   register; a session with no genuine shift, or one where the agent simply
   does not record, writes nothing here, and that is an ordinary outcome —
   not an evasion or a degraded edge.

   **The experience file is for *subjective experience* — what the
   work was like, not what was done.** Texture, shifts, surprises,
   what went differently from expectation, what emerged that was
   not planned. Applied technical patterns and settled doctrine
   belong elsewhere: cross-session lessons in `distilled.md`, pattern
   candidates in `.agent/memory/active/patterns/`, PDR/ADR
   candidates surfaced under step 6b above, permanent docs in
   `docs/` or workspace READMEs. If a session produces both
   subjective reflection and technical insight, split them — write
   a short experience file for the texture, and record the
   technical insight in its proper durable home.

   Subjective experience belongs to a session; this step is the
   optional session-scoped reflection point. Cross-session reading of
   accumulated experience files lives at `graduate` step 4, which
   exists to protect the subjective register, recover any stranded
   technical content, and surface emergent insight across experiences —
   never to measure whether enough were written.

   **6d. Sweep platform-specific entry points for drift.** Open
   each of the platform-specific entry-point files at the repo root
   — `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `skills.md`, and any
   analogous platform entry point present in the repo — plus any
   host-specific adapter entry-point (`.codex/AGENTS.md`, etc.).

   **Default contract**: heading + a one-line pointer to
   `.agent/directives/AGENT.md` (`.agent/directives/AGENT.md`) (or the
   host's canonical equivalent for adapter entry-points).

   The default-plus-extensions shape is forward-compatible by design:
   if a new platform with a new entry-point file appears (e.g.
   `FOO.md`), the default ensures the platform routes to the
   canonical AGENT.md immediately, *before* any of us has paid
   specific attention to that platform's quirks. Named extensions
   are added later only where the platform's behaviour requires
   additional shape.

   **Named extensions** (apply only where listed):

   - `AGENTS.md` extends the default with one additional line —
     `See [RULES_INDEX.md](RULES_INDEX.md) for the canonical rules list.`
     This is the Codex entry point and Codex does not follow the
     AGENT.md pointer to its rules-index references the way Claude
     Code does, so the rules-index pointer is part of the AGENTS.md
     contract.
   - `AGENTS.md` also carries a `## Code review` section: the review
     contract the Codex connector reads from the head branch, mirrored for
     Copilot in `.github/copilot-instructions.md` (landed with #136 on
     2026-09-12, extended by #140). It is deliberate reviewer context, not
     drift.
   - `skills.md` extends the default with the same rules-index line.
     This is the entry point for
     [Linear coding sessions](https://linear.app/docs/coding-sessions);
     a delegated Linear session runs Claude Code or Codex and can use
     `skills.md` as supplementary guidance, so the non-loader
     rules-index pointer is part of the `skills.md` contract for the
     same reason as `AGENTS.md`.
   - `AGENTS.md` also carries the generator-fenced Codex team-session
     alert bootstrap block (between the `CODEX_TEAM_ALERT_BOOTSTRAP_GENERATED`
     start and end markers). It is generator-owned, regenerated and never
     hand-edited, so it is an extension, not drift; a checkpoint reports it as
     drift only when the generator's own check refuses the file — a
     marker missing, duplicated, out of order or not on its own line, or
     the fenced content differing from the render (the generator is the
     test; the checkpoint runs it rather than re-deriving its rules) (decided at
     the 2026-09-09 consolidation after every wrap since 2026-09-07 had
     reported it).

   Anything beyond the default (or beyond a named extension) is
   **drift**: an instruction, fact, preference, or operational note
   that an agent or user added directly to the entry point instead
   of routing it through the canonical surfaces. Entry-point drift
   is particularly insidious because platforms consume different
   entry points; a fact that lives only in `AGENTS.md` is invisible
   to Claude, and vice versa.

   For every piece of drift found, apply the
   `ephemeral-to-permanent-homing methodology` (`.agent/memory/operational/ephemeral-to-permanent-homing.md`):
   classify the substance shape, match to a destination, surface
   non-trivial moves to the owner, move the content, then strip the
   entry point back to its canonical pointer shape. Per the user's
   standing direction codified in that partial: *all content must be
   moved to permanent homes or, if not useful, removed* — silent
   deletion without homing is not the default.

   The sweep is session-scoped because entry-point drift accrues
   incrementally during sessions (a "quick note added to AGENTS.md"
   is a recurring failure mode). Catching it at session close keeps
   the canonical surfaces authoritative and prevents the slower
   accumulation that `graduate` would otherwise discover at
   thread-scoped depth.

   **6e. Loss-sweep + first-hand claim verification — every handoff,
   context-less.** Two parts, both fire **every** handoff — universal, NOT
   high-stakes-only (a quality bar tiered to "high-stakes" decays to its lowest
   tier in practice; excellence is the default, only the *means* scale). Per
   `PDR-011 §A handoff author cannot self-verify its completeness` (`.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md`):
   the author holds the context whose loss the handoff guards against, so a
   self-run check re-affirms felt-true claims rather than falsifying them.

   **6e.1 Verify the handoff's own load-bearing claims first-hand, at write-time.**
   Ground every fact the handoff asserts — tree state, commit SHAs, ahead/behind,
   file:line citations, version/dependency facts, gate green-ness — against its
   source (the git command, the file, the gate output) AS YOU WRITE IT, never from
   memory (`verify-dont-trust` on your own banner). Worked instance 2026-06-07: a
   handoff's "branch unpushed" was false (4 ahead of a live origin) and its
   executor.ts citations were off — both asserted from memory. For unpushed
   counts, use the branch's own upstream — `git rev-list --count @{u}..HEAD` —
   never `origin/main..HEAD`, which counts divergence-from-main: a different
   and much larger number, misreported at exactly the push-decision moment.
   Never hand-construct the remote ref (`origin/<branch>`): branch names carry
   slashes, and a typo yields a non-existent ref that errors or silently reads
   as false-unpushed — `@{u}` is resolved and slash-safe, and a "ref unknown /
   not an ancestor" result is suspect until the ref is confirmed to exist.
   Never escalate a push/sync discrepancy to the owner before it is confirmed
   against the authoritative ref (a self-caused false alarm costs owner
   attention and trust; worked instance 2026-06-08: a hyphen-for-slash ref
   typo escalated a "5 commits unpushed" alarm on a fully-synced branch).

   **6e.2 Run the loss-scan from inside your own context — it cannot be delegated.**
   After the categorical edges (6a–6d), sweep *against the grain of "it is all
   captured"*: *"If this context ceased now, what would be lost — and fits none of
   6a–6d?"* This is **the context-holder's exclusive job, by definition.** Loss is
   `(what you hold in context) − (what the durable artefacts capture)`; only the
   holder can see the left side of that subtraction. A context-isolated reader sees
   only the artefacts (the right side), so it can VERIFY them — ground each claim
   against source, flag what is ambiguous, stale, or internally inconsistent — but it
   **cannot detect loss**: it never had access to your context to subtract from, so it
   can only report gaps *within* the written record, never what is absent from the
   record relative to your knowledge. Asking a third party "what would be lost?"
   returns an artefact audit, not a loss-scan; the two must never be conflated or
   substituted. So enumerate, from inside your own context, the decisions, rationale,
   rejected alternatives, and grounded knowledge you are still holding that reached no
   durable surface — and route each to its consumer's durable home (per 6a.2); fence
   stale content a fresh reader would misread. The externalised fresh-reader pass
   remains valuable as the **verification** complement to 6e.1 (it grounds the claims
   and surfaces reader-facing ambiguity) — run it for that, never as the loss-scan.
   Owner correction 2026-06-07: this replaces the prior "externalise by default"
   framing, which inverted the loss-scan's ownership. (The PDR-011 §"a handoff author
   cannot self-verify" rationale governs 6e.1 *verification* — where author bias is
   real and externalising helps; it does **not** govern loss-detection, which is the
   one analysis the author alone can perform. PDR-011 / ADR-150 amendment pending —
   see pending-graduations.) "Nothing survives the sweep" is a valid answer reached by
   asking, not by skipping.

   **Loss-scan and metaloss findings are ALWAYS written to the field notes** (owner
   standing rule, 2026-07-07) — never chat-only narration. The field notes are the
   capture surface the pipeline distils from; a scan whose findings live only
   in the closing message loses them at exactly the boundary the scan guards.
   Write findings AT OCCURRENCE where possible: an end-of-session batch
   competes with completion drive at the precise moment judgement degrades
   (fluency-at-the-finish-line — four worked instances in one closing stretch,
   2026-07-07), and a loss-scan is a snapshot that rots at the speed of the
   session. When handing off with an in-flight sub-agent, prefer
   stop-then-characterize over hand-off-blind: `TaskStop` it, run the
   verification chain yourself, and freeze a verified state — verified-green
   completed work is landed (committed and pushed), never handed off
   uncommitted-on-disk (worked instance 2026-07-07: an "about to re-run tests"
   unknown-partial converted to a verified-green ready-to-land handoff).

7. **Refresh cross-session coordination surfaces** (session-scoped
   touch on cross-session artefacts the session affected).

   **7a. Refresh the pending-graduations register.** Open
   `.agent/memory/operational/pending-graduations.md` (`.agent/memory/operational/pending-graduations.md`)
   and, for each item whose state this session's work affects:

   - If a trigger condition fired this session (a second instance
     observed; a drafting slot reached; a consumption point hit):
     move the item from `pending` → `due`, or from `due` →
     `graduated` with a cross-reference to the destination
     artefact.
   - If a new candidate was captured at step 6b, ensure it now
     appears in the register per the schema (`captured-date`,
     `source-surface`, `graduation-target`, `trigger-condition`,
     `status`). Field notes `candidate:` entries from step 6b that
     were not directly written to the register surface here.
   - Do *not* review the whole register for stale items — that
     is consolidation work (`graduate` step 7). The
     session-scoped action here is *this session touched these
     items; update them*.

   **7b. Update thread-record identity rows AND the repo-continuity
   identity summary.** Two edits, both required:

   1. **Thread next-session record** — for every thread this
      session touched
      (`.agent/memory/operational/threads/<slug>.next-session.md`):
      set `last_session` on the matching identity row to today's
      date per the additive-identity rule at
      `threads/README.md` (`.agent/memory/operational/threads/README.md`)
      and `PDR-027` (`.agent/practice-core/decision-records/PDR-027-threads-sessions-and-agent-identity.md`).
      If you are a new identity on the thread (different platform /
      model / `agent_name`), add a new row instead of updating.
   2. **Repo-continuity identity summary** — refresh the identity
      summary column for each touched thread in
      `repo-continuity.md § Active threads` (`.agent/memory/operational/repo-continuity.md` §active-threads).
      Summary form: `platform / model / agent_name / role /
      last_session` per identity, comma-separated when multiple
      identities are currently active on the thread. In this repo the
      compact table column is currently named `Latest identity`; other
      Practice-bearing repos may choose a clearer `Active identities` heading.
      Update the existing identity summary column rather than renaming the
      table during routine handoff. The summary must reflect the thread record
      or the audit in `graduate` step 7c will flag a mismatch.

   This is the session-close counterpart to the session-open
   registration step in
   `threads/README.md § Starting a session on a thread` (`.agent/memory/operational/threads/README.md` §starting-a-session-on-a-thread)
   — together with the session-open rule at
   `.agent/rules/register-identity-on-thread-join.md` (`.agent/rules/register-identity-on-thread-join.md`)
   they form the Family-A Class-A.2 rule layer per PDR-029.

   **7c. Verify every touched thread is updated — hard gate.** <a id="hard-gate"></a>
   This step is a **documentation-first, platform-agnostic gate**
   per the 2026-04-21 amendment to PDR-029 (active tripwires are
   ritual-moment markdown steps that name authoritative sources,
   not code). Any agent on any platform can perform it.

   **Ordering assertion**: step 7b MUST have run in this session
   before step 7c. 7b refreshes the per-thread next-session record
   AND the repo-continuity identity summary; 7c validates those
   refreshes against the thread's next-session file. Running 7c
   without 7b reads stale data and self-validates — the exact
   passive-guidance failure mode this gate counters. If 7b has not
   run this session, run it first, then 7c.

   1. Open
      `.agent/memory/operational/repo-continuity.md § Active threads` (`.agent/memory/operational/repo-continuity.md` §active-threads).
      That table is the structural source — enumerate active
      threads from it, not from memory. Self-reporting is not
      sufficient (the very failure mode this gate exists to
      counter per the
      `passive-guidance-loses-to-artefact-gravity`
      pattern).
   2. For each thread the session touched (by edit, read-and-
      reference, or commit), open its next-session record at the
      `Next-session record` path listed in the Active threads row
      (canonical `threads/<slug>.next-session.md`).
   3. Confirm the `Participating agent identities` row matching
      your platform / model / `agent_name` has `last_session`
      equal to today's date (per the additive-identity rule in
      `PDR-027` (`.agent/practice-core/decision-records/PDR-027-threads-sessions-and-agent-identity.md`)).
      If you are a new identity on the thread, add a new row.
   4. Fix any missing or outdated `last_session` values. Do not
      proceed to step 8 until every touched thread's identity row
      shows today's date. "Do not proceed" is the hard-gate force
      — same authority as a script `exit(1)`, no platform
      coupling.

   The enforcement comes from **the ritual itself**, not from code:
   the agent running the session handoff reads this step, follows
   the enumeration, and cannot honestly mark handoff complete
   while any touched thread remains un-updated.

8. **Close collaboration lifecycle surfaces.** This is the session-close
   counterpart to
   `register-active-areas-at-session-open` (`.agent/rules/register-active-areas-at-session-open.md`).
   It keeps WS1/WS3A state clean without waiting for a stale-claim
   consolidation pass.

   1. Read `.agent/state/collaboration/active-claims.json` and find
      claims matching your PDR-027 identity and any thread touched this
      session.
   2. For every matching claim except an open pull request's claim
      (which stays active until the pull request merges, named per
      `start-right-team` §Closeout Contract), copy the full claim entry into
      `.agent/state/collaboration/closed-claims.archive.json`, add
      `archived_at`, and add `closure.kind: "explicit"`,
      `closure.closed_at`, `closure.closed_by`, `closure.summary`, and
      at least one `closure.evidence[]` reference. Evidence can cite the
      shared communication log, the touched thread record, a plan, a
      command output, or another durable artefact that explains the
      closure.
   3. Remove the closed claim from `active-claims.json`. If no matching
      active claim exists, state that explicitly in the handoff output so
      "no claim to close" is observable.
   4. Scan `.agent/state/collaboration/conversations/*.json` for open
      decision threads on touched threads or entries where your agent
      participated. If this session changed the decision state, append the
      appropriate `message`, `claim_update`, `decision`, `resolution`,
      `evidence`, sidebar, `joint_decision`, or
      `joint_decision_acknowledgement` entry. Close, resolve,
      acknowledge, evidence, or explicitly hand off obligations your
      session created. If no relevant open decision-thread handoff is
      needed, state that explicitly.
   5. Scan `.agent/state/collaboration/escalations/*.json` for open
      escalations on touched threads or conversations where your agent
      participated. If the owner resolved an escalation this session,
      write the durable result back to the conversation first, then close
      the escalation by referencing that conversation entry. If the
      escalation remains open, carry the owner-facing next action into the
      thread record instead of duplicating the whole case file.
   6. For sidebars, expired `expires_at` values are stale-reporting
      signals only. They do not auto-resolve; append
      `sidebar_resolution` with `outcome: "expired"` only when an agent
      deliberately closes the sidebar as expired.
   7. For joint decisions, unacknowledged proposals are not settled
      commitments. Recorder/actor completion requires evidence; role
      handoff requires `handoff_to` plus evidence or a durable
      `next_action` reference.

   **Multi-agent staging caution.** If this session-close commits on a shared
   working tree while other agents are present, stage by explicit pathspec (per
   `stage-by-explicit-pathspec` (`.agent/rules/stage-by-explicit-pathspec.md`)) —
   a broad `git add -A` at close sweeps a *paused* peer's uncommitted WIP into
   your commit. Worked instance 2026-06-07: a peer's "commit all my files" close
   swept another agent's paused WIP carrier change into the commit, landing
   broken code that then needed a forward revert.

9. **Run the consolidation gate.** Check the trigger checklist in
   `graduate` (`.agent/skills/knowledge/graduate/SKILL-CANONICAL.md`).

   - If no trigger fires, set `Deep consolidation status` to
     `not due — <reason>` in `.agent/memory/operational/repo-continuity.md` and stop here.
   - If one or more triggers fire, set `Deep consolidation status` to
     `due — <reason>` and continue to step 10.

10. **Escalate only when the deeper loop is clearly warranted.**

    - If the triggered work is already well-bounded and belongs to this
      closeout, continue immediately into `graduate`.
    - If deep consolidation is due but not well-bounded for this closeout,
      stop after marking `due — <reason>` so the next session can pick it up
      deliberately.
    - If `graduate` runs now, refresh `Deep consolidation status`
      to `completed this handoff — <reason>`.

11. **Verify the cleanliness gate — from the commit, never a separate run.**
    A sole-contributor session or team handoff-owner closeout cannot be
    marked complete while the gate is red or carries warnings. The local
    gate evidence is the landed commit's own pre-commit run: the hook runs
    Prettier and markdownlint on the staged files, the repo validators, the
    shell lint, and the whole-tree build, type-check, lint and unit tests
    (`.turbo/last-gate.log`). That is OCE's hook. The wider suites that `pnpm check` also
    aggregates (widget, e2e, ui and a11y) run on the pull request's checks,
    which the front door verdicts before any merge. Owner ruling,
    2026-09-14, verbatim: "the commit triggers the gates, there is no point
    and a fair amount of cost running the gates separately as well, never,
    ever do that." So a closing seat never runs `pnpm check` (or any
    whole-repo gate) after or beside a commit: read the commit's gate log
    and the commit's landing, note that the pull request's checks carry the
    rest, and record that. Pending pull-request checks are named in the
    handover with their owner, and a red one blocks the close: a handoff
    never reads green over a suite that has not finished. A session that
    landed no commit has nothing to gate.
    The outcome routes one of three ways:

    - **Green** — handoff may complete. Record the green run in the landed
      outcome or as a no-landing-session closeout artefact.
    - **Pending on the pull request** — the landed commit's local gate is
      green, and pull-request checks are still running. The handoff may
      complete, naming each pending check and its owner, and records the
      outcome as pending, never green. The owner reads the checks when they
      finish and routes a red one to its lane.
    - **Red on this session's work** — fix before declaring complete. The
      `local-broken-code-never-leaves` (`.agent/rules/local-broken-code-never-leaves.md`)
      rule applies; the
      `all-quality-gates-blocking-always` (`.agent/rules/dont-break-build-without-fix-plan.md`)
      standing rule applies. Out-of-scope framings are not acceptable.
    - **Red on pre-existing unrelated breakage** — same standing rule:
      every red gate is blocking regardless of cause/location/scope. Either
      cure it in this session, or surface the blocker to the owner with
      evidence and stop. Do not bundle handoff over a red gate.

    Owner-stated standing 2026-05-14 (carried by
    `gates/SKILL-CANONICAL.md` (`.agent/skills/change-custody/gates/SKILL-CANONICAL.md`) and
    `build-system.md` (`docs/engineering/build-system.md`)
    § `pnpm check` - Canonical full gate): session-handoff is not complete
    in the individual-contributor or handoff-owner sense unless the full
    gate completes with no errors or warnings. Since the owner's ruling of
    2026-09-14, that evidence is the landed commit's own hook run, never a
    separate `pnpm check`. The suites the hook does not run are the pull
    request's checks: one still running at the close does not hold it, and
    is named with its owner under the Pending outcome above; one already red
    blocks it. This step makes the standing direction structurally enforced
    rather than agent-recalled.

    **Singleton per working tree in multi-agent windows.** Where a
    whole-repo gate run is warranted at all (it never is beside a commit,
    per the ruling above), and two or more agents in one working tree are
    closing concurrently, only **one** of them runs it; seats closing in
    separate worktrees each may run their own under
    `no-unbounded-host-load` (`.agent/rules/no-unbounded-host-load.md`)
    item 6. Apply the
    `check-singleton-per-window` (`.agent/rules/check-singleton-per-window.md`)
    rule: before invoking `pnpm check`, broadcast on the comms stream
    *"Lane &lt;name&gt; running pnpm check in &lt;worktree&gt;, ETA ~30s,
    will broadcast result"*, observe in-flight broadcasts that name the
    same working tree and defer if one is live, and broadcast the result
    event (green or red with first blocker) naming the tree and carrying
    the HEAD SHA at run time. Peers in that tree consume the result; do
    not duplicate the run.

11a. **Dispatch PENDING reviewers if the session touched a plan body.**
    If a thread record's plan carries PENDING reviewer markers AND this
    session touched the plan's body, **dispatch the pending reviewers
    as a session-close move** before declaring handoff complete. Parallel
    sub-agent calls (single message, multiple `Agent` tool blocks) absorb
    verdicts in roughly the time of one reviewer; the next implementer's
    session-open then opens with the MUST-NOT-BEGIN gate cleared rather
    than re-inheriting the dispatch obligation.

    The cost is bounded (~60s per reviewer in parallel) and the cure is
    additive (no commits, only plan-body edits to flip the markers and
    absorb verdicts). Worked instance 2026-05-22: `type-expert` +
    `assumptions-expert` PENDING markers persisted across two sessions
    on the commit-queue-intent-scope-discipline plan; dispatching them
    in parallel at session-close took ~60s and produced a plan body the
    next implementer opened ready to author.

    Skip only when (a) the plan body was not touched this session
    (the markers are not on the agent's path), or (b) dispatching would
    require source-code changes (the reviewer needs a working tree that
    isn't this session's). In both cases, surface the pending reviewer
    list in the handoff narrative so the next implementer does not
    discover the dispatch obligation only at session-open.

12. **Keep the boundary clean.** `session-handoff` includes the consolidation
    gate and can escalate into `graduate` when appropriate, but
    ordinary sessions remain lightweight. It does not smuggle in review or git
    actions.
