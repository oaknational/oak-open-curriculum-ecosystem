---
name: oak-inter-practice-collaboration
description: "Join another Practice estate and exchange with it safely: the join ceremony. Use when a session's worktree repo and coordination home differ, or before writing, registering or claiming in another Practice estate. Not for a read-only look."
---

<!-- Generated from `.agent/skills/inter-practice-collaboration/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Inter Practice Collaboration

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Join a foreign Practice estate and exchange safely with zero prior knowledge of it — the runnable join ceremony for cross-estate work. Fires whenever a session's worktree repo and coordination home are different repos, or the session is about to write into, register presence in, or claim work in any other Practice estate's substrate; read-only estate looks are unceremonied, and a solo write into a QUIET Practice estate takes the lighter governance-only path. Enacts the inter-Practice collaboration protocol PDR.

**Governance**: the runnable enactment of
[PDR-125](../../../.agent/practice-core/decision-records/PDR-125-inter-practice-collaboration-protocol.md)
(the inter-Practice collaboration protocol). The PDR is the portable
doctrine; this skill is what makes it fire — a cold read of this file
is enough to run the ceremony without the PDR open. Both travel on the
plasmid together.

## Fire condition

Any of:

- the session's worktree repo and its coordination home resolve to
  DIFFERENT repos (explicit flag or `PRACTICE_COORDINATION_HOME`
  differing from the worktree's own root);
- the session is about to write into any other Practice estate's
  substrate (comms, claims, boxes, memory, plans — anything; an
  exchange receipt is a write);
- the session is about to register presence or claim work in
  another Practice estate (coordination posture, guest seats, thread joins).

Read-only looks at another Practice estate — mining, verification sweeps,
estate-state checks that write and register nothing — do not fire
this skill (owner ruling 2026-07-08: the protocols are for
collaboration, an enhancement, never a blocker on reading files). The
moment a read-only session decides to write, register, or claim, the
ceremony fires before that first action.

## Where the rest is

Three situations have their own file. When one applies, read its file in full before you act.

| Read | When |
| --- | --- |
| [`references/quiet-estate.md`](../../../.agent/skills/inter-practice-collaboration/references/quiet-estate.md) | Before a solo write into another Practice estate that looks to have no live seats, before calling it QUIET or skipping any ceremony step: how QUIET is classified, and what the lighter path still requires (steps 1 and 2 below, and a fresh branch) |
| [`references/porting-and-joint-text.md`](../../../.agent/skills/inter-practice-collaboration/references/porting-and-joint-text.md) | Before cutting a port from another Practice repo, before amending a peer's joint text, and before opening or merging a pull request for text both estates carry |
| [`references/worked-instances.md`](../../../.agent/skills/inter-practice-collaboration/references/worked-instances.md) | When a Core record needs a cure in both estates, and before delivering a batch on the strength of a scripted anchor pass. Also when this skill's canonical file is edited: the adapter is regenerated |

## The ceremony (ordered, each step gates the next)

1. **Read the home estate's write governance FIRST.** Before any write
   — liveness files included — read the host's naming and vocabulary
   doctrine (e.g. a donor-neutrality rule), its comms conventions, and
   its exchange paths. Guest writes are bound by the HOME's rules, not
   yours. Naming constraints are ASYMMETRIC by design: the home's
   vocabulary doctrine may forbid names the guest's own tree uses
   freely — learn the asymmetry from the home's rules, never assume
   symmetry. A session's cwd is a COORDINATE, not a boundary: estate
   governance binds writes and merges to each estate's gates, while
   authorship is unrestricted under this ceremony. The founding
   violation: a join event that named the host's Practice-donor repo
   directly, tripping the host's neutrality doctrine. A twin of a text
   another Practice repo already carries starts from THAT repo's bytes: a
   rename-mapped diff against its default branch comes before any write,
   shows which files differ only by host content, and shared text travels
   as bytes; a row re-authored in the seat's own words cost a settlement
   push and a review round to converge (2026-09-26). Before authoring a
   NEW Core file (a pattern, a rule), list that repo for the same
   name: a same-named file with different substance is a divergence only
   `git apply --check` finds, and the cure is one merged file carrying
   both instances, the same bytes in both estates (2026-09-30). Before
   bringing to one estate what only the other holds, search the history of
   the estate that lacks it (`git log --all -m -S'<a distinctive line of its content>'`,
   and for a named file `git log --all -m --diff-filter=D -- <path>`, since a file's
   name is often not in its content): it may have been removed
   on purpose, with the reason in the commit (one instance, 2026-10-01: a
   port made from a diff met a deletion made two days earlier on four
   reviewers' verdicts). A slice prepared
   for both estates is applied by one script in each estate's lane, committed on a
   local branch in each, and opened one estate at a time; the second copy carries
   the first review's cures as a second commit before it opens, and a cure to bytes
   another Practice repo has already merged travels back as its own small slice (three
   instances, 2026-10-01 to 02). The field note or register entry is the capture of an
   observation at the estate where it arose (one made in both estates is captured in
   both) and is never copied across as a capture; the knowledge it yields lands as the
   same bytes in both estates' homes.
2. **Declare the coordination home.** One substrate owns the
   arrangement's coordination state. Resolution order: explicit CLI
   flag, then `PRACTICE_COORDINATION_HOME`, then git-native
   resolution. A declared home that is missing or holds no
   recognisable substrate is a loud stop — never fall back silently.
3. **Resolve identity with the HOME repo's own derivation** — never
   carry your native name across. Your `session_id_prefix` is the join
   key: it is the ONE identity coordinate shared across estates, and
   it identifies a SESSION (a successor session is a new prefix and —
   for DERIVED names — a new name everywhere; same-name-different-prefix
   is an anomaly to surface and VERIFY before accepting: a rare
   legitimate derived collision is possible — finite wordlists — and
   the `(agent_name, id)` key disambiguates; a DECLARED owner/operator
   override may legitimately recur across prefixes, with the override
   declaration as the exemption proof). For DERIVED names one seed
   therefore yields TWO display names (per-estate wordlists — a
   declared override may instead present one name everywhere); when relaying content across estates, sign
   BOTH identities in the body with the shared prefix, so each side's
   readers can resolve the author (worked instance 2026-07-08: seed
   55b041 rendered "Pelican calls Spray" in one Practice estate and
   "Lacustrine Drifting Hull" in another).
4. **Register on the home stream**: the first comms write declares the
   FULL identity block (the home identity contract, e.g. PDR-027) —
   the home identity name, the canonical `id` disambiguator (the
   routing key is the `(agent_name, id)` PAIR — the UUID alone is
   not a usable routing target), `platform` and `model` as EXPLICIT
   fields (never left for readers to infer — platform vocabulary
   diverges across estates and the identity layer pins one value),
   the prefix join key, and `seed_source` — plus native-repo
   alias(es), the worktree repo-reference (origin + branch — never a
   machine-local checkout path in tracked content), and coordination
   posture (observer / implementer / exchange seat). The shared wire
   schema's REQUIRED minimum stays the four fields (name, platform,
   model, prefix); `id` and `seed_source` ride as the home identity
   contract requires. An owner-assigned or operator-overridden
   `agent_name` outranks the home derivation and is declared AS an
   override in the same registration (PDR-125 clause 5); the prefix
   join key binds unchanged. ALL pre-positioned successor details —
   the identity tuple AND the seating, timing, and commissioned scope
   — are hypotheses (PDR-125 clause 5): peers verify the successor's
   OWN registration at the successor's team-start and assume nothing
   carries over from a predecessor's handoff event.
5. **Arm the home watcher WITH HOME TOOLING**, heartbeat-filtered by
   default. A watcher is a writer: its heartbeat and seen files are
   writes into the home substrate, so the home's CLI — never your
   native repo's — runs it. Assert watcher liveness with the home's
   own assertion command before opening any claim.
6. **Post an adoption event** naming what you are picking up (lane,
   claim, boundary) so the home team sees the pickup; open claims in
   the home's repo-qualified area form.
7. **Exchange by the two-layer handshake.** Box files carry
   SELF-CONTAINED concept payloads (no SHAs, no dereferences, no
   moving targets); the paired comms event carries the time-bound
   layer (provenance pins, identity, sequencing, the box path).
   **Lint before delivery**: a box file lands in the receiver's
   working tree, where its whole-tree gates read it before any
   receipt, so the donor runs the receiver's own formatting and lint
   configurations over every box file and delivers only bytes they
   pass (PDR-125 clause 7). Run the receiver's format check and
   markdown lint, with the receiver's configuration files, over the
   box paths before posting the delivery event (one file linted with
   the home estate's config failed the receiver's gate, 2026-09-24).
   When a ported artefact is a DETECTOR (a validator, a conformance
   twin, a gate), its first live run on the receiving estate is a
   detector test: porting ports the authoring estate's lexical
   assumptions (quote style, path shapes), and the first run is the
   cheapest place to catch them — cure divergences in BOTH estates'
   copies in the same window (worked instance 2026-07-07: a
   conformance twin's usage-spec anchor assumed double-quoted CLI
   help; this estate single-quotes).
   **Every shared-machinery improvement carries a per-item twin
   disposition** recorded where the innovation lands (PDR-125
   clause 6): `twinned-in-window` (both estates in one window,
   diff-proven), `already-present-verify-parity`,
   `their-lane-owns-coordinate`, or `impossible-with-named-reason` —
   an improvement with no disposition is drift waiting for the next
   exchange turn.
   Lifecycle threads on the comms stream: delivered → acknowledged →
   integrated or rejected — every bundle receipted both ways. After joint
   text lands, the receipt names the merge commit and each joint file's blob
   id in that commit's tree (`git rev-parse <merge>:<path>`; `git hash-object`
   hashes the working-tree file, which may have moved), so the receiving estate
   byte-checks a wholly joint file and diff-checks one where only pieces are
   joint (the exchange seats' practice on three receipts, 2026-09-26; a
   convention, not a ruling). A twin found divergent after such a receipt
   is read first for a later change to either copy (a correction, or the
   receiver's own formatting, which PDR-125 lets a finished receipt
   survive), and only then for a check that was not run.
   **Format on receipt**: where the RECEIVING repo's conventions or
   gates refuse the donor's bytes (markdown conventions, heading
   shapes, gate-satisfying style), the estates align that convention or
   gate so the bytes stay identical, taking the higher of the two forms
   (a form is higher on the owner's word, or on a recorded failure it
   prevents together with that form shown firing; PDR-142 §How we
   judge) and, where nothing else shows either higher, the donor's,
   because by the owner's word one shared form is higher than two;
   until they do, change only what the gate refuses and
   declare each change in the integrating commit body as a debt to that
   alignment. A migration of a local file to the shared format states,
   before it runs, the exact local invariant it preserves (which values,
   in which order, read by which consumers), and its diff is judged against
   that sentence rather than against the migrator's memory of the file
   (2026-08-12). Where the donor's text is false
   here, take the remedies in PDR-142's order: raise the standard the
   receiver lacks, cure a donor-local fact at its source, cure a shared
   contradiction jointly, and write the concept in the receiver's words
   only for a context difference none of those removes.
   Concepts travel; identical bytes are fine wherever they carry the
   concept in the receiving repo's Practice context, and a receipt is
   finished when the concept reads true there (PDR-125 clause 7).
   **Corrections are new events** threading to their antecedent;
   never rewrite an exchange artefact or lifecycle event in place.
8. **Verify, never trust** (the host's adversarial-verification
   doctrine applies to peers too): every peer assertion is a pointer
   to verify first-hand; a peer's "not found" is a claim about their
   search; version or schema mismatches are typed refusals to
   surface, never best-effort parses.

## Leaving

Close claims you opened (an open pull request's claim stays active until
it merges), stand the watcher down cleanly (a
final-heartbeat-end event, so the home team reads intent rather than
silence), and leave a closeout event naming what remains and where the
lane resumes. An orphaned guest watcher emits false liveness into a
foreign estate — supervise it (`--supervisor-pid` or the home's
equivalent) so it dies with your session.
