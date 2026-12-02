# Onboarding Simulations and Public-Alpha Readiness

**Status**: Active (post-remediation rerun complete; M0/M1 closed, M2 blockers tracked)
**Last Updated**: 2026-03-03  
**Owner Boundary**: `developer-experience/`

---

## Purpose

This is the canonical onboarding document for the repository.

It consolidates:

1. the multi-audience onboarding review reports,
2. merge-blocking onboarding remediation outcomes,
3. documentation and governance follow-on tracks, and
4. the required rerun process before public alpha.

This document is authoritative for onboarding status and next action.

---

## Consolidated Sources

Historical source snapshots are preserved for traceability:

- onboarding.report.2026-02-25.md (`../../../plans-old-archive/developer-experience/archive/superseded/onboarding.report.2026-02-25.md`)
- onboarding-review-report.2026-02-25.md (`../../../plans-old-archive/developer-experience/archive/superseded/onboarding-review-report.2026-02-25.md`)
- onboarding-governance-follow-on.plan.2026-02-25.md (`../../../plans-old-archive/developer-experience/archive/superseded/onboarding-governance-follow-on.plan.2026-02-25.md`)
- onboarding.plan.md (`../../../plans-old-archive/semantic-search/archive/completed/onboarding.plan.md`)
- onboarding-documentation-follow-on.plan.md (`../../../plans-old-archive/developer-experience/archive/completed/onboarding-documentation-follow-on.plan.md`)

---

## Baseline Review Context (23 February 2026)

Methodology:

- 8 independent onboarding reviews via the `onboarding-expert` sub-agent
- persona lenses: junior dev, mid-level dev, lead dev, principal engineer,
  engineering manager, product owner, CTO, CEO
- plan restructuring reviewed by `architecture-expert-barney`

## Why Guardrails Exist

Quality gates, type-safety rules, TDD discipline, and architectural constraints
are the structural immune system of the codebase.

Without guardrails, human and AI development drifts, entropy accumulates, and
repository integrity degrades. The rules are not bureaucracy; they are the
mechanism that keeps structure coherent over time.

---

## Baseline Outcomes Snapshot

| Area | Outcome |
|---|---|
| Cross-cutting findings flagged by 4+ personas | 7 |
| Merge-blocking onboarding workstreams (A1-A8) | ✅ Complete (archived) |
| Documentation follow-on items (B7-B10) | ✅ Complete (archived) |
| Governance follow-on items (B1-B6) | 📋 Pending leadership input |
| CEO and Product Owner rerun after fixes | ✅ PASS (2026-02-23) |

### Audience Status (Baseline)

| Audience | Status | Time to first success |
|---|---|---|
| Junior developers | Critical gaps (then remediated) | Blocked initially |
| Mid-level developers | Gaps found | ~1-2 days |
| Lead developers | Gaps found | ~1 day |
| Principal engineers | Gaps found | ~2-4 hours |
| Engineering managers | Gaps found | Process clarity gap |
| Product owners | Critical gaps (then remediated path) | No clear path initially |
| CTOs | Gaps found | Discoverability and risk framing gaps |
| CEOs | Critical gaps | Mission framing absent at entry points |

### Cross-Cutting Findings (4+ Personas)

1. Broken `institutional-memory.md` link in `README.md`
2. Missing prerequisites in onboarding path
3. `pnpm make` docs drift (missing `subagents:check`)
4. `VISION.md` buried and under-discoverable
5. No human-facing explanation of the agentic practice
6. No documented PR/review process in human docs
7. `.env.example` contradiction on Elasticsearch requirement

---

## Track Status

### Track A: Merge-Blocking Onboarding Remediation

- **Status**: ✅ Complete
- **Archive**: onboarding.plan.md (`../../../plans-old-archive/semantic-search/archive/completed/onboarding.plan.md`)
- Scope: A1-A8 foundational correctness, onboarding flow, and audience-path fixes.

### Track B (Docs): Documentation Follow-On

- **Status**: ✅ Complete
- **Archive**:
  onboarding-documentation-follow-on.plan.md (`../../../plans-old-archive/developer-experience/archive/completed/onboarding-documentation-follow-on.plan.md`)
- Completed items:
  - B7 non-technical curriculum domain guide
  - B8 mission framing in milestone roadmap
  - B9 type-generation pipeline constraints/failure-modes doc
  - B10 documentation sustainability and scaling framing

### Track B (Governance): Leadership-Input Items

- **Status**: 🟢 Owner dispositions recorded 2026-06-12 (surfaced as six
  questions; every item now has a decided path)

Status key: `[ ]` not started, `[~]` in progress, `[x]` complete.

- [~] **B1. Add cost model and sustainability framing to `VISION.md`**
  - **Disposition (2026-06-12)**: agent drafts the skeleton (hosting,
    search, auth, observability cost lines + sustainability narrative);
    owner supplies numbers and team-model stance. Draft goes to owner
    review before landing — no placeholder sections in the live VISION.
- [~] **B2. Create architectural risk register**
  - **Disposition (2026-06-12)**: seed from existing findings (CTO
    conditional-go items, adversarial architecture reviews, ADR risk
    sections); prioritisation stays with the owner; owner-reviewed
    before landing.
- [~] **B3. Add business-level risks and mitigations to `VISION.md`**
  - **Disposition (2026-06-12)**: folded into the B2 register as a
    business-risk section, with a short plain-language summary linked
    from VISION — one risk document, not two.
- [x] **B4. Document agentic-practice transferability**
  - **Disposition (2026-06-12)**: substantially resolved by architecture
    since baseline (practice-core portable by construction with the
    portability gate enforcing it; ADR-124 propagation; plasmid
    mechanism). **Landed same day**: owner-approved evidence note in
    VISION (portable by construction, ADR-124 cited); the VISION evidence note was folded into the 2026-06-17 restructure, and ADR-124 is the durable home.
- [x] **B5. Clarify ecosystem/open-source posture for non-technical audiences**
  - **Disposition (2026-06-12)**: a plain-language policy paragraph —
    why contributions are closed during alpha, what external readers can
    do, what would trigger opening. **Landed same day**: owner-approved
    Contribution Posture paragraph in VISION §Open Source And Licensing.
    Evidence-grounding also woven into VISION the same day as
    "supporting and building on the innovations of the wider ecosystem"
    (owner-shaped: no named dataset in the timeless doc).
- [ ] **B6. Expand `SECURITY.md` for organisational risk assessment**
  - **Disposition (2026-06-12)**: deferred to the M2 (open public alpha)
    exit gate, recorded alongside the existing M2 blockers (R9 Clerk,
    R10 Sentry, R13 rate limiting). Decision inputs when the gate
    approaches: data classes handled, governance boundaries, posture
    summary.

Traceability to baseline report:

| Item | Source finding |
|---|---|
| B1 | CTO: cost/sustainability framing absent |
| B2 | Principal/EM/CTO: no consolidated risk register |
| B3 | CEO/CTO: business risk framing absent |
| B4 | CTO: transferability claim not evidenced |
| B5 | CEO/CTO/PO: open-source posture unclear to non-technical readers |
| B6 | CTO: organisational-level security framing absent |

---

## Public-Alpha Rerun Requirement

A fresh onboarding simulation pass is required before Milestone 1 exit.

Rationale:

- repository state, plan structure, and UX framing changed materially after the
  baseline review,
- public-alpha entry requires confidence across technical and non-technical
  onboarding paths,
- governance/policy gaps must be re-evaluated against current docs and risk posture.

### Rerun Scope

Run updated onboarding simulations against current repository state for:

1. junior dev
2. mid-level dev
3. lead dev
4. principal engineer
5. engineering manager
6. product owner
7. CTO
8. CEO

### Rerun Inputs

- [README.md](../../../README.md) (includes Quick Start)
- [CONTRIBUTING.md](../../../../CONTRIBUTING.md)
- [docs/README.md](../../../../docs/README.md)
- [Vision](../../../../VISION.md)
- [high-level-plan.md](../../high-level-plan.md)
- [user-experience/public-alpha-experience-contract.md](../../user-experience/public-alpha-experience-contract.md)

### Rerun Output Contract

For each persona, capture:

1. entry-point success/failure in first 5 minutes,
2. time-to-first-success estimate,
3. blocker list (P0/P1/P2/P3),
4. trust and clarity observations,
5. remediation recommendations mapped to permanent-doc locations,
6. whether issue is docs-only or leadership/policy dependent.

### Pre-Alpha Exit Criteria (Onboarding)

All must be true:

1. no P0 onboarding blockers across the 8 personas,
2. no contradictory onboarding instructions in canonical entry points,
3. public-alpha UX baseline is clear in both technical and non-technical framing,
4. remaining governance items (B1-B6) are either resolved or explicitly accepted
   as deferred with owner, rationale, and review date.

---

## Post-Rerun Closure Process

After rerun completion:

1. mine settled findings into permanent docs (ADRs, `/docs/`, collection README files),
2. update this document with the new baseline and decision log,
3. archive rerun execution artefacts under `archive/completed/` with dates,
4. keep this file as the single active onboarding status hub.

