# Graduate: steps 9 and 10, fitness pressure and the practice exchange

Part of [the `graduate` skill](../SKILL.md). Read this at step 9, when a file is in the soft, hard or critical zone, when fitness pressure remains after a layer is processed, or at closure; and at step 10, when the practice box holds incoming or outgoing files.

The core's section on learning preservation is the **per-write rule**: it governs the moment of
individual capture or graduation. The companion **layer-orchestration
rule** is
[PDR-046 (Layered Knowledge Processing — Preserve First, Restructure
Second)](../../../../.agent/practice-core/decision-records/PDR-046-layered-knowledge-processing.md),
which governs how the per-write rule composes when work intentionally
traverses multiple layers (capture → distillation → permanent doctrine
→ permanent-doctrine internal restructuring) in a single pass. Read
PDR-046 alongside this section. Together they form one discipline:
substance is never compressed (per-write rule); fitness applies at
rest, not in-process; the staircase is walked bottom-up until
knowledge has reached its durable home (PDR-046 §Decision).

If learning belongs in `field-notes.md`, write it. If field-notes rotation is
due, distil it. If distilled learning belongs in `distilled.md` or a
permanent home, write it there at full weight. Resulting fitness
pressure routes to step 9 as follow-up structure work — refine,
split, graduate, or adjust limits — never as retroactive permission
to have written less.

