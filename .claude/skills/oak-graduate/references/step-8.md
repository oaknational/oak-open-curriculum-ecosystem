# Graduate: step 8, the Practice Core read against current practice

Part of [the `graduate` skill](../SKILL.md). Read this at step 8, before proposing or applying any amendment to the Practice Core or a PDR.

8. **Review the Practice Core for upstream refinement.** The previous step moves new knowledge *into* permanent homes (downstream). This step does the opposite: reads *existing* Practice Core content against current practice and surfaces refinement opportunities (upstream). Without this step, the Core carries intent, mechanisms, examples, and templates that drift from current practice as everything around them evolves. Session learning that contradicts, extends, or refines existing Core substance must reach the Core or the Core stagnates.

   **Surfaces reviewed**:

   - **Trinity** (`.agent/practice-core/practice.md`, `practice-lineage.md`, `practice-bootstrap.md`) — blueprint prose: artefact map, knowledge loop, evolution rules, bootstrap templates.
   - **Entry points** (`.agent/practice-core/README.md`, `index.md`) — orientation and hydration guidance.
   - **Verification and operational** (`.agent/practice-core/practice-verification.md`, `CHANGELOG.md`) — bootstrap checklist, acceptance criteria, change log.
   - **Decision Records** (`.agent/practice-core/decision-records/`) — every existing PDR (001 onward), including PDRs with `pdr_kind: pattern` for authored abstractions.

   **What to review for**:

   - **Contradiction**: session learning directly contradicts a trinity claim, a PDR's rationale, or a pattern's decision. The session is more recent evidence; the Core content must be updated or the session evidence explicitly rejected with written rationale.
   - **Extension**: session learning extends a Core substance — new instance of a pattern, new consequence of a PDR, new case the bootstrap template did not cover. The extension belongs in the existing Core surface (amendment), not as a separate new document, if it is genuinely an extension.
   - **Refinement**: session learning sharpens the Core's existing statement — a looser rule becomes tighter; an abstract principle gains a concrete example; a template acquires a clarified variant. Refinement lands as an in-place edit to the existing surface.
   - **Supersession**: session learning renders a Core substance obsolete or partially superseded. Old PDRs use `Status: Superseded in part by PDR-NNN` or `Superseded by <Core section>` rather than being deleted. Trinity sections that no longer match current practice are rewritten with a reference to the superseding substance.
   - **Drift detection**: does the trinity still describe how work actually happens? Do bootstrap templates still reflect current stack decisions? Do PDR Notes sections (the host-local context fences) still match repo reality? Drift is more common than contradiction; it accumulates silently and surfaces only on deliberate review.

   **How to run the review**:

   1. Enumerate Core surfaces. For each, the question is: does recent session content (this session's work, the rotated field notes, the graduated PDRs) contradict, extend, refine, or supersede anything here?
   2. Surface candidates to the user as a numbered list. For each candidate: Core surface affected + type of change (contradict / extend / refine / supersede) + one-sentence summary of the evidence and proposed amendment.
   3. **Author Core amendments on best effort; the owner does NOT pre-approve each one** ([PDR-104](../../../../.agent/practice-core/decision-records/PDR-104-best-effort-doctrine-authoring-in-consolidation.md)). The main agent — never a sub-agent, per [PDR-003](../../../../.agent/practice-core/decision-records/PDR-003-sub-agent-protection-of-foundational-practice-docs.md) — drafts and applies, with the care-and-consult posture on dense Core content. Review rigor is the PDR-101 graduation quorum and ordinary reviewer dispatch (does the doctrine hold up?), not an owner pre-ratification (may I write it?). The kept action-authority / safety gates (merge, plan-promotion, Sonar authorisation, `--no-verify`, fitness-limit raise) are unaffected. Surface the candidate list (step 2) so the owner reviews through the normal flow, not as a pre-approval gate. PDRs in `decision-records/` follow the same discipline as the trinity.
   4. Apply amendments as diffs. If substantive, amendments are captured in the Core `CHANGELOG.md` with a short summary.

   **When nothing qualifies**: say so and move on. Not every consolidation produces Core refinement. But "nothing qualifies" is a conclusion reached by review, not by skipping review.

   **Scope signal**: if a single consolidation surfaces many Core amendments (> 3), the rate of structural change is high. That count is an **untuned reflection-trigger, not a hard cap** — the `> 3` default was reasoned early and never calibrated under heavy usage. When it fires, run the reflection — *is validation keeping pace with the structural change? is there any instability evidence (a recent Core change reverted, churned, or contradicted)?* — and let the **answer**, not the count, decide whether to pause-and-stabilise before further Core restructuring. The absorbable rate scales with validation capacity (the sessions and agents applying the Core), so under heavy usage the ceiling is plausibly higher; tune it empirically by observing whether Core changes **stabilise** (stay in use) rather than revert in subsequent sessions, not by guessing a new number. This is the diagnostic signal ADR-131 §Self-Referential Property names; when a pause is genuinely warranted, record it in `.agent/memory/active/field-notes.md` so the posture persists into the next session.
