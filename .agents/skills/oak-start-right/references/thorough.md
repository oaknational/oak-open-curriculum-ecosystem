# Start right: a thorough start

Part of [the `start-right` skill](../SKILL.md). Read this for high-risk, cross-workspace, architectural or planning-heavy work, after the reading order and before any team routing.

Ground yourself rigorously before beginning significant work.

## Goal

Enforce this file's directives in the current session before substantial work. Its sections from §Environment Classification on are the source of truth for the full thorough sequence; this section and §Workflow are only the invocation contract.

## Workflow

1. Read this file end to end.
2. Follow the workflow's referenced reading order, which includes the core read end to end, its "Apply and Report" section and the solo test of `choosing-the-mode.md` included. Thorough grounding extends the core's grounding; it does not replace live repo-continuity, thread,
   active-claim, shared-comms, active-plan, and git-state checks with a
   smaller directive-only subset.
3. Resolve referenced directories through their indexes instead of copying
   their inventories into this skill. In particular, use `RULES_INDEX.md` for
   the always-applied rule tier and the relevant thread record for thread
   state.
4. Convert the workflow content into active commitments for this session:
   - let the hooks run the quality gates, and read and cure a refusal through the `gates` skill;
   - include explicit re-grounding points in any long-running execution plan;
   - enforce reviewer invocation discipline per `invoke-code-experts`;
   - check live claims, comms, and git state before edits or commit-window
     activity.
5. Post a concise grounding summary to the user that confirms the thorough
   workflow is active.
6. Continue the user task while enforcing these commitments.

## Environment Classification

Before any command in this workflow, use the tri-state classification in
`.agent/skills/references/cloud-environment-routing.md`. When it selects ChatGPT Work,
that non-execution profile governs every command-bearing step below: retain all
reading and static inspection, but skip package, build, test, hook, identity and
repo-owned collaboration-CLI execution. Platform-native coordination remains
available. Detector error is a stop, not a fall-through.

## Foundation Documents

Read and internalise these documents:

1. @.agent/directives/AGENT.md — Entry point and documentation index
2. @RULES_INDEX.md — canonical list of always-applied `.agent/rules/*.md`
   files
3. @.agent/directives/principles.md — authoritative engineering principles
4. @.agent/directives/tdd-as-design.md — foundational TDD definition: a test
   describes a system state, product code is the path that guides the system
   into it
5. @.agent/directives/testing-strategy.md — test-type taxonomy and shape rules
6. @.agent/directives/orientation.md — layering contract and authority order
7. @.agent/memory/operational/threads/README.md — thread convention + identity discipline (PDR-027)
8. Open any ADR whose slug matches your current work area from the
   the host's ADR index (the decision-record directory under `docs/architecture/`).

**Plans must include regularly re-reading and re-committing to these foundation documents.**
A compaction keeps none of them: a thorough start invoked after one reads them again, and a
summary of a directive is never read in its place.

For Codex or any other platform that does not auto-load canonical
rules, read every canonical `.agent/rules/*.md` file listed in
`RULES_INDEX.md` before substantive work. Treat `RULES_INDEX.md` as the live
inventory rather than copying the rule list here.