When residual fitness pressure persists at rest after a layer's
processing completes, the default response is **graduation upward, not
compression** ([PDR-046 §Move 3](../../../../.agent/practice-core/decision-records/PDR-046-layered-knowledge-processing.md#move-3--a-layers-fitness-pressure-is-addressed-by-processing-the-next-layer-up-not-by-compression)).
Substance ready for its durable home leaves the layer to that home;
the source layer's shape relaxes naturally. Refinement / split /
target-revision becomes the appropriate response **only** when no
substance remains ready to graduate. This is the structural cure for
"the destination is full" reasoning at consolidation: the layer is
not full of substance to remove, it is full of substance to graduate.

9. **Actively manage fitness thresholds** (ADR-144 three-zone model).
   **Fitness warnings must be analysed and routed to the proper structural
   response, not answered by opportunistic trimming and never used to
   suppress learning.** A SOFT, HARD, or CRITICAL warning is a signal —
   sometimes the file has accumulated low-value entries (refine), sometimes a
   reference surface needs an intended long-term structure, sometimes the limit
   was set before the substance grew legitimately (extend target or limit), and
   sometimes the file simply received important knowledge before the structure
   caught up. Reaching for "delete some lines" first is the
   failure mode this discipline forbids. Refusing to write or distil useful
   learning in order to keep fitness green is the companion failure. Run
   `pnpm practice:fitness` (or `pnpm practice:fitness:informational` for a
   non-blocking report). The validator discovers every live markdown file
   that declares fitness or lifecycle metadata in YAML frontmatter, excluding
   archives, backups, and incoming practice boxes. Every declared metric
   lands in one of four zones:

   - `healthy`: within design envelope. No action.
   - `soft` ("think about it"): above target, within hard limit. Consider refinement at this consolidation or the next natural boundary. Never blocks.
   - `hard` ("do something soon"): above hard limit but within
     `hard limit × CRITICAL_RATIO` (1.5). Preserve learning first, then
     remediate before consolidation closure, open an explicit remediation
     lane. Do not roll back or suppress
     the learning to make the gate green.
   - `critical` ("loop failure signal"): above `hard limit × CRITICAL_RATIO`.
     Stop routine work and open a remediation lane — see ADR-144 §Loop
     Health. Critical is a loop-health alarm, not permission to delete or
     withhold understanding.

   For any file in `soft`, `hard`, or `critical`:

   a. **Analyse by reading the content and asking the impact question — never from
   metadata.** The question is *"does this knowledge belong here, or where would it
   have more impact?"*, asked of the content itself — for every surface the pass
   touches, not only the ones a limit flags (the most important mislocations trip no
   limit: buried-but-correct knowledge, a diluted high-traffic surface, a lesson
   homed where it never fires). Fitness is one weak, partial noticer, never the
   trigger or the answer. Read the surface and state what the read found — knowledge
   to relocate to where it fires; completed or already-homed narrative diluting a
   live surface (drain it to free the surface for the next reader, judged against
   the file's `overflow_disposition` / `continuity-practice` §Disposition:
   leave-if-live, else graduate, then archive, step 6b); or genuinely dense live content
   earning its place. A verdict resting only on size, role, or a limit ("legit
   growth", "big continuity file", "over/under the limit", "owner-routed") is
   forbidden — it answers the proxy, not the impact question.
   b. **Refine** — compress, deduplicate, remove entries covered elsewhere.
   c. **Restructure reference surfaces** — follow `split_strategy` only for
      reference or documentation surfaces where the change is the right
      long-term structure for already-understood substance. Drainable buffers
      use `drain_strategy` and item dispositions instead.
   d. **Extend target** — agents may raise `fitness_line_target` modestly with rationale.
   e. **Extend limit** — only the user may raise `fitness_line_limit`, `fitness_char_limit`, or `fitness_line_length`.

   For any file in `critical`, also run the short three-question post-mortem from ADR-144 §Loop Health: why the earlier zones did not fire, whether the hard limit is set correctly for the file's role, and whether the file is a symptom of a missing graduation (ADR, governance doc, README) elsewhere. Record the answers in the consolidation output.

   At consolidation closure, run `pnpm practice:fitness:strict-hard` to
   expose unresolved hard or critical pressure. If the command fails because
   knowledge was preserved correctly, do not undo the knowledge. Closure
   still needs a concrete disposition: remediate now, open an explicit
   remediation lane with acceptance criteria. Changes to fitness thresholds are self-documenting
   via frontmatter. An ADR amendment is only needed if the fitness system
   itself changes.
10. **Manage the practice exchange.** Two directions:

    **Incoming**: If `.agent/practice-core/incoming/` contains files, follow the integration flow in `.agent/practice-core/practice-lineage.md`. **Practice evolution is not linear** — an incoming Practice can be behind in some areas and ahead in others. Never dismiss an incoming as "stale" because one file or section is older than the current version. Compare bidirectionally, file by file and section by section. Key steps: (a) check the provenance chain in the YAML frontmatter; (b) compare across the full Practice system bidirectionally — including `practice-core/decision-records/` (PDRs and PDRs with `pdr_kind: pattern`), which is the first-class Core decision surface per PDR-007; (c) apply the three-part bar (validated by real work? prevents recurring mistakes? stable?); (d) present specific proposals to the user; (e) clear the box only after integration is complete and user-approved. Do not clear the box unilaterally. If distilled.md entries have matured into meta-principles about the Practice itself, they may graduate to a dedicated PDR in `.agent/practice-core/decision-records/` (or `practice.md` §Meta-Principles when intrinsic to the Practice's structure).

    **Outgoing**: PDR-007 narrowed `.agent/practice-context/outgoing/` to **ephemeral exchange only** — transient sender→receiver notes that expire after integration. Substance with durable value has four proper homes:

    - **Portable Practice governance** (review/planning/consolidation/etc. discipline) → PDR in `practice-core/decision-records/` (travels with Core; no outgoing copy needed).
    - **General abstract patterns** (ecosystem-agnostic, ≥2 instance synthesis) → PDR with `pdr_kind: pattern` in `practice-core/decision-records/` (travels with Core; authored fresh via synthesis).
    - **Host-local reference material** (platform-specific notes, ecosystem-specific examples, scripts) → `.agent/reference/` (host-local; does not travel).
    - **Ephemeral exchange context** (framing notes, short-lived write-back packs targeted at a specific receiver) → `.agent/practice-context/outgoing/`.

    At consolidation, any `outgoing/` file whose substance exists nowhere else is a **defect** (per PDR-007): it must promote to one of the three durable homes or be deleted as a staging artefact that never graduated. New insights from completed work route to the appropriate home by substance shape, not by legacy "put it in outgoing" habit.

    Practice Core structural changes (new Core directories, changes to the contract) are proposed as PDRs against the Core contract, with user approval.

For `dedicated-knowledge-curation`, `complete` requires that the knowledge the pass
touched lives in its **highest-impact home** (verified by reading the content, not
by a fitness number) and that every drainable buffer item is dispositioned. A
softer fitness report is never completion evidence; a residual signal at rest is
reported, not chased.