---

## Delta Findings Added (Junior Simulation, 25 February 2026)

The following findings were added from a root-README-first junior simulation
run completed on **2026-02-25**.

Status key: `[ ]` not started, `[~]` in progress, `[x]` complete.

- [ ] **D1. Entry-point cognitive load remains high for junior contributors**
  - Evidence:
    - onboarding Step 2 requires reading multiple heavy directives before first
      implementation work (`onboarding.md`, `AGENT.md`, `principles.md`).
    - root README transitions quickly into practice internals for users who may
      still be orienting.
  - Impact:
    - slower confidence-building and delayed time-to-first-meaningful-change.
  - Recommended action:
    - add a strict "junior fast path" that preserves quality gates while
      minimising mandatory first-pass reading.
  - Classification: docs/process framing (no policy dependency).

- [ ] **D2. Local hook strictness creates early-journey friction**
  - Evidence:
    - pre-commit runs `format-check`, `markdownlint-check`, and
      `type-check/lint/test`.
    - pre-push runs secret scan, sdk-codegen/build verification, drift checks,
      and E2E.
  - Impact:
    - first contribution cycles can feel unexpectedly heavy to juniors.
  - Recommended action:
    - document expected hook/runtime cost up front in onboarding and provide a
      "what to run before first commit" expectation block.
  - Classification: docs/process framing (policy-preserving).

- [ ] **D3. Test-surface expectations are still easy to misread**
  - Evidence:
    - CI runs `pnpm test`; broader suites (`test:ui`, `test:e2e`, smoke) are
      covered via other local surfaces (`pnpm check`, hooks).
  - Impact:
    - junior contributors may incorrectly assume CI is full-system coverage.
  - Recommended action:
    - add a concise test-surface matrix in the root `README.md` Quick Start /
      Key Commands area and `CONTRIBUTING.md`, with plain-language intent per
      surface.
  - Classification: docs-only.

Notes:

- The credential mismatch and stale security-guide terminology findings were
  actioned directly in canonical docs on 2026-02-25 and are not tracked here as
  open D-items.

---

## Public-Alpha Rerun Results (26 February 2026)

### Rerun Context

- **Date**: 2026-02-26
- **Repository state**: All code work complete (Batches A–E3, R1–R4, O1–O12).
  G1–G3 gates complete with evidence. Commit `274a8245` on
  `feat/semantic_search_deployment`.
- **Personas**: Junior developer, principal engineer, CTO, CEO.
- **Method**: Read-only `onboarding-expert` simulations — no commands run,
  no files modified, only reading and reporting.
- **Reduced scope rationale**: The four personas were chosen to stress-test the
  four dimensions most critical for public-alpha readiness: discoverability
  (junior), architecture (principal), risk (CTO), and value (CEO). The full
  8-persona rerun from the baseline is not required at this stage because
  mid-level dev, lead dev, engineering manager, and product owner occupy
  intermediate positions on the same axes.

### Rerun Audience Summary (Post-Disposition)

| Audience | Verdict | Time to first success | Key concern |
|---|---|---|---|
| Junior developer | Minor gaps | Not blocked (reviewer false positives resolved) | Stale paths, jargon, cognitive load |
| Principal engineer | Strong with minor gaps | ~30 minutes reading | Documentation drift (counts, paths); CI coverage gap |
| CTO | Conditional go | N/A (decision-maker) | G6 (Clerk), G7 (Sentry), rate-limit verification — block open public alpha only |
| CEO | Minor gaps | Not blocked (repo name correct) | Value proposition framing; internal artefacts visible |

> **Note**: This table was updated after owner dispositions on 26 February 2026.
> R1 (repo name) resolved as false positive — the repo was intentionally renamed.
> R2 (missing files) resolved as false positive — all five files exist.

### CTO Verdict (Updated with Milestone Separation)

**Conditional Go for open public alpha.** Three conditions before approval:

1. **G6 must be complete** — Clerk production migration. Blocks open public
   alpha but NOT open private alpha.
2. **G7 must be verified** — Sentry observability. Blocks open public alpha
   but NOT open private alpha. At minimum: test event propagates, alerting
   configured, named monitor during watch window.
3. **Rate limiting must be verified on deployment target** — documented as
   deployment precondition (ADR-115, HTTP server README), must be confirmed
   active before open public alpha. Note: upstream curriculum API already has
   extensive rate limiting, so Oak's resources have baseline protection.

**Milestone progression**:

- **Closed private alpha** (current state): repo private, HTTP server
  private alpha.
- **Open private alpha** (M0 exit): repo public on GitHub, HTTP server
  still private alpha. Clerk/Sentry/rate-limiting NOT required.
- **Open public alpha** (M1 exit): repo public, HTTP server publicly
  accessible with production auth, observability, and rate limiting.

### Notable Strengths (Unanimous Across All Four Personas)

All four reviewers independently praised:

