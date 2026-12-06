# Graduate: steps 4, 5 and 5a, the experience audit, pattern extraction and the skills read against their use

Part of [the `graduate` skill](../SKILL.md). Read this at steps 4, 5 and 5a: when auditing `.agent/experience/`, extracting a pattern, or reading the skills against their recorded use.

A consolidation checks each domain skill the period's findings touch, reading the skill's
failure-shape and pitfall passages against those findings and re-truing what they contradict; the
record names at least one skill it checked (napkin 2026-03-07; graduated 2026-10-01 at the owner's
card).

4. **Audit `.agent/experience/` for three things, not one.** The experience directory is for *subjective experience* — what work was like, not what was done. The audit therefore has three distinct purposes (see [`.agent/experience/README.md § Why the audit step exists`](../../../../.agent/experience/README.md)):

   a. **Preserve the purpose** — scan for files that have drifted into technical content; this displaces the subjective register the files are meant to hold.

   b. **Recover stranded insight** — where technical content is found, extract it to its proper home (`distilled.md`, permanent docs in `docs/`, ADRs, READMEs) and replace the experience file with a brief reflective stub.

   c. **Surface emergent insight across experiences** — read recent experience files together, not individually. Patterns, principles, or decisions that no single experience named may become visible only when several are read as a whole. Name these elsewhere as pattern candidates, PDR candidates, ADR candidates (surface to step 7a for graduation).

   Purpose (c) is the most valuable and the most easily skipped. Even when purposes (a) and (b) produce no work (no drift, no stranded content), purpose (c) still fires — read across the recent experiences with the cross-plane / cross-session lens, and record any emergent observation for the graduation scan.

   Experience writing is **strictly voluntary** (see [`experience/README.md`](../../../../.agent/experience/README.md)): there is no quota, obligation, or session-close requirement, and the corpus is **not** monitored for volume or thinning. Pressure to record distorts the motivation and the result — a reflection written because it felt *due* is performance, not experience. Do **not** treat a quiet or thinning corpus as a problem, a degraded capture edge, or a loop-health signal; not writing is a valid, ordinary outcome. Purpose (c) reads across the experiences that *do* exist to surface emergent insight — it never measures whether enough were written.
5. **Extract reusable patterns.** Review completed work for patterns that meet the barrier: broadly applicable, proven by implementation, prevents a recurring mistake, and stable. This covers all types of learning — code patterns, process patterns, architecture patterns, structural observations, agent operational concerns, behavioural rules, domain-specific gotchas — anything reusable that would change behaviour if read before similar work. Extract qualifying patterns to `.agent/memory/active/patterns/` as specific ecosystem-grounded instances (one pattern per file, markdown with frontmatter). See `.agent/memory/active/patterns/README.md` for the frontmatter schema, category options, and barrier criteria.

   **Three destinations, not one** (per PDR-007). The substance shape determines the home:

   - **Engineering instance, ecosystem-specific** → `.agent/memory/active/patterns/`. TypeScript/Zod/Vitest/SDK-specific patterns live here. Each entry is proven in a concrete repo context. Most pattern candidates land here.
   - **Engineering abstraction, ecosystem-agnostic** → Practice Core PDR
     with `pdr_kind: pattern` (via **synthesis**, not move). When ≥2
     instance patterns across repos or ecosystems express the same underlying
     general principle, author the general form fresh as a PDR. **Instances
     stay in `memory/active/patterns/`** — synthesis does not move them. The
     former Practice Core `patterns/` directory is retired by PDR-007.
   - **Practice governance** (review discipline, planning discipline, knowledge-loop discipline, reviewer authority, agent infrastructure, etc.) → **not a pattern; it is PDR-shaped.** Surface the candidate under step 7a (PDR scan) instead. Practice-governance patterns absorbed into PDRs keep their instance files in `memory/active/patterns/` with `related_pdr: PDR-NNN` frontmatter linking to the general governance form.

   **Cross-session scan**: Read field notes from the current rotation window as a chronological sequence, not just the latest session. The most important patterns often emerge from the *interaction* of observations across sessions — a correction in session 4 may reframe an observation from session 1, or a recurring mistake across sessions may reveal a structural cause invisible in any single session. Ask: "What do these sessions know together that none knows alone?" See `patterns/cross-session-pattern-emergence.md`.

   **Taxonomy-seam meta-check** (Family B Layer 1 per [PDR-029](../../../../.agent/practice-core/decision-records/PDR-029-perturbation-mechanism-bundle.md); consumes register item `memory-taxonomy-meta-check`): ask — *"Did any field note or pattern candidate in this pass resist classification into the three memory planes (`active/`, `operational/`, `executive/`)? Did any entry naturally belong in multiple planes at once?"* If yes, capture as a seam-review candidate in the pending-graduations register with `graduation-target: taxonomy-review`. Multiple seam-review candidates accumulating (≥3 in a single consolidation, or ≥5 across consecutive consolidations) signal that the three-plane taxonomy itself needs re-evaluation — raise with owner for a `taxonomy-review` session rather than forcing candidates into an ill-fitting plane.

   **Cross-plane path scan** (Family B complement; per PDR-028 Executive-Memory Feedback Loop): for each field note or pattern candidate in this pass, ask — *"Does this carry `Source plane: executive` or `cross_plane: true` as an origin / span tag (per [PDR-030](../../../../.agent/practice-core/decision-records/PDR-030-plane-tag-vocabulary.md))?"* Entries tagged across planes route through the graduation channels defined in PDR-028 rather than the default same-plane channel.
5a. **Read the skills against their recorded use.** Run `pnpm --silent agent-tools skill-use harvest`, then `pnpm --silent agent-tools skill-use report --since <the previous pass's date>`. For each skill with new lines, or a `skill:` line in the field notes, run the pass in [`skill-use-evidence.md`](../../../../.agent/skills/references/skill-use-evidence.md) §The pass: read its record beside the field notes, `distilled.md`, the comms record and the period's thread records, and end it in a change to its text, a change to its description or caller, an eval case, a merge or retirement proposal, or a stated no-change. Run the evals of each skill the pass changed. Last, ask what skill or class of skill the period's work wanted and did not have. The closeout names every skill read, what changed, and the observation each change points at. A pass that ends in a table and no change is recorded as such; the third in a row means the pass is redesigned, not repeated.
