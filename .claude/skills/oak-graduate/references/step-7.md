# Graduate: step 7, graduating settled content

Part of [the `graduate` skill](../SKILL.md). Read this at step 7, before any entry is graduated, deferred or left distilled: 7a the ADR and PDR scan, 7b the outcomes, 7b.1 the open-questions register; and before a rule or skill is written or amended.

7. **Graduate settled content.** This is the "enforce" edge of the knowledge loop (ADR-131 §Interaction Points, ADR-150 §Decision §5 — capture → distil → **graduate → enforce**). Treat it as a structural step, not a pass-through.

   **Graduating a learned lesson into its doctrine home is non-deferrable — it is the point of the pass.** Learning from a captured note (a Director brief's standing lessons, a session's distilled entry, a curator-pass finding) and writing it into its permanent home (rule / PDR / ADR / pattern / governance doc) IS consolidation; "owner-routed", "owner-gated", or "deferred to a future/synthesis session" is valid *only* for a genuinely owner-constitutive **decision** (a verdict, a product-scope call) — never for the **homing** of an already-settled lesson. Do not let an adjacent owner-gated decision's gating bleed onto a graduation: the model *verdict* may be owner-routed while the *craft lessons* graduate now. The one legitimate graduation-time deferral is **collision avoidance** — when the home is owned by an *active mid-flight thread* (see 7b), defer to that thread rather than author a colliding standalone artefact; a stable doctrine surface (a PDR, a governance doc) is never "mid-flight", so that exemption does not license parking a homing there. Deferring a homing as "owner-routed" when the home is a stable surface is the deferral-dressed-as-deference failure (`patterns/legitimate-principle-as-avoidance-cover.md`).

   **Graduation is where a note's local facts are taken out.** A note is written from one checkout, by one seat, and carries what is true there: which bot pushes, or that there is one; which credential; which named model a subscription offers; what a remote or a branch is called. A tracked rule, skill, prompt, plan or reference page states what is true of every checkout of the repository (`principles.md` §Any User, Any Machine), so the home names the role and the route ("the route this checkout's identity configuration names: a bot where one is configured, otherwise the operator's own identity"; "the default branch"; "the most capable model available"), and the instance fact goes to untracked per-checkout configuration or the operator profile. The test: would the sentence be true, and useful, for someone who cloned the repository into another organisation with no bot and other tools? A dated record of what happened in one checkout (a field-notes line, a thread record, a dated tool fact) is not guidance and is left as written. The same step separates voices: a per-user memory entry holds the owner's words and a seat's reading of them side by side, each marked, and a rule or skill carries no such marks. The home carries the owner's words as the owner's, carries a seat's reading as a reading or not at all, and says so when the words were given in another repository.

   **Inputs to the graduation scan**:

   - `.agent/memory/active/distilled.md` — refined cross-session entries from prior field-notes rotations.
   - `.agent/memory/active/field-notes.md` — recent surprises and candidate tags.
   - **[`.agent/memory/operational/pending-graduations.md`](../../../../.agent/memory/operational/pending-graduations.md) (the pending-graduations register)** — the structured list of captured candidates with per-item `captured-date`, `source-surface`, `graduation-target`, `trigger-condition`, and `status`. Items with `status: due` or `status: overdue` are the primary graduation candidates for this pass. Items with `status: pending` are reviewed to see whether their trigger condition has fired since last consolidation. The empty buffer is the target, so any item that has lingered is `overdue`, and every item is **decided in the pass** — graduate it, reject it, or confirm it duplicate. The disposition is recorded by the landed artefact and the commit, not a ledger; the decision-debt count metric (ADR-144) reports the live count and gates on it. The register was split out from `repo-continuity.md § Deep consolidation status` on 2026-04-30; older references to that location route here.
   - **[`.agent/memory/operational/open-questions.md`](../../../../.agent/memory/operational/open-questions.md) (the open-questions register)** — the structured list of non-urgent unresolved decision-shapes with `Q-NNN` identity, context, deferral reason, suggested resolution path, status, and links. Open entries are not graduation candidates by default; they are consolidation-time questions to answer, surface to owner, withdraw, or leave open with deferral-honesty.

   **7a. Scan for ADR-shaped and PDR-shaped doctrine** (do this *before* applying the three outcomes below). Walk every entry in `distilled.md` and every recent field-notes surprise and ask two questions:

   **Is this ADR-shaped?** An entry is ADR-shaped when:

   - It names an **architectural constraint, trade-off, or boundary** (not just an operational convention);
   - It is **stable across sessions** (has survived at least one subsequent session without correction);
   - It has **no existing governance home** (no ADR, no host reference or governance doc, no README section that already covers it);
   - It shapes **this repo's product architecture** (the next contributor in this repo would re-derive this decision without an ADR).

   **Is this PDR-shaped?** An entry is PDR-shaped when:

   - It names a **decision about how the Practice itself operates** (review discipline, planning discipline, knowledge-loop discipline, reviewer authority, consolidation discipline, agent infrastructure, cross-platform architecture, etc.) — substance about the Practice as a system, not about a specific repo's product;
   - It is **stable across sessions**;
   - It has **no existing Practice-governance home** (no PDR in `.agent/practice-core/decision-records/`, no section in the trinity that already covers it);
   - It would be **re-derived across repos** in the Practice network if not recorded. The adopter scope test: ADR adopter = next contributor in this repo; PDR adopter = next Practice-bearing repo that hydrates the Core. Decisions that would be re-derived across repos are PDRs; decisions re-derived within this repo are ADRs. See PDR-019 for the full reusability test.

   Pattern-shaped governance (e.g. reviewer dispatch patterns, review-discipline patterns) takes the PDR shape with `pdr_kind: pattern` frontmatter, not a memory/patterns entry. See PDR-007.

   Surface ADR candidates and PDR candidates explicitly to the user as two separate numbered lists, with a one-line justification each. The user decides which to promote, which to send to other governance surfaces, and which to leave distilled for further validation. **Do not silently leave ADR- or PDR-shaped doctrine unpromoted** — that is the enforce-edge failure mode ADR-131 §Self-Referential Property warns about. If nothing qualifies in a given category, say so and move on.

   **7b. Apply graduation to each distilled entry.** For each entry, apply two criteria:

   a. **Stable?** — not contradicted by recent work.
   b. **Natural home?** — an existing permanent doc (ADR, governance doc, README, TSDoc) where it belongs.

   A fired trigger is not "graduate standalone now". When a pending-graduation's
   trigger fires, the next check is WHERE its permanent home lives. If that home
   (an ADR, contract, doc section) is owned by an active mid-flight thread,
   authoring a standalone artefact collides and duplicates — defer to the owning
   thread, and survey the plan estate (not just the register) before authoring.

   Three outcomes:

   - **Both met** — create the permanent doc entry first, then remove from `distilled.md`.
     Read the new passage against the home's other sections and against every rule it
     cites before it lands: two slices of 2026-10-02 drew nine review findings, each a
     contradiction between an added passage and a contract the same file or a cited rule
     already stated. Prediction: a graduation pull request draws no such finding;
     falsifier: two on one graduation pull request whose passages were read this way.
   - **Stable but no natural home** — do not leave it in distilled.md indefinitely. Raise this with the user: the content may justify *creating* a new permanent home (a new doc section, a new ADR, a new governance page). The conversation is the point — stable knowledge without a home is a signal that the documentation structure has a gap.
   - **Not yet stable** — leave in distilled.md for further validation.

   Always graduate useful understanding — fitness pressure on the target doc is handled in step 9 via the three-zone scale, never by deferring graduation. The barrier is "stable and useful enough to place," not "no longer agent-operational." Common destinations:

   - **Rules / principles** codified in `.agent/directives/principles.md`.
   - **Host-repo architectural decisions** → ADRs in the host's decision-record directory.
   - **Practice-governance decisions** → PDRs in `.agent/practice-core/decision-records/` (portable; travels with Core). Pattern-shaped governance uses `pdr_kind: pattern` frontmatter.
   - **General abstract engineering patterns** (ecosystem-agnostic, synthesised from ≥2 instances) → PDRs in `.agent/practice-core/decision-records/` with `pdr_kind: pattern` (portable; travels with Core; authored fresh via synthesis — instances stay in `memory/active/patterns/`).
   - **Specific engineering pattern instances** → `.agent/memory/active/patterns/` (repo-local, ecosystem-grounded).
   - **Tooling documentation** → `docs/engineering/build-system.md` or equivalent.
   - **Workspace-specific gotchas** → workspace READMEs.
   - **Meta-principles about the Practice itself** → a dedicated PDR in `.agent/practice-core/decision-records/` (portable governance), or `practice.md` §Meta-Principles when intrinsic to the Practice's structure.

   Practice Core structural changes (new sections, reorganisation, new artefact types, new Core directories) are rare but valid — they require user approval and are typically captured as PDRs against the Core contract. This **closes the loop** on the knowledge gained from sessions.

   **7b.1. Drain the open-questions register.** Walk every entry in
   [`.agent/memory/operational/open-questions.md`](../../../../.agent/memory/operational/open-questions.md)
   whose `Status` begins with `open`. For each entry, choose one outcome and
   update the entry in place:

   - **answered-in-place** — a clear answer has emerged from repo evidence,
     comments, a landed plan, an ADR, a PDR, or another durable artefact; update
     the status and link the evidence.
   - **withdrawn** — the question has been overtaken by events or no longer
     applies; update the status with a one-line reason.
   - **open** — only when a named constraint still prevents resolution; record
     deferral-honesty evidence and falsifiability in the entry or closeout.

   **In a DEDICATED consolidation, drive this register to zero exactly as
   pending-graduations is driven** (owner directive 2026-06-28). Every entry must be
   *decided* this pass — answered, withdrawn, re-homed into its owning artefact, or
   **explicitly kept open by the user, LIVE, in this pass**. `open` as an agent default
   ("deferral-honesty") does NOT satisfy a dedicated pass, and neither does a recorded
   `keep-open granted by user, <date>` note from a prior session — a recorded grant is
   a claim to re-verify with the owner, never standing authority
   (`precedence-is-not-approval`; owner correction 2026-07-02 after two recorded grants
   were found not to carry the owner's agreement). Keep-open is a USER-ONLY grant,
   surfaced via `AskUserQuestion`, consumed by the pass it is given in. For genuinely
   long-lived questions, prefer re-homing into the owning artefact (a plan, a PDR's
   open-questions section, a thread record) over holding them here under a grant.
   (Outside a dedicated pass, the lighter answer/withdraw/leave-open disposition above
   applies.)

   Do not convert open questions into pending-graduations entries unless the
   question has become a candidate doctrine, pattern, ADR, or PDR. When both
   surfaces are relevant, cross-link rather than duplicate.

   **Every new or amended rule in `.agent/rules/`** MUST cite the ADR(s) AND/OR PDR(s) it operationalises at the top of the file. Every new or amended skill in `.agent/skills/`** SHOULD cite its establishing ADR(s) and/or PDR(s). This is the enforce-edge reinforcement: enforcement surfaces that cannot name their source decision cannot evolve with it. Rules operationalising Practice-governance substance (review discipline, planning discipline, etc.) cite the relevant PDR — they do not need to cite a host ADR if the substance lives only as Practice governance.