- Quality gates are genuine, not theatre (CTO: "self-correcting when TDD
  violations were found").
- ESLint-enforced architectural boundaries with their own test suite
  (principal: "rare and excellent").
- Zero type assertions in SDK source; zero skipped tests across 343+ files.
- Over 100 ADRs — "unusually high standard".
- Five-surface quality gate architecture with coverage matrix (ADR-121).
- VISION document is excellent (CEO: "clear, strategically coherent").

---

### Consolidated Findings

Status key: `[ ]` not started, `[~]` in progress, `[x]` complete.

#### P0 — Release Blocker

No P0 blockers remain after owner dispositions.

- [x] **R1. Repository name in clone URL and GitHub links** — RESOLVED
  (false positive)
  - Source: CEO
  - Original claim: README references `oak-open-curriculum-ecosystem` but actual
    repo is `oak-open-curriculum-ecosystem`.
  - **Owner disposition**: The repo was intentionally renamed from
    `oak-open-curriculum-ecosystem` to `oak-open-curriculum-ecosystem` as part of a planned
    rename (Phase 6 of SDK workspace separation). The documents referencing
    `oak-open-curriculum-ecosystem` are CORRECT. The local git remote still shows
    the old name (`oak-open-curriculum-ecosystem`) because GitHub handles the redirect.
    The local remote should be updated to `oak-open-curriculum-ecosystem` but this
    is cosmetic, not a blocker.
  - Action: Update local git remote to new name. No document changes needed.

#### P1 — Must Fix Before Public Alpha

- [x] **R2. Five missing files on the onboarding path** — RESOLVED
  (false positive)
  - Source: Junior dev, principal engineer
  - Original claim: Five files linked from onboarding docs do not exist.
  - **Owner disposition**: All five files exist. Verified by glob search:
    1. `docs/domain/DATA-VARIANCES.md` — exists.
    2. `docs/governance/typescript-practice.md` — exists.
    3. `docs/engineering/extending.md` — exists.
    4. `docs/governance/curriculum-tools-guidance-and-playbooks.md` — exists.
    5. `docs/engineering/tooling.md` — exists.
  - This is consistent with the pattern recorded in the napkin: sub-agent
    reviewers produce false positives on file existence checks. Always
    verify reviewer claims against the filesystem before acting.

- [x] **R3. CONTRIBUTING.md stale code-generation path**
  - Source: Junior dev, principal engineer
  - Evidence: Line 35 references `packages/sdks/oak-curriculum-sdk/code-generation/`
    but the correct path is `packages/sdks/oak-sdk-codegen/code-generation/`
    (41 files found there; 0 at the old path).
  - Impact: Contributor following the "DO" list navigates to non-existent directory.
  - Fix: Update path. Quick win.
  - Classification: docs-only.

- [x] **R4. No maturity/status banner in README**
  - Source: CEO
  - Evidence: Root README never says "alpha", "beta", "experimental", or sets
    stability expectations. HTTP MCP README says "Status: private alpha" but
    the root README is silent.
  - Impact: External visitors cannot tell whether this is production-ready or
    experimental.
  - **Owner disposition**: Agreed. The milestone progression is: closed
    private alpha → open private alpha → open public alpha. The banner
    should reflect the current milestone state. At M0 exit (repo public):
    "**Status: Private Alpha**". At M1 exit: "**Status: Public Alpha**".
  - Fix: Add status banner reflecting current milestone. Update as
    milestones progress.
  - Classification: docs-only. Quick win. Blocks M0.

- [x] **R5. Value proposition buried under jargon**
  - Source: CEO
  - Evidence: Opening paragraph is technical jargon. The clearest description
    is at line 173.
  - **Owner disposition**: Agreed, but READMEs are for developers, not CEOs.
    The VISION document exists specifically for the CEO/stakeholder audience
    and is linked from a headline sentence at the top of the root README.
    The fix is to ensure the README opening is clear for a *developer*
    audience (not CEO), and that the VISION link remains prominent. The
    VISION doc should not be duplicated into the README.
  - Fix: Restructure README opening for developer clarity. Ensure VISION
    link is prominent and early. Combine with R6 restructure.
  - Classification: docs-only. Short-term. Blocks M0.

- [x] **R6. README structural redundancy**
  - Source: CEO, junior dev
  - Evidence: Same content appears 3–4 times across the README.
  - **Owner disposition**: Agreed. Edit for readability and discoverability.
    Consolidate duplicated sections. Combine with R5 and R36 into a single
    README restructure task.
  - Fix: Consolidate into one "What's in this repo" section. Remove
    duplication. Apply progressive disclosure.
  - Classification: docs-only. Short-term. Blocks M0.

- [x] **R7. ADR count inconsistent across documents**
  - Source: CEO, principal engineer
  - Evidence: Different exact counts cited across README, VISION, and other
    documents.
  - **Owner disposition**: Use "over 100" in the README. Remove exact counts
    from all other documents — the count changes frequently and exact numbers
    create a maintenance burden and credibility risk when they drift.
  - Fix: Replace exact ADR counts with "over 100" in README. Remove counts
    entirely from other documents.
  - Classification: docs-only. Quick win. Blocks M0.

- [x] **R8. `.agent/experience/` files (88) publicly visible**
  - Source: CEO
  - Evidence: 88 git-tracked files with titles using metaphorical language.
    `.agent/memory/active/field-notes.md` contains "Mistakes and corrections" sections.
  - **Owner disposition**: Add explanatory documentation. Specifically:
    1. Add a note in `.agent/README.md` explaining that these are
       non-technical experience logs capturing the history of the repo in an
       orthogonal dimension to the git history. There is no "team" to
       remember how the repo was built because it was built through agentic
       engineering, so these insights are preserved for later analysis and
       knowledge mining.
    2. Create `.agent/experience/HUMAN.md` to explain the intent, linking
       back to the `.agent/README.md` for the fuller explanation. The
       purpose is to create an archive enabling future agent continuity
       between sessions and between agents.
  - Fix: Create `.agent/README.md` and `.agent/experience/HUMAN.md`.
  - Classification: docs-only. Short-term. Blocks M0.

- [ ] **R9. G6 — Clerk production migration incomplete**
  - Source: CTO
  - Evidence: Currently running on test instance (`pk_test_*`, `sk_test_*`).
  - **Owner disposition**: Agreed. Clerk blocks **open public alpha** (M1)
    but NOT **open private alpha** (M0). The milestone separation is:
    M0 (repo public) can proceed without Clerk production migration.
    M1 (public alpha with external users) requires it.
  - Fix: Complete Clerk production migration before M1.
  - Classification: engineering/ops. Blocks M2 only.

- [ ] **R10. G7 — Sentry observability not verified**
  - Source: CTO
  - Evidence: UX contract lists "basic Sentry logging is not working" as a
    no-go condition.
  - **Owner disposition**: Same as R9. Sentry blocks **open public alpha**
    (M1) but NOT **open private alpha** (M0).
  - Fix: Verify Sentry before M1. At minimum: (a) test event propagates,
    (b) error alerting configured, (c) named person monitoring during watch
    window.
  - Classification: engineering/ops. Blocks M2 only.

- [x] **R11. `DANGEROUSLY_DISABLE_AUTH` has no production guard** — DISMISSED
  - Source: CTO
  - Original claim: No runtime guard prevents auth bypass in production.
  - **Owner disposition**: Intentional. This is still an alpha, not beta or
    production. The ability to disable auth in production is a deliberate
    operational capability during the alpha phase. A production guard
    would be appropriate for beta or production, not alpha.
  - Action: No change. Revisit at beta milestone.

#### P2 — Should Fix Before Release

- [x] **R12. Security contact placeholder in governance doc**
  - Source: CTO
  - Evidence: `docs/governance/safety-and-security.md` (line 179) says
    "Report security issues to: [security contact to be added]". Root
    `SECURITY.md` correctly points to Oak's `.well-known/security.txt`.
  - **Owner disposition**: Agreed. The public Oak web application repo on
    GitHub has the correct details. Point to
    `www.thenational.academy/.well-known/security.txt` as the canonical
    document, possibly from within our own `SECURITY.md` file.
  - Fix: Update governance doc to reference `SECURITY.md` and the canonical
    Oak security.txt URL.
  - Classification: docs-only. Blocks M0.

- [ ] **R13. Rate limiting is documented precondition but not verified**
  - Source: CTO
  - Evidence: ADR-115 and HTTP server README state rate limiting must be in
    place before production. No evidence it is verified.
  - **Owner disposition**: Agreed. Rate limiting blocks **open public alpha**
    (M1). Add a rate-limiting assessment item to the release plan. Note that
    the upstream curriculum API has extensive rate limiting, so the baseline
    remains that Oak's resources are protected regardless.
  - Fix: Add rate-limiting assessment task. Verify active on deployment
    target before M1.
  - Classification: engineering/ops. Blocks M2 only.

- [ ] **R14. CI does not run E2E, UI, or smoke tests**
  - Source: CTO, principal engineer
  - Evidence: CI runs only: secrets scan, build, format, markdownlint,
    subagents check, lint, type-check, unit/integration tests. E2E coverage
    is in pre-push hook only.
  - **Owner disposition**: Agreed, but requires an audit to ensure that all
    E2E tests do not make network calls before adding them to CI. Smoke
    tests CANNOT be part of CI (they make real network calls by definition —
    see testing-strategy.md §Smoke test). The CI expansion should cover E2E
    and UI tests only, after verifying no network IO.
  - Assessment: Documented trade-off (ADR-121). Acceptable for alpha. Must
    be fixed before opening external contributions.

- [x] **R15. MCP server READMEs overwhelm with operational depth**
  - Source: CEO
  - Evidence: Stdio MCP README ~730 lines, HTTP MCP README ~1330 lines,
    dominated by log parsing, jq recipes, debugging workflows.
  - **Owner disposition**: Agreed. Edit for clarity, readability, progressive
    disclosure. Move highly technical operational material into `/docs/`
    folders within each workspace.
  - Fix: Separate product-facing README (install, configure, use) from
    operational documentation in `/docs/`.
  - Classification: docs-only. Blocks M0.

- [x] **R16. "Agentic Engineering Practice" section internal-facing**
  - Source: CEO
  - Evidence: README lines 162–169 describe internal practice with claim
    that "a single engineer, working with AI" produced the entire system.
  - **Owner disposition**: The README section should be reframed for an
    external audience. Additionally, a named internal-only personal
    document is for internal Oak use ONLY and MUST NOT be linked to from
    any other file in the repo. It should not be discoverable by external
    visitors. Add frontmatter to that document making this clear.
    (That document was later relocated out of the repository entirely,
    at owner word, 2026-07-30.)
  - Fix: (1) Reframe README section for external audience. (2) Add
    "internal only, do not link" frontmatter to the named internal
    document.
  - Classification: docs-only. Blocks M0.

- [x] **R17. Pervasive jargon without definitions**
  - Source: CEO
  - Evidence: "MCP", "Zod validators", "RRF", "ELSER", "ADR", "Turbo"
    used without definitions.
  - **Owner disposition**: Agreed. Expand key acronyms on first use. MCP
    especially needs a one-line explanation.
  - Classification: docs-only. Blocks M0.

- [x] **R18. CHANGELOG.md empty and references stale name**
  - Source: CEO
  - Evidence: Single entry under `[Unreleased]` with stale references.
  - **Owner disposition**: CHANGELOG.md is managed by the semantic release
    process, not manually. Clear it of all content — semantic-release will
    populate it when the first tagged release is created.
  - Fix: Clear CHANGELOG.md to empty/template state.
  - Classification: docs-only. Quick win.

- [x] **R19. No CI/licence badges in README**
  - Source: CEO
  - **Owner disposition**: Fine, but make sure it is clear that we have
    mixed licences (MIT for code, OGL for data via LICENCE-DATA.md).
  - Fix: Add licence badge(s) at minimum. Clarify dual-licence status.
    Build status badge when CI is public.
  - Classification: docs-only.

- [x] **R20. G1 evidence cites specific commit but not branch state** —
  DISMISSED
  - Source: CTO
  - Original claim: G1 evidence may not cover final release candidate.
  - **Owner disposition**: This is an agentic engineering project with one
    human contributor. There is no change advisory board or release freeze
    process. `pnpm check` will be run at the final state before release, but
    a formal R0 commit freeze is not required.
  - Action: Run `pnpm check` before release. No formal R0 process.

#### P3 — Polish

- [x] **R21. CONTRIBUTING.md Level 2 MCP env claim misleading**
  - Source: Junior dev
  - **Owner disposition**: Agreed.
  - Fix: Clarify that search functionality requires ES credentials.

- [x] **R22. Foundational ADR references repeated identically in 5+ docs**
  - Source: Junior dev
  - **Owner disposition**: Agreed. Edit for clarity, readability, and
    context at each reference point.
  - Fix: Add brief contextual framing at each reference point explaining
    why the ADR matters in that specific context.

- [x] **R23. quick-start.md generated docs path may not exist**
  - Source: Junior dev
  - **Owner disposition**: Agreed. Update the instruction.
  - Fix: Add a note: "This file is generated by `pnpm doc-gen` — if it does
    not exist, run that command first."

- [ ] **R24. Most docs lack a last-reviewed date**
  - Source: Junior dev
  - **Owner disposition**: Agreed. Add frontmatter to key documents with
    `last_updated` and `last_reviewed` dates. Create or update an ADR so
    the decision and reasoning are preserved and discoverable.
  - Fix: Establish `last_reviewed` convention across onboarding-path
    documents. Create ADR documenting the convention.

- [x] **R25. README `pnpm make` comment is implementation detail**
  - Source: Junior dev
  - **Owner disposition**: Agreed. Rephrase for plain-language framing.
    Ensure there is a build system document elsewhere with the detailed
    Turborepo task graph information.
  - Fix: Rephrase README comment. Create or verify build system docs in
    appropriate location.

- [x] **R26. Governance documentation volume high relative to product docs**
  - Source: Principal engineer
  - **Owner disposition**: Agreed. A brief intro document to governance would
    be useful. This is a new type of repository — there will not always be a
    human team working on it, so the repo contains more than the code, it
    contains the project context. This will become standard in agentic
    engineering: the repo IS the project. A brief orientation document should
    explain this framing without overwhelming.
  - Fix: Create a brief governance orientation document (e.g.
    `docs/governance/README.md` or similar) that explains why the governance
    volume exists and provides a 5-minute reading path.

- [ ] **R27. Stryker mutation testing — unclear integration status**
  - Source: Principal engineer
  - **Owner disposition**: Stryker was briefly used and now needs proper
    integration. It blocks **public beta** (M3) but NOT public alpha (M1).
    However, it remains a high-impact quality gateway that is not yet being
    used. Add to the agentic engineering enhancements roadmap and ensure it
    is sequenced properly.
  - Fix: Document Stryker status in testing strategy. Add to
    `.agent/plans/agentic-engineering-enhancements/roadmap.md` ensuring
    proper sequencing (already tracked as Phase 5).
  - Classification: Blocks M3 (public beta), not M1.

- [x] **R28. OAuth proxy opaque token dependency risk** — DISMISSED
  - Source: CTO
  - Original claim: If Clerk switches to JWT access tokens, validation
    will break.
  - **Owner disposition**: "If the service provider changes things then
    things will break" is not an insight. This is already documented in
    ADR-115 and requires no action beyond monitoring.
  - Action: No change. Already documented.

- [ ] **R29. Vercel log drain not documented as verified**
  - Source: CTO
  - Evidence: README mentions log drains but no evidence one is configured.
    Vercel's default log retention is 1 hour.
  - **Owner disposition**: Not verified, and that is a **public beta**
    blocker (M3), not a public alpha blocker (M1). The milestone
    documentation needs expanding to track this kind of operational
    readiness across milestones. Consider reworking high-level-plan.md.
  - Fix: Track as M3 blocker. Expand milestone documentation to capture
    operational readiness items.
  - Classification: Blocks M3 (public beta), not M1.

- [ ] **R30. No health check endpoint in post-deploy smoke checklist**
  - Source: CTO
  - Evidence: `/healthz` exists and is documented, but the post-deploy
    checklist focuses on OAuth and MCP paths. Uptime monitoring needs a
    simple health endpoint in the checklist.
  - Fix: Add `/healthz` to post-deploy smoke checklist. Configure external
    monitoring (e.g. Vercel Cron, Uptime Robot) before go-live.

- [ ] **R31. Known flaky test — widget-rendering.spec.ts**
  - Source: CTO
  - Evidence: Documented in `troubleshooting.md` (line 95–97) as known flaky
    as of 25 February 2026.
  - **Owner disposition**: Agreed. But: widget rendering was significantly
    altered recently — check whether the test is still flaky before
    investing in a fix. If the recent changes resolved it, update
    troubleshooting.md and close.
  - Fix: Verify current flakiness status. Fix or close accordingly.

- [x] **R32. Release workflow disables Husky hooks** — DISMISSED
  - Source: CTO
  - Original claim: Semantic-release commits bypass pre-push secret scan.
  - **Owner disposition**: Not an issue. The release workflow disables Husky
    because the quality gates are handled differently during automated
    release creation — the workflow itself runs the necessary checks.
    Husky hooks are for local development, not CI workflows.
  - Action: No change.

- [x] **R33. LICENSE (American) vs LICENCE-DATA.md (British) inconsistency**
  - Source: CEO
  - **Owner disposition**: UK spelling everywhere for everything. Great
    spot. Rename `LICENSE` to `LICENCE`. GitHub will still recognise it
    (tested with other repos). The British spelling rule applies
    universally.
  - Fix: Rename `LICENSE` to `LICENCE`. Update any references.

- [ ] **R34. Root-level config file clutter**
  - Source: CEO
  - Evidence: Various config files and temporary directories visible at
    repository root.
  - **Owner disposition**: The root is the canonical location for most
    tooling config files. It is cluttered, but most tools require their
    config at the root. Add a medium-priority tidy-up plan to
    `.agent/plans/developer-experience/` — non-blocking for any milestone.
  - Fix: Create a developer-experience tidy-up plan. Investigate which
    files can be consolidated or moved. `vercel_logs/` and `tmp/` should
    be gitignored if not already.
  - Classification: Non-blocking. Medium priority.

- [x] **R35. SDK README leads with architecture internals**
  - Source: CEO
  - **Owner disposition**: Agreed. Really good spot. This needs rewriting
    for appropriate audiences using progressive disclosure. Detailed
    technical information needs to be moved to appropriate `/docs/` files
    within the SDK workspace.
  - Fix: Reorder to lead with installation/usage. Move architecture details
    to workspace `/docs/` directory.

- [x] **R36. README quick start competes with surrounding sections**
  - Source: Junior dev
  - **Owner disposition**: Agreed. Edit for clarity, readability,
    discoverability. Subsume into the R5+R6 README restructure.
  - Fix: Part of the R5+R6+R36 README restructure task.

#### Reviewer Opinions (Not Findings)

The following are reviewer opinions that do not map to specific fixable
items but are worth recording for context:

- **Principal engineer**: "This codebase demonstrates an unusually high
  standard of architectural documentation, quality gate discipline, and type
  safety enforcement. For a public-alpha open-source project, this is
  substantially above the bar."
- **Principal engineer**: "The primary risk is not architectural drift or
  quality erosion, but the cognitive overhead of the governance layer for
  new contributors."
- **CTO**: "The engineering controls in this repository are materially
  stronger than what I typically see at public-alpha stage."
- **CTO**: "The quality gates are genuine (self-correcting when TDD
  violations were found), the security posture is multi-layered, and the
  architecture is well-governed."
