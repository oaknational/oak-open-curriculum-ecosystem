# Errors and false pointers the builders reported

Working list, as reported; each is checked first-hand before it is corrected. Line numbers
are of the text before its move.

Which entries were corrected, and which were left with the reason, is recorded per skill
in `manifest-reviews.md` under "Second wave". An entry with no line there is not yet checked.

## under-the-hood (builder's report; original line numbers; check each first-hand before fixing)
- L336 "Both must hold" heads six bullets.
- L314 lists `setup` under `modes_used`; L181 says setup is not a mode; L64 names three.
- L18-25 bar any check before the person steers; L328-332 need the state file read before the greeting.
- L192 gives `corepack enable` as a step; docs/engineering/setup.md L13 says hooks do not find a corepack shim.
- L339-340 repeats the usage-statistics rule of L47-48 (redundancy: improvement, not error).
- Pointers made false by move: core "documents mapped below"; core "Each repo-intent document below"; overview-and-tour "the document map below", "continue here"; primer-edge "the modes above", "continue here"; core Re-entry "the read-only probes".
## cricket: "reduced suite" (L100, L192) not defined anywhere.
## coordination-fold (builder's report; original line numbers)
- L85 and L141: two steps numbered 3. L85-93: "precondition" 3 runs beside step 5 push, before step 6.
- L197, L213: "`pr-lifecycle` §Phase 2" links to pr-lifecycle core; Phase 2 now in its references/phase-2-description.md. (caused by 1195 move: ERROR)
- L14 + description: "to main"/"merge main in" literal vs step 4 L143-149 default branch read from remote.
- L180: "the post-merge fast-forward of the primary" performed by no step.
- L40 vs L321: fold-clock hedged vs required.
- Pointers made false by move: core L24 "Step 9 of the ceremony", L50 "(step 10)", L70 "(steps 5, 9 and 10)", step 11 stands alone; cutting-the-branch.md L5, L80-81 "step 9" links to SKILL-CANONICAL.md; ceremony.md step 6 "(rule Action 3)".
- Size: every fold reads core 11,345 + ceremony.md 12,959 = 24,300.
## inter-practice-collaboration (builder's report; original line numbers)
- L323: plan path `agent-tooling/current/inter-practice-collaboration-protocol.plan.md` exists only under `.agent/plans-backlog-2026-07/` (dead path: ERROR).
- L50-52 lighter path silent on steps 3, 7, 8 (gap; improvement). L319-320 "six friction classes" vs PDR-125 seven clauses (unverified).
- Pointers made false by move: quiet-estate.md "every step below binds in order", "steps 1 AND 2", "step 1"; core L19-20 "a cold read of this file is enough to run the ceremony".
## update-dependencies (builder's report; original line numbers)
- L221-232: rebuild done in the checkout, calls byte-identical regeneration strongest; cited rule `lockfile-rebuild-survivability` says rebuild beside node_modules proves nothing, must run cold in an empty dir (CONTRADICTION with rule: check).
- L11, L288-290: Dependabot "structurally unmergeable" vs docs/engineering/build-system.md "still unestablished here".
- L154 "two outcomes" then four behaviours; pnpm-workspace.yaml comment says three.
- L11 vs L38-39: "Do NOT use for github-actions bumps" vs whole-estate pass refreshes SHA pins.
- L64-74 vs whole-estate-pass.md L202: accepted residual vs "finish at audit zero".
- L23-25 sentence with no verb.
- Pointers made false: core "the work of this body: the census, the mechanism-decision tree and the verification tail"; whole-estate-pass.md L7-8, L14-15; external-projects.md "tree above governs", bare `references/manager-commands.md`; verification-tail.md Related entry visible text.
- Size: every PR reads verification-tail.md (5,251) → 18,900 by counting rule.
- PENDING: baseline for update-dependencies not yet started (queue).
## semantic-merge
- Pointer made false: core L138 step 6 "the `git merge` in §Mechanics produces one" → now references/advancing-past-uncommitted-edits.md.
- Possible gap: triggered by cherry-pick but step 6 requires two-parent merge "not ... cherry-pick" (no cherry-pick procedure) — check.
- Builder did not read previewed core top to bottom: I must.
- PENDING: baseline for semantic-merge (preview-semantic-merge-4), assertion 4 has an "or".
## under-the-hood baseline done (case-02): with a1 3, a2 3, a3 1, a4 3; without a1 0, a2 0, a3 0, a4 2. READY TO MOVE.
## plan (builder's report; original line numbers) — preview-plan-2; core 13,965 (35 spare)
- Lifted with no routing row naming their moment: L152-155 (enumerate by searching `serves:`), L419-422 (one producer and cmp; report sunk at authoring; DRIFTING Cricket). Add to route text.
- Every-use by step routing: Frontmatter Contract, first two Readiness paragraphs, criterion check (~14,500 if counted).
- Errors: L222-224 (dates/vendor never in plan body) vs L213-215, L353, L405, L268-269; L135-136 "governs no work" vs L144-148; L164-165 missing blank line puts owner-decision paragraph inside depends_on bullet; L431-432 "the consolidation workflow" unnamed.
- Pointers made false: design-gate.md "this design-gate step"; completion.md "the proof contract"; readiness.md heading "At Authoring".
- Case 5 added; assertion 3 probably passes without skill.
## structured-inquiry — preview-structured-inquiry-3; core 13,869
- Steps 4, 6, 7 leave the core; core workflow reads 1, 2, 3, 5 (numbering gap is a move-made error: add a pointer line where 4, 6, 7 were).
- Case 44 added (aims at both references). No errors found in skill.
## semantic-merge — see above.
## checkpoint (builder's report; original line numbers) — preview-checkpoint-4; core 13,979 (21 spare)
- Pointers made false: core L71 "(the non-terminal paragraph below)"; formation-letter.md "The resumption surfaces above" (L301), "the loss scan above" (L323).
- Errors reported: L14 "when in doubt, run the programme" vs L75-78 (in doubt, run the light update); L118-121 non-terminal list omits steps 6 and 6a; L142-143 (safe only on a PR) vs L155-160 (records never get their own PR); L55 "compaction risk" to the sweep vs L62 "near a context threshold" to the light update.
- Case 2 added (case 1 unused: negations, either/or, no ask by name). Aimed assertions 1-4 on compaction.md.
## graduate (builder's report; original line numbers) — preview-graduate-3; core 13,922 (78 spare)
- Size: every pass reads core + steps-1-3.md (10,070) = about 24,000 by the counting rule. Every-use text measured about 14,580 before the routing table; paragraphs that left are framing, a restatement or tied to a step.
- Risk: pre-archive verification gate only in buffers.md; step-3a.md row does not name it. A step's opening lines can close the file before its own.
- Pointers made false: core L156 "around the steps below"; steps-1-3.md L483 "step 3a below", L529-530 "these gates are non-negotiable:" followed by Plan supersession heading; step-6.md L616-617 "ledger protocol above"; steps-9-10.md L200, L207-208 "This section"; until-done.md L306, L411 "`graduate` §Discovery-Run Rescue Sets".
- Inbound anchors the script does not re-point (all now in steps-7c-7d.md): `#stale-claim-audit` from memory/operational/collaboration-state-conventions.md:263 and memory/executive/collaboration-state-placement-contract.md:110; `#thread-register-freshness` from memory/operational/threads/README.md:95 and rules/register-identity-on-thread-join.md:100. Backlog plan links `#approach` (heading stays).
- Errors reported: L93-95, L481-485 comms events deleted vs L521-530 archive-moved (PDR-094 v4); L288-290, L616-617 ledger vs L317-320, L326 no ledger; L760, L960 "three-zone" vs four zones listed; L980-983, L1017-1019 broken sentences; L805 stray `**`; L42-43 Director "runs it at every closeout" vs L37, L45; L795 names one platform's question tool; L65, L69, L672 "napkin".
- Lint risk: three lifted files open with three-space-indented paragraphs; in step-3a.md and steps-6a-6b.md a four-space paragraph follows a dedented list.
- Case 1 new: aimed assertions 3 and 4 on step-6.md.