Thorough grounding extends the core's grounding. Also apply the core's §Live state (operational memory) and §Live branch state, and `human-and-host.md` §Collaborating human (resolve, don't assume) so repo-continuity, the touched thread record,
active claims, shared comms, decision/escalation state, active plans,
git status/log, and the resolved human collaborator are part of the same
grounding pass.

## Active-Claims Registry

Before any edit, read `.agent/state/collaboration/active-claims.json` and
apply the [`register-active-areas-at-session-open`](../../../../.agent/rules/register-active-areas-at-session-open.md)
rule. Also scan `.agent/state/collaboration/shared-comms-log.md`, any open
`.agent/state/collaboration/conversations/*.json` files, and any active
`.agent/state/collaboration/escalations/*.json` files for the thread
or areas you will touch. Bootstrap fast-path: if no entries other than
your own exist and the comms log shows no live peer, the session is solo:
record your claim and proceed without broadcasts (`use-agent-comms-log`
§Scale ceremony to the audience).
On overlap, consult the generated log and decision
threads before deciding how to coordinate (proceed with caution, ping,
append/open a decision thread, request a sidebar, record a joint
decision, open or close an escalation, or ask the owner). Then register
your own claim covering the areas you intend to touch, using the
collaboration-state helper when available.

Alongside the claims read, surface any fresh advisory commit-queue intents
(`pnpm agent-tools:commit-queue -- list`) as commit-ordering signals:
`intent_id`, `agent_id`, files, subject, phase, and expiry. Queue entries
are discovery and ordering signals, not mechanical refusals.

When writing the thread identity row, prefer an existing owner-assigned
`agent_name` if it matches this identity. Derive the full PDR-027 identity
block before both thread registration and shared-state writes, with the
platform and model the harness reports:

```bash
pnpm agent-tools:collaboration-state -- identity preflight --platform <platform> --model <model-id>
```

For non-Codex platforms or name-only display, use
`pnpm agent-tools:agent-identity --platform <label> --format display` when a
`PRACTICE_AGENT_SESSION_ID_*` variable, the Claude Code shell's
`CLAUDE_CODE_SESSION_ID`, or `CODEX_THREAD_ID` is available; pass
`--seed "<stable-session-seed>"` explicitly when no platform seed is exposed.
Do not use personal-email fallback.

Codex sessions with `CODEX_THREAD_ID` available must use the derived
`agent_name` and `session_id_prefix`, not `Codex` / `unknown`. Codex
`SessionStart` hooks may inject the same block as developer context, but the
preflight command remains the correctness check.

Before staging or committing, use the always-active commit skill. It
checks for fresh commit-queue intents and `git:index/head` commit-window
claims, enqueues your intended bundle before staging, verifies the staged
bundle exactly before `git commit`, and clears the queue entry after success.

## Knowledge-Loop Surfaces

Before engaging with the work, scan the active-memory capture surfaces:

- `.agent/memory/active/distilled.md` — refined cross-session lessons
- `.agent/memory/active/field-notes.md` — current session observations
- `.agent/memory/active/patterns/` — reusable patterns (the index README lists them)
- Your own platform's per-user memory and session logs. Scan the
  surface for the platform you are running on:
  - Claude Code: `~/.claude/projects/<project>/memory/`
  - Codex: `~/.codex/memories/`, `~/.codex/history.jsonl`

  Read only the surface that matches your current platform at
  session open. Cross-platform ingestion (reading another
  platform's surface for insight) is a consolidation-time
  activity, not a session-open one — see `graduate`
  step 3.

## Guiding Questions

Before diving in, pause and ask:

1. **Are we solving the right problem, at the right layer?**
2. **What value are we delivering, through what impact, for which users?**
3. **Could it be simpler without compromising quality?**
4. **What assumptions am I making? Are they valid?**

Step back and consider if work is delivering value through impact at the system level, not just fixing the problem right in front of you.

Thorough grounding is for high-risk, architectural, cross-workspace, or planning-heavy work — precisely where structured reasoning earns its place. Read the [grammar of thinking](../../../../.agent/reference/grammar-of-thinking.md) as the yardstick for this work, and use [`reason`](../../../../.agent/skills/cognition/reason/SKILL-CANONICAL.md) to structure the analysis or plan before committing to an approach.

## Work Shape and Simple Plan

Before the first non-planning edit, leave an observable work-shape
artefact:

- trivial work uses the landing target or explicit no-landing reason;
- bounded non-trivial work records a simple plan in chat or the touched
  thread record, naming goal, scope, validation, and lifecycle touch
  points;
- multi-session, architectural, Practice, cross-workspace, or high-risk
  work uses a plan node in the plan estate (`.agent/plans/`, authored with the `plan`
  skill).

Do not force a repo plan file for every small edit. The requirement is
that the work shape and validation path are visible before mutation.

## Practice Box

Check `.agent/practice-core/incoming/` for practice-core files. If present, alert the user — incoming material may carry learnings from another repo. Full integration happens during the `graduate` skill.

## Commit

**Commit** to excellence in systems architecture, software engineering, and developer experience. Choose architectural correctness over short-term expediency. This requires critical and _long-term_ thinking.

## Generated Files

When analysing generated files, always analyse the generator code that produced them — the generator is the source of truth. Here that means the Open Curriculum OpenAPI schema and `pnpm sdk-codegen`, which derives every type and schema from it (the Cardinal Rule in `principles.md`).

## After Each Piece of Work

1. **Let the hooks run the full quality gate suite** at commit and push; never run it by
   hand beside them
2. **Wait for all gates to complete** before analysing issues
3. **Analysis must include**: Are there fundamental architectural issues or opportunities for improvement?

## Documentation Requirements

All plans must include instructions to create:

- **TSDoc**: General on all logic and state, extensive examples on public interfaces
- **Markdown**: READMEs for each workspace
- **ADRs**: For significant architectural decisions

## Sub-agent Reviews

Invoke sub-agent reviewers per the `invoke-code-experts` rule after making changes. The rule contains the full invocation matrix, timing tiers, quick-triage checklist, worked examples, and copy/paste-ready platform-specific invocation examples.

## Process

**Do not assume you know the initial step.** Where it is unclear, settle it with the user
first (the core's Apply and Report, step 3).

## Quality Gates

The hooks run the gates: the commit hook the light gate, the push hook the
full aggregate `pnpm check` and then the host's product legs, CI the same
legs (owner, 2026-10-04: light commit, full push, in both estates). Never run
them by hand beside the hooks (owner, 2026-09-14, verbatim: "the commit
triggers the gates, there is no point and a fair amount of cost running the
gates separately as well, never, ever do that"). The sequence is the
[gates skill](../../../../.agent/skills/change-custody/gates/SKILL-CANONICAL.md): `pnpm check`
unrolled one leg per line, then the host's gates outside it; read a failure
there. Caching details are in @docs/engineering/build-system.md.

Practice health, informational and never a gate:

```bash
pnpm practice:fitness:informational  # four-zone report (always exit 0)
# Consolidation-closure signal (used by the graduate skill):
#   pnpm practice:fitness:strict-hard
# Vocabulary consistency:
#   pnpm practice:vocabulary
```

## Failure Handling

If a referenced file is missing or unreadable, report the exact path, apply all
available directives, and ask the user whether to proceed or provide the
missing file.