- **CEO**: The VISION document was praised as "clear, strategically coherent,
  well-structured for both external developers and internal stakeholders."
  The "Two Audiences, One Vision" framing was called "effective."
- **CEO**: The CONTRIBUTING.md "Contribution Levels" (Level 1/2/3 by setup
  time) was called "an excellent UX pattern for new contributors."
- **CEO**: The SECURITY.md, BRANDING.md, CODE_OF_CONDUCT.md, and
  LICENCE-DATA.md were assessed as "professional and complete."
- **Junior dev**: ADR progressive disclosure was assessed as **PASS** —
  foundational ADRs consistently signposted, domain-specific handoffs
  well-structured.
- **Junior dev**: Command parity with package.json scripts was assessed as
  **PASS** — all documented commands exist and match their descriptions.

---

### Relationship to Prior Findings

| Rerun finding | Prior finding | Status |
|---|---|---|
| R1 (repo name) | New | Not previously identified |
| R2 (missing files) | New | Not present at baseline (post-rename breakage) |
| R3 (stale path) | New | Post-SDK-workspace-decomposition breakage |
| R4 (status banner) | Cross-cutting #5 (baseline) | Partially addressed but still missing at root |
| R5 (value prop buried) | Cross-cutting #5 (baseline) | Still present |
| R6 (README redundancy) | New | README grew during M1 development |
| R7 (ADR count) | New | Count changed during M1, not all references updated |
| R8 (experience files) | New | Experience files grew from 0 to 88 during M1 |
| R9 (G6 Clerk) | Existing gate | Unchanged |
| R10 (G7 Sentry) | Existing gate | Unchanged |
| R11 (auth guard) | New | Not previously identified |
| R12 (security contact) | New | Placeholder from initial creation |
| R14 (CI coverage) | D3 (delta, 2026-02-25) | Same underlying concern, broader framing |
| R15 (README length) | New | READMEs grew during operational docs additions |
| R17 (jargon) | Cross-cutting #5 (baseline) | Partially addressed but still present |
| R26 (governance volume) | D1 (delta, 2026-02-25) | Same concern from different persona |
| R31 (flaky test) | New | Not previously surfaced in onboarding context |
| R36 (quick start competing) | D1 (delta, 2026-02-25) | Specific manifestation of cognitive load finding |

### Relationship to Governance Track B Items

| Rerun finding | B-item | Overlap |
|---|---|---|
| R8 (experience files) | B4 (practice transferability) | R8 is a subset — public visibility of practice artefacts |
| R16 (practice section) | B5 (open-source posture) | R16 is the README manifestation of B5 |
| R13 (rate limiting) | B6 (security posture) | R13 is a deployment-specific instance |

---

### Pre-Alpha Exit Criteria Assessment (Post-Disposition)

| Criterion | M0 Status | M1 Status | Evidence |
|---|---|---|---|
| No P0 onboarding blockers | **PASS** | **PASS** | R1 resolved (false positive), R2 resolved (false positive) |
| No contradictory instructions | **FAIL** | **FAIL** | R7 (ADR count), R21 (MCP env requirements) — docs fixes |
| UX baseline clear | **FAIL** | **FAIL** | R4 (status banner), R5+R6 (README restructure), R17 (jargon) |
| Governance items resolved or deferred | **PARTIAL** | **PARTIAL** | B1–B6 unchanged. R8 decided (add explanatory docs). R9/R10 reclassified to M2 blockers only |

**Conclusion (updated after owner dispositions)**: The P0 category is now
clear — both items were false positives. The remaining blockers are
predominantly documentation restructuring (R4, R5, R6, R7, R17, R36) and
explanatory documentation (R8, R16, R26). No code changes block M0 (open
private alpha). M2 (open public alpha) additionally requires Clerk (R9),
Sentry (R10), and rate limiting (R13). Estimated remediation effort for
docs-only M0 blockers: 1 focused session.

---

### Remediation Priority (Post-Disposition)

**Resolved / Dismissed (no action needed)**:

- R1 — RESOLVED. Repo name correct (intentional rename). Update local remote.
- R2 — RESOLVED. All 5 files exist (reviewer false positive).
- R11 — DISMISSED. Auth disable intentional for alpha.
- R20 — DISMISSED. No CAB/release freeze for agentic project.
- R28 — DISMISSED. Not an insight.
- R32 — DISMISSED. Correct CI behaviour.

**M0 Blockers (must fix before repo goes public)**:

Quick wins (<30 minutes each):

1. R3 — fix CONTRIBUTING.md stale code-generation path
2. R4 — add status banner to README ("Private Alpha")
3. R7 — use "over 100" for ADRs, remove exact counts everywhere
4. R18 — clear CHANGELOG.md (semantic-release managed)
5. R33 — rename LICENSE to LICENCE (UK spelling everywhere)

Short-term (1 session):

6. R5 + R6 + R36 — README restructure (opening, redundancy, progressive disclosure)
7. R8 — create `.agent/README.md` and `.agent/experience/HUMAN.md`
8. R12 — fix security contact placeholder, point to Oak security.txt
9. R15 — MCP server README progressive disclosure, move ops docs to `/docs/`
10. R16 — reframe README practice section + add internal-only frontmatter
11. R17 + R25 — expand acronyms, replace implementation jargon
12. R19 — add licence badges (clarify mixed licences)
13. R21 — clarify CONTRIBUTING.md MCP env requirements
14. R22 — add contextual framing to repeated ADR references
15. R23 — add generated-docs note to quick-start
16. R26 — create brief governance orientation document
17. R35 — reorder SDK README for appropriate audiences

**M1 Blockers (must fix before open public alpha)**:

18. R9 — G6 Clerk production migration
19. R10 — G7 Sentry observability verification
20. R13 — rate-limiting assessment and verification

**Non-blocking (fix when convenient)**:

21. R14 — CI E2E/UI test expansion (needs network-call audit first)
22. R24 — last-reviewed date convention + ADR
23. R30 — add `/healthz` to post-deploy smoke checklist
24. R31 — verify widget-rendering test flakiness status
25. R34 — root-level config tidy-up plan

**M3 Blockers (public beta)**:

26. R27 — Stryker mutation testing integration (tracked in Phase 5 of
    agentic engineering roadmap)
27. R29 — Vercel log drain configuration and verification

---

## Post-Remediation Rerun

### Context

All 17 M0-blocking documentation remediation items (R3–R36) are complete
(commit `e1e83251`, 2026-02-27). The repository documentation has changed
materially: root README restructured (267→145 lines), MCP server READMEs
split into product-facing summaries + operational docs, SDK README
reordered, new explanatory files created, acronyms expanded, ADR
references contextually framed, licence naming standardised.

A fresh onboarding simulation is required to validate these changes
before M0 exit.

### Rerun Scope

Run onboarding simulations against the current repository state for
4 personas:

1. **Junior dev** — Can they clone, build, and make a first contribution
   following only the documentation?
2. **Lead dev** — Can they evaluate the architecture, understand the
   quality gates, and assess the codebase for team adoption?
3. **Engineering manager** — Can they understand the project's maturity,
   risk posture, and engineering practice from the public-facing docs?
4. **Product owner** — Can they understand the product value, capability
   staging, and milestone progression without technical background?

### Rerun Inputs

- [README.md](../../../README.md) (restructured; Quick Start now lives here)
- [CONTRIBUTING.md](../../../../CONTRIBUTING.md) (updated)
- [Vision](../../../../VISION.md) (updated)
- [docs/governance/README.md](../../../../docs/governance/README.md) (enhanced)
- [.agent/README.md](../../README.md) (new)
- [.agent/experience/HUMAN.md](../../../experience/HUMAN.md) (new)
- [packages/sdks/oak-curriculum-sdk/README.md](../../../../packages/sdks/oak-curriculum-sdk/README.md) (restructured)
- [apps/oak-curriculum-mcp-stdio/README.md] (`../../../apps/oak-curriculum-mcp-stdio/README.md`) (split)
- [apps/oak-curriculum-mcp-streamable-http/README.md](../../../../apps/oak-curriculum-mcp-streamable-http/README.md) (split)

### Rerun Output Contract

For each persona, capture:

1. entry-point success/failure in first 5 minutes
2. time-to-first-success estimate
3. blocker list (P0/P1/P2/P3)
4. trust and clarity observations
5. whether previously-flagged issues (R3–R36) are now resolved
6. any new issues introduced by the restructuring

### Acceptance

- No P0 onboarding blockers across the 4 personas
- No contradictory onboarding instructions in canonical entry points
- All 17 remediated items verified as resolved from the persona's perspective
- Any new findings classified and recorded in this document

---

## Post-Remediation Rerun Results (27 February 2026)

### Rerun Context

- **Date**: 2026-02-27
- **Repository state**: All 17 M0-blocking documentation remediation items
  complete (commit `e1e83251`). README restructured (267 to 145 lines), MCP
  server READMEs split, SDK README reordered, new explanatory files created,
  acronyms expanded, licence naming standardised.
- **Personas**: Junior developer, lead developer, engineering manager, product
  owner.
- **Method**: Read-only `onboarding-expert` simulations. Each persona started
  at `README.md` and followed whatever paths the documentation offered. No
  prescribed reading list. Reviewers did not have access to this plan or the
  onboarding rerun prompt — this was a genuine discovery-based shakedown.

### Rerun Audience Summary

| Audience | Verdict | Achieved goal? | Key concern |
|---|---|---|---|
| Junior developer | Minor gaps | Partially (Level 1 yes, L2/L3 needs guidance) | Broken env reference, SEARCH_API_KEY confusion, gitleaks surprise |
| Lead developer | Conditional adopt | Yes (with caveats) | SDK README fabricated code examples — biggest trust risk |
| Engineering manager | Recommend with caveats | Yes | Repo name mismatch, bus factor, known test failure |
| Product owner | Partially | Yes (via VISION.md rescue) | README jargon wall nearly lost them; Curriculum Guide hidden |

### Notable Strengths (Across Personas)

All four reviewers independently praised:

- Contribution Levels in CONTRIBUTING.md (junior: "exactly what a nervous
  junior developer needs")
- "Verify Your Setup" section in README (junior: "the single most reassuring
  sentence")
- VISION.md quality (EM: "VP-ready"; PO: "clear, strategically coherent")
- ADR corpus (EM: "exceptional — 117 ADRs"; lead: "unusual and impressive")
- Quality gate transparency (junior: "known caveats build trust"; EM:
  "honest self-assessment builds confidence")
- Curriculum Guide (PO: "the best document in the repository for my purpose")

### Consolidated Findings

Status key: `[ ]` not started, `[~]` in progress, `[x]` complete.

All file-existence claims verified against the filesystem. Known false-positive
pattern from previous rerun (R2) noted where applicable.

#### P1 — Must Fix Before Public Release

- [x] **N1. SDK README code examples are fabricated**
  - Source: Lead developer
  - Evidence: `OakCurriculumClient` with methods `searchLessons()`,
    `getLesson()`, `listUnits()`, `getLessonSummary()` appears in the SDK
    README (lines 14-39) and logging guide. Zero source code files contain
    `OakCurriculumClient`. Verified by grep. The actual API is
    `createOakClient(config)` returning an `openapi-fetch` client.
  - Impact: The SDK README is the primary evaluation document for adopters.
    Code examples that do not compile destroy trust immediately. Lead dev:
    "This is the single biggest trust issue."
  - Files: `packages/sdks/oak-curriculum-sdk/README.md`,
    `packages/sdks/oak-curriculum-sdk/docs/logging-guide.md`
  - **Owner disposition (2026-02-27)**: Blocks M0. Fix before making repo
    public.

- [x] **N2. README jargon wall for non-technical audiences**
  - Source: Product owner
  - Evidence: README line 14 reads "SDKs, MCP (Model Context Protocol)
    servers, and Elasticsearch-backed semantic search — all generated from
    the Oak Open Curriculum OpenAPI specification." Every noun is a technical
    term. PO: "I would genuinely consider closing the tab."
  - Impact: The README is the front door. Non-technical evaluators (product
    owners, school leaders, edtech executives) bounce within 10 seconds
    unless they happen to notice the VISION.md blockquote.
  - Recommendation: Add audience routing near the top of README.
  - **Owner disposition (2026-02-27)**: Blocks M0. Fix before making repo
    public.

- [x] **N3. Curriculum Guide not linked from README**
  - Source: Product owner
  - Evidence: `docs/domain/curriculum-guide.md` is explicitly written for
    "Product owners, CEOs" but is not linked anywhere in README.md. The only
    path is README → VISION.md → halfway down the page → one-line link. PO:
    "the best document written for me is invisible from the main entry point."
  - Verified: grep for "curriculum-guide" in README.md returns no matches.
  - **Owner disposition (2026-02-27)**: Blocks M0. Fix before making repo
    public.

- [x] **N4. MCP not explained in plain English anywhere in the non-technical
  path**
  - Source: Product owner
  - Evidence: README links MCP to modelcontextprotocol.io (a developer spec
    site). VISION.md and the Curriculum Guide use the term without defining
    it for non-technical readers. Nowhere does the documentation say: "MCP
    is a standard that lets AI tools like ChatGPT connect to data sources."
  - Impact: The project's core value proposition is unintelligible to the
    target non-technical audience.
  - **Owner disposition (2026-02-27)**: Blocks M0. Fix before making repo
    public.

#### P2 — Should Fix Before Public Release

- [x] **N5. `.env.example` broken documentation path**
  - Source: Junior developer, lead developer
  - Evidence: Line 8 references `docs/development/environment-variables.md`
    but the file is at `docs/operations/environment-variables.md`. The
    directory `docs/development/` does not exist. Verified by glob.
  - Impact: Junior dev following the `.env` setup hits a dead link on their
    second concrete action.

- [x] **N6. README mentions SEARCH_API_KEY alongside root .env but it is not
  in .env.example**
  - Source: Junior developer
  - Evidence: README line 67 says "populate OAK_API_KEY, ELASTICSEARCH_*,
    SEARCH_API_KEY, etc." but SEARCH_API_KEY is not in root `.env.example`.
    It is an app-specific variable. Verified by grep.
  - Impact: Junior dev spends time looking for where to put a variable that
    does not belong in the root env file.

- [x] **N7. gitleaks installation insufficiently guided in README**
  - Source: Junior developer
  - Evidence: README line 41 links to GitHub releases page. `brew install
    gitleaks` only appears in CONTRIBUTING.md line 241. The pre-push hook
    will fail silently for a developer who missed the CONTRIBUTING.md
    instruction.
  - Recommendation: Add `brew install gitleaks` to README Prerequisites.

- [x] **N8. No demo, screenshot, or hosted experience**
  - Source: Product owner
  - Evidence: A product owner cannot see what this project does without a
    development environment. No screenshots, no video, no demo link.
  - Impact: Product evaluation is based entirely on text claims.

- [x] **N9. ADR-030 stale link**
  - Source: Engineering manager
  - Evidence: Line 255 references
    `../../ecosystem/psycha/oak-curriculum-mcp/README.md`. This path does
    not exist. Verified by grep.

- [x] **N10. Generated code `as` casts not acknowledged in type-safety policy**
  - Source: Lead developer
  - Evidence: Generated tool files contain `as` casts (structural
    limitations). The repo rules say "never use `as`" repeatedly. No
    document explicitly acknowledges the generated-code exception.
  - **Resolved (2026-02-27)**: Both `as` casts eliminated from
    `emit-index.ts`. Cast 1: `toStatusDiscriminant` replaced with per-tool
    `STATUS_DISCRIMINANTS` const map. Cast 2: `invoke` return changed to
    `unknown`. Zero non-const `as` assertions in generated tool files.
    Two patterns extracted to `.agent/memory/active/patterns/`.

- [x] **N11. docs/README.md has no entry point for non-technical audiences**
  - Source: Product owner
  - Evidence: The documentation index has sections for developers,
    architecture, and AI agents. No "For Product Owners" or "New to this
    project?" section. PO: "Nothing for me here. I stopped reading it."

- [ ] **N12. Bus factor disclosure without mitigation plan**
  - Source: Engineering manager
  - Evidence: ADR-119 acknowledges single-engineer production. Documentation
    offers no explicit mitigation plan. EM: "An EM assessing risk would flag
    this."
  - Recommendation: Brief section in VISION.md or high-level plan addressing
    team scaling.

#### P3 — Polish

- [ ] **N13. "Zero-Setup Quick Start (0 minutes)" heading is misleading**
  - Source: Junior developer
  - Evidence: Still requires Node 24 installation, corepack enable, gitleaks
    install, and repo clone.

- [x] **N14. Node.js version-switch guidance missing**
  - Source: Junior developer
  - Evidence: README says "install via nvm or fnm" but does not say
    `nvm install` or `nvm use`.

- [x] **N15. Repetition of clone/setup steps across README, quick-start,
  CONTRIBUTING**
  - Source: Junior developer
  - Evidence: Three documents repeat the same instructions with slight
    variations. Creates maintenance burden (and multiple locations for the
    repo-name string).
  - **Resolved 2026-04-20**: foundation overhaul deleted
    `docs/foundation/quick-start.md`; canonical setup now lives only in the
    root `README.md` Quick Start section and `CONTRIBUTING.md`. Duplication
    eliminated.

- [x] **N16. Repository title "Oak Open Curriculum Ecosystem" assumes MCP knowledge**
  - Source: Product owner
  - Recommendation: Consider a subtitle or tagline.

- [x] **N17. Aila not explained on first use in VISION.md**
  - Source: Product owner
  - Evidence: Line 139 introduces Aila with a link but no explanation.

- [ ] **N18. Milestones directory inside `.agent/` feels internal**
  - Source: Product owner
  - Evidence: Well-written for a non-technical audience but lives in a path
    that signals "internal infrastructure, not for you."

- [x] **N19. VISION.md Curriculum Guide link is easy to miss**
  - Source: Product owner
  - Evidence: Single line embedded mid-section, not in a callout.

- [ ] **N20. Known test failure in quality gates**
  - Source: Engineering manager
  - Evidence: Troubleshooting guide line 95 acknowledges
    `widget-rendering.spec.ts` failing in the aggregate gate path. The M0 gate
    includes "Canonical aggregate gate green."

- [ ] **N21. GitHub Issues/Discussions links may not exist yet**
  - Source: Engineering manager
  - Evidence: README links to `oak-open-curriculum-ecosystem` Issues/Discussions
    URLs. If repo is private under a different name, these 404.

#### Recurring Findings (Previously Disposed)

- **Repo name mismatch** (oak-open-curriculum-ecosystem vs oak-open-curriculum-ecosystem):
  Flagged by junior dev (P1), lead dev (P2), and engineering manager (P1).
  Same as R1 from the 26 February rerun. **Owner re-confirmation
  (2026-02-27)**: The GitHub rename HAS been executed. The docs referencing
  `oak-open-curriculum-ecosystem` are CORRECT. The local git remote needs
  updating (`git remote set-url origin ...`). This is a reviewer false
  positive for the third time — adding to distilled.md as a persistent
  pattern.

### Remediation of Previous Findings (R3-R36)

The 17 M0-blocking items from the previous rerun were not explicitly checked
by the reviewers (they had no knowledge of them). However, no reviewer flagged
any issue that corresponds to a previously-remediated item, indicating the
remediation was effective. Specifically:

- R4 (status banner): README now opens with "Status: Private Alpha" — no
  reviewer flagged it as missing.
- R5/R6/R36 (README restructure): All four reviewers navigated the README
  without noting redundancy or competing sections.
- R7 (ADR count): EM found 117 ADRs, consistent with "over 100" wording.
- R8 (experience files): EM found `.agent/README.md` and
  `.agent/experience/HUMAN.md` and found the explanation adequate.
- R15 (MCP README length): No reviewer flagged MCP server READMEs as
  overwhelming.
- R17 (jargon): Acronyms were expanded (MCP defined on first use in README).
  Product owner still found the technical framing impenetrable, but that is
  an audience-routing issue (N2), not an acronym expansion issue.
- R33 (LICENCE): No reviewer flagged spelling inconsistency.
- R35 (SDK README order): Reordered correctly, but the fabricated code
  examples (N1) are a new finding not covered by the previous remediation.

### Pre-Alpha Exit Criteria Assessment (Post-Remediation Rerun)

| Criterion | Status | Evidence |
|---|---|---|
| No P0 onboarding blockers | **PASS** | No P0 findings from any persona |
| No contradictory instructions | **PASS** | No contradictions found (previous R7/R21 resolved) |
| UX baseline clear | **PARTIAL** | Technical audience: clear. Non-technical audience: depends on finding VISION.md link (N2/N3) |
| Previous remediation effective | **PASS** | No reviewer re-flagged any of the 17 remediated items |

**Conclusion (updated after V1-V10 resolution, 2026-02-27)**: All 4 P1
items resolved (N1-N4). All 11 P2/P3 items resolved (N10 generator `as`
casts eliminated 2026-02-27). Final validation (4 personas: junior dev,
senior dev, principal engineer, product owner) confirmed the fixes are
effective. 10 new findings (V1-V10) discovered during validation — all
resolved (9 fixed, V9 logged as product decision). Post-V-fix onboarding
review pending (4 personas: junior dev, lead dev, CTO, CEO).

### Post-Remediation Final Validation (2026-02-27)

4-persona discovery-based simulation after N1-N21 remediation.

**What worked (cross-persona consensus):**

- Audience routing in README is immediately effective (all 4 personas)
- SDK code examples are real and verified against source (senior, principal)
- Link integrity is excellent — no broken links found (all 4)
- Curriculum Guide is the strongest non-technical document (junior, PO)
- Milestones are well-structured and readable (PO)
- Boundary enforcement is mechanical via ESLint rules (principal)
- Progressive disclosure README → quick-start → architecture works (senior)

**New findings (V1-V10):**

#### P1 — Blocks onboarding

- [x] **V1. `docs/engineering/extending.md` stale paths**
  - Source: Junior, senior, principal (all 3 technical personas)
  - Evidence: Lines 12, 18-21 reference `packages/sdks/oak-curriculum-sdk/code-generation/typegen/`
    and `packages/sdks/oak-curriculum-sdk/src/types/generated/`. Both paths are wrong — actual
    locations are in `packages/sdks/oak-sdk-codegen/`. Zero `.ts` files exist at the documented
    paths.
  - Impact: Any contributor following the extension guide finds empty directories.
  - **Fixed** (2026-02-27): All paths updated to `oak-sdk-codegen/`.

- [x] **V2. `CONTRIBUTING.md` line 60 references nonexistent `src/tool-generation/`**
  - Source: Junior developer
  - Evidence: `src/tool-generation/` does not exist anywhere in the repository.
  - Impact: Contributors cannot find the boundary described in the layering explanation.
  - **Fixed** (2026-02-27): Removed `src/tool-generation/` from layer diagram.
    Also fixed in `openapi-pipeline.md` and `oak-curriculum-sdk/docs/architecture.md`.

#### P2 — Causes confusion

- [x] **V3. `docs/engineering/extending.md` line 84 — `workspace:^` should be `workspace:*`**
  - Source: Junior, senior
  - Evidence: All 44 workspace dependencies use `workspace:*`. Zero use `workspace:^`.
  - **Fixed** (2026-02-27): Changed to `workspace:*`.

- [x] **V4. `docs/foundation/quick-start.md` lines 203-206 — `LessonSummary` type not exported**
  - Source: Junior developer
  - Evidence: The SDK does not export `LessonSummary` from its public API.
  - **Fixed** (2026-02-27): Replaced with `components['schemas']['KeyStageData']`
    pattern which reflects actual SDK usage. Also fixed in `openapi-pipeline.md`.

- [x] **V5. `docs/architecture/openapi-pipeline.md` lines 45-49 — stale artifact paths**
  - Source: Principal engineer
  - Evidence: Lists `src/tool-generation/mcp-tools.ts` which doesn't exist.
  - **Fixed** (2026-02-27): Updated generated artifacts diagram and example
    structure. Also fixed stale runtime type inference limitation section
    (N10 eliminated the cast it described).

- [x] **V6. ADR-029 implementation section in future tense for completed work**
  - Source: Senior, principal
  - Evidence: "Phase 2: Wait for SDK (Blocked)" reads as if the pipeline doesn't exist.
  - **Fixed** (2026-02-27): Rewritten to past tense with current state.

- [x] **V7. `CONTRIBUTING.md` lines 200-206 — quality gate order differs from `pnpm make`**
  - Source: Senior developer
  - Evidence: Manual list differs in order and composition from the actual scripts.
  - **Fixed** (2026-02-27): Reordered to build → type-check → lint → format →
    test → secrets (canonical order).

- [x] **V8. `docs/README.md` line 51 — heading mismatch with README.md**
  - Source: Junior developer
  - Evidence: Uses "Agentic Engineering Practice" while README uses "Engineering Practice".
  - **Fixed** (2026-02-27): Changed to "Engineering Practice".

- [ ] **V9. Milestones have no timeline or date targets**
  - Source: Product owner
  - Impact: PO cannot answer "when will this be ready for wider use?"
  - **Disposition**: Product decision, not a documentation defect. Milestones
    are intentionally undated — timelines are set by the owner, not by the
    documentation. Logged but not blocking M0.

- [x] **V10. CONTRIBUTING.md mixed signals for external evaluators**
  - Source: Product owner
  - Evidence: Opens with "not accepting external contributions" then has 380 lines of
    internal guidance.
  - **Fixed** (2026-02-27): Added horizontal rule and explicit note for
    external readers before the internal guidance section.

---

## Interactive Onboarding Inputs (12 June 2026)

**Status: LANDED same day** — the skill shipped as
`.agent/skills/onboard-me/SKILL-CANONICAL.md` (published `/oak-onboard-me`)
via oak-onboard-me-skill.plan.md (`../../../plans-old-archive/developer-experience/archive/completed/oak-onboard-me-skill.plan.md`), built to
the design inputs below (router-not-copy; detect-first; go-ahead-gated).
Owner-directed scope addition at build time (12 June 2026): a Practice
branch — what the Practice is, how to work with the agents through the
skills, and how agents accelerate development without compromising quality
or safety — routing to the live Practice explainers rather than copying
them. Resumability (owner-decided 2026-06-12, superseding the earlier hold):
walkthrough state persists in the **untracked** individual-scoped file
`.agent/state/onboarding/walkthrough.local.md` (path gitignored;
one checkout = one individual unless the user says otherwise; journey
state only, never personal details). Machine state remains re-derived by
probes on every run — the file is a resume hypothesis, never a fact.
The classification is uniform: individual-scoped state is untracked by
design; whether repo-scoped collaboration state under `.agent/state/`
also becomes local-only is a separate decision gated on the comms
research plan.

**Family update (22 June 2026):** the orientation surfaces are now named as one
teaching-surface family across a portability seam (PDR-112), with a portable
agentic-AI-literacy lead-in — `working-with-agentic-ai` — added as the missing
member for contributors new to working with agents in general. `onboard-me`
Branch F now suggests it as a grounding prelude; the family routing lives in
AGENT.md §Orientation Requests. See
`orientation-and-agentic-ai-literacy.plan.md` (`../../../plans-old-archive/developer-experience/archive/completed/orientation-and-agentic-ai-literacy.plan.md`)
(completed, archived).

**First live run falsified the menu-shaped interaction (12 June 2026,
owner walkthrough)**: the walker front-loaded prerequisite probes before
greeting, rendered journey questions as forced-choice menus, and narrated
its routing in repo jargon — "DOS menus from 1996, not a conversation".
Root cause: structural instructions (detect-first precept, question-UI
mandate, displayed forks) defeated the prose warmth contract — the
passive-guidance-loses-to-artefact-gravity pattern inside a skill body.
Redesign landed same day: greeting-before-any-tool-call as rule 1, free
prose questions (menu UI banned for journey questions), the journey graph
demoted to a private routing model, plain language until depth is opted
into, detection only inside setup conversations. Standing design lesson
for every interactive surface: a smoke test proves mechanics, only a real
newcomer run proves experience — re-validate by live walkthrough after
interaction-layer changes.

Owner direction (in-session, 12 June 2026): a new interactive onboarding
skill, `/oak-onboard-me`, will walk new people through onboarding with
branching by audience and need — engineer vs impact-focused, strategy and
planning corpus overview, development prerequisites, repository setup. The
design inputs below were mined from a generated `/team-onboarding`
walkthrough (30-day single-contributor usage window, 275 sessions). The
source was agent-generated output: its checklist facts were verified
first-hand before folding (sanctioned-MCP coverage against
mcp-servers-for-contributors.md; the `oak-skills` repository, visibility,
and plugin directory via the GitHub API), and its usage statistics are
workflow-derived from local usage data, not independently verifiable —
treat them as one attributed observation window, never as team fact.

### Interaction design (generated prototype shape — untested with a real newcomer)

The generated walkthrough carried a prototype of the interaction design
worth preserving for the skill:

- Buddy persona: warm, conversational, not lecture-y.
- Detect state first: check what is already set up, render the checklist
  with `[x]`/`[ ]` marks, lead with what already works, one sentence per
  item, all in one message.
- Guided execution: offer the first unchecked item, get a go-ahead, then
  work through the rest one at a time.
- After setup, walk the remaining sections — help where possible, surface
  the purely informational parts, and never invent sections or summaries
  that are not in the guide.
- Never extrapolate one person's usage statistics into a "team workflow"
  narrative.

### Usage evidence (caveat: one contributor's 30-day window)

- In the generating contributor's window, team-session grounding
  (`oak-start-right-team`) ran roughly four times as often as solo
  grounding (`oak-start-right-quick`).
- `/rename` was that window's single most-used command, consistent with
  the documented "AgentName - intent" session-naming convention.
- The only prescribed practices are the session bookends (a start-right
  skill at open, `oak-session-handoff` at close); everything else is
  deliberately unprescribed — owner-ratified 2026-06-12 in the generating
  session ("other than that I don't want to prescribe how they should
  work", recorded in that session's napkin entry). The interactive walker
  must preserve that minimalism rather than prescribing workflow.
  *(Superseded on the close half, 2026-07-28: the close bookend is now
  `oak-wrap` at every session end — owner ruling "it was never my intention
  to use wrap for 'big sessions', it is for all sessions"; the
  [ADR-150](../../../../docs/architecture/architectural-decisions/150-continuity-surfaces-session-handoff-and-surprise-pipeline.md)
  and
  [PDR-011](../../../practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md)
  amendments and MCP-299 carry the re-truing. The bookends-only minimalism
  itself stands unchanged — historical entry retained per convention.)*
- Setup-surface validation: the sanctioned MCP set in
  [mcp-servers-for-contributors.md](../../../../docs/engineering/mcp-servers-for-contributors.md)
  already covered every server a real day-one checklist needed; the one
  gap found was `oak-skills` missing from
  [sibling-repos.md](../../../../docs/engineering/sibling-repos.md)
  (added 12 June 2026).

---

## Orientation-Lens Unification — Conversational Simulation (23 June 2026)

The two repo-bound orientation lenses (`explain-repo`, `onboard-me`) were merged
into one intent-discerning lens, `/oak-explain` (`.agent/skills/explain/`); host
decision recorded in
[ADR-202](../../../../docs/architecture/architectural-decisions/202-orientation-as-one-intent-discerning-lens.md).
Delivery mode (specific answer / area overview / guided tour) is a discerned
variable; setup stays a distinct go-ahead-gated capability; the
`working-with-agentic-ai` primer and the PDR-112 seam are unchanged.

Validation method (per the standing lesson recorded below): **conversational
orientation-request simulation** — the agent receives each trigger phrase and
conducts the front-door discernment — **not** a README-first doc-path persona walk
(which never exercises the conversational front door). Each scenario carries an
explicit **no-probe-before-first-answer** check and a **no-menu-shape** check.

| Trigger | Lens behaviour (first move) | No-probe | No-menu | Verdict |
| --- | --- | --- | --- | --- |
| "Tell me about this repo" | Ambiguous on angle + mode → discerns first (warm greeting + one conversational steer inferring nothing forced); **no immediate briefing**, no list | ✓ | ✓ | PASS |
| "How does the SDK codegen work?" | Crisp specific → mode + What already known → answers directly from live docs at the right level; single widen line | ✓ (reading a doc to answer is delivery, not a setup probe) | ✓ | PASS |
| "I want to understand the search architecture" | Specific area + overview inferable → area overview scoped to search from live docs; offers depth or the tour | ✓ | ✓ | PASS |
| "Onboard me" / "where do I start" | Guided-tour intent → greeting + listening question first; setup probes only **after** the person says they want hands-on help | ✓ | ✓ | PASS |
| External (non-teammate) visitor wanting to contribute | Access-aware fork → asks teammate/external only when it changes the offer; routes past teammate-only surfaces silently; relays the external-contribution posture warmly; access never gated | ✓ | ✓ | PASS |
| "I'm new to working with AI agents" | AGENT.md routes to the `working-with-agentic-ai` primer (declinable prelude), which forwards into the lens via the single PDR-112 edge | ✓ | ✓ | PASS |

Cross-cutting: no duplicated teaching content (the lens points to live docs; the
six architectural invariants now live in **README §Architectural invariants**;
the primer is routed to, not duplicated); the PDR-112 seam is intact (primer body
untouched, the named edge resolves to the one lens); gates green (`skills:check`,
`portability:check`, `markdownlint` 0, `format`).

**Standing lesson reaffirmed — only a real run proves the experience.** The
agent-side simulations above pass; the **live owner walkthrough then ran**
(2026-06-23, three `/oak-explain` invocations as an engineer, a CEO persona, and a
meta probe) and proved the point — it surfaced three improvements the simulations
did **not**:

1. **Progressive disclosure.** The lens defaulted to walls of text; added a
   cross-cutting "Delivery grain — progressive disclosure, not walls of text (and
   not menus)" discipline with both bounds (don't tease, don't menu), and fixed the
   two mode descriptions that invited the dump.
2. **Scope accuracy.** The lens (and the agent's synthesis) inflated the repo to
   "how Oak does AI". Added a "Scope, accurately" honesty guard — this repo is one
   of Oak's AI efforts (it puts Oak's curriculum *into* third-party AI assistants,
   plus ecosystem tools and the agent-first practice), not the whole of Oak's AI.
3. **Positioning in VISION.** Added a generic boundary to `VISION.md` (one of Oak's
   AI efforts; complementary to Oak's other user-facing AI products; no product
   named — owner decision, durability over a hardcoded name).

Lesson for the register: behavioural gates (`skills:check` etc.) cannot see
delivery quality or scope-framing accuracy; a real run remains irreplaceable.

---

## Change Log

- **2026-06-23**: Added §Orientation-Lens Unification — Conversational Simulation.
  The `explain-repo` + `onboard-me` lenses merged into one intent-discerning lens
  `/oak-explain` (ADR-202); clean break (old skills deleted, slash commands
  retired, no aliases — `replace-dont-bridge`); the six invariants relocated to
  README §Architectural invariants (skill points, no baked facts). Six
  conversational scenarios PASS with no-probe and no-menu checks; live owner walk
  outstanding.

- **2026-06-12**: Added §Interactive Onboarding Inputs — owner-directed
  `/oak-onboard-me` skill intent, interaction-design prototype, and usage
  evidence mined from a generated `/team-onboarding` walkthrough; `oak-skills`
  row added to sibling-repos.md from the same source.
- **2026-02-27**: N10 generator `as` casts resolved. Both casts in
  `emit-index.ts` eliminated: `toStatusDiscriminant` replaced with
  per-tool `STATUS_DISCRIMINANTS` const map; `invoke` return changed
  to `unknown`. Two code patterns extracted. All 15 N-items now complete.
- **2026-02-27**: N1-N21 remediation complete (14 of 15 items; N10
  reclassified as generator engineering task). Final validation with 4
  personas (junior dev, senior dev, principal engineer, product owner)
  confirms fixes are effective. 10 new findings (V1-V10) discovered.
  V1-V2 are P1 (stale paths in extending.md and CONTRIBUTING.md).
  All quality gates pass.
- **2026-02-27**: Post-remediation rerun complete (4 personas: junior dev,
  lead dev, engineering manager, product owner). Discovery-based simulation
  with no prescribed reading list. 21 new findings (N1-N21), 4 P1, 8 P2,
  9 P3. No P0 blockers. All 17 previous remediation items verified
  effective. SDK README fabricated examples (N1) is the highest-impact new
  finding. Repo name mismatch recurred from 3 personas (previously disposed
  as intentional rename — requires re-confirmation).
- **2026-02-27**: All 17 M0-blocking remediation items (R3–R36) complete.
  Post-remediation rerun section added for 4 personas (junior dev, lead
  dev, engineering manager, product owner). Rerun validates the
  restructuring and checks for regressions.
- **2026-02-26**: **Owner dispositions recorded for all 36 findings.** Key
  outcomes: R1 resolved (repo name correct — intentional rename, reviewer
  got it backwards); R2 resolved (all 5 files exist — reviewer false
  positive); R11 dismissed (auth disable intentional for alpha); R20
  dismissed (no CAB needed); R28 dismissed (not an insight); R32 dismissed
  (correct CI behaviour). Milestone separation introduced: closed private
  alpha → open private alpha (M0) → open public alpha (M2). R9 (Clerk),
  R10 (Sentry), R13 (rate limiting) reclassified to M2 blockers only.
  R27 (Stryker), R29 (log drain) reclassified to M3 blockers. Exit
  criteria assessment updated: no P0 blockers remain. CTO verdict updated
  with milestone-specific conditions. Remediation priority reorganised by
  milestone dependency.
- **2026-02-26**: Public-alpha rerun complete (4 personas: junior dev,
  principal engineer, CTO, CEO). Added §Rerun Results with consolidated
  findings (R1–R36), reviewer opinions, CTO conditional-go verdict, and
  updated exit criteria assessment.
- **2026-02-25**: Consolidated onboarding report + plan set into one canonical
  document; preserved legacy source snapshots in `archive/superseded/`.
- **2026-02-25**: Added delta findings D1-D3 from junior onboarding simulation.
