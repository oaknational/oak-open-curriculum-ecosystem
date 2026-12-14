---
id: write-list-residue-and-notebook-close
node_type: delivery
name: The write list's residue — criterion 1 and 2 of the finish
overview: >-
  Land the write-list lessons that have no home in this repository, land the two directive clauses
  held by the context floor, and delete the omnibus branch on a recomputable reading, so the finish
  node's first two criteria hold.
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: best-of-each-practice
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-10-02
---

# The write list's residue — criterion 1 and 2 of the finish

The governing node is `practice-parity-for-extraction` (the Director's, 2026-10-02, which
superseded `practice-work-finish`); the finish's criterion 1 (the
write list at zero open items, the notebooks processed and archived, the counters at zero) and
criterion 2 (no consolidation branch left in this repository). This node is OCE's residue of
that node's first todo, sized from the audit of 2026-10-02 18:3xZ recorded in the thread record's
twelfth entry (the write list as one numbered table). The owner's words that bound it: "NOTHING
should be worked on without clear completion criteria, sizing, and an unambiguous and provable
statement of how it provides ratified value"; "we must always understand the goal so that we are
able to finish"; "we don't archive napkins, we fully process them, and once all knowledge is safe
we move them to an archive".

## Goal

When this lands, every one of the 97 write-list items is in its home in this repository, closed
on a reading, on a memory surface, or sequenced into the extraction plan with the mechanism named;
the two directive clauses held by PDR-052's floor are on the default branch; and the omnibus branch
is deleted on the content script's zero. None of that is true now: lessons of the write list have
no home here, and two sit nowhere.

## User groups and value

- The owner: the finish line read, not a programme; the two criteria of the finish node proven
  by listings and a table rather than by a recount. Value line: the owner's words above.
- Seats: a lesson found this week is true where it is read.
- The extraction's planner: the inventory of end state 3 undisturbed; the two items this node
  sequences into the extraction plan (W33's ports, W44's port form) arrive with their mechanism
  named rather than as an open tail.

## Mechanism

- The residue is small and known: the audit read each unmapped item's bullet and its home, quoted
  the lines, and the seat verified every presence claim by grep before the table was written.
  Each sentence below is the text to write, so a fresh seat implements this node from the node
  alone.
- Slices land one at a time under one open pull request, each pull request body naming the W items
  it lands.
- The directive clauses land after a compaction, with the context reading under 30 % taken twice
  (PDR-052 §2), as one pull request.
- A branch is deleted on the content script's zero against the default tip, never on memory of
  the split; the script lands beside the reading so the zero is recomputable.

## Acceptance criteria (each with a proof)

1. The write list's table in the thread record's next entry reads OPEN 0; every remaining row is
   LANDED-OCE, CLOSED-ON-READING, MEMORY, SEQUENCED with its mechanism, or NOT-AN-ITEM. Proof,
   `repo-safe`: each LANDED-OCE row names a file and a line, and `grep` of the named words at the
   default tip finds them.
2. The continuity directive's archive clause and the privacy directive's capture clause are on
   the default branch. Proof, `repo-safe`: `grep` of each clause's opening words at the tip.
3. `git branch --list 'docs/consolidation-2*'` prints nothing in this repository's lanes, and the
   content-proof script is tracked beside the reading that deleted them. Proof, `repo-safe`: the
   listing; the script's path.

## Size and sequence

| Step | Files | Size | Position |
| --- | --- | --- | --- |
| OCE slice 2w, the Practice items | 5 | one pull request, about 25 lines | OCE's slot after Efreet lifts Scorch's y |
| OCE slice 2x, the product-docs items | 4 | one pull request, about 12 lines | after OCE 2w |
| the directive clauses | two directives | one pull request, under the floor, after a compaction | when the reading allows |
| the omnibus branch | one local branch, one script | ten minutes, the script in a records commit | after the directive clauses land |

Finished within one day of the resume.

## Todos

1. **OCE slice 2w** (`docs/consolidation-2w-write-list-residue`), from `origin/main`, five
   files, each sentence added where the file treats the subject, in British spelling:
   - `.agent/skills/change-custody/pr-lifecycle/SKILL-CANONICAL.md`, the Copilot policy paragraph
     (W84): "Requesting a Copilot review is an ordinary call any seat may make on a tip that needs
     one; it needs no owner request and is verified on the pull request's timeline, never on the
     call's response."
   - `.agent/rules/review-feedback-defaults-to-triage.md`, after the action steps (W12): "Where the
     cure is cheaper than the argument against it, cure; a disposition that costs more than the fix
     is the wrong instrument. A second raising of the same finding by an independent reviewer tips
     any disposition to a cure."
   - `.agent/rules/validators-must-recompute-not-just-record.md` (the Director's finding, the
     eleventh entry's count line, the content proof: three instances on 2026-10-02): "A count
     stands only where a reader at the default tip can recompute it: the script that produced a
     tracked count lands beside its output, and a record cites only what the tip can read, or
     quotes the content. A generator in a gitignored session directory makes its report's count a
     number, not a count."
   - `.agent/rules/invoke-code-experts.md`, after the consult paragraph (W37): "Each test change
     gets a `test-expert` verdict before it is committed, and the commit message or the
     pull-request body records the verdict."
   - `.agent/rules/verify-dont-trust.md`, its evidence-handling section (W32, verbatim): "A review
     request for a durable local capture carries metadata only: its path, byte size, hash, run
     times, tool version and the shape of the command. A reviewer who asks for the payload is
     routed to the Director. Originals behind test fixtures are never published: redacted
     projections are committed, and a pickup index names the originals for those who hold them to
     re-verify locally."
2. **OCE slice 2x** (`docs/consolidation-2x-docs-residue`), four product-docs files (W31, W43):
   `docs/architecture/architectural-decisions/053-clerk-as-identity-provider.md`, a dated note:
   "Live-state note, 2026-08 (the MCP-67 plan's check): the alpha MCP service is live behind the
   ADR-115 proxy, so promotion to the production host is an upstream Clerk realm change, not a
   greenfield deployment; one Clerk application holds the Development and Production instances on
   a single configuration, so swap-in-place against stand-up-in-parallel is a false dichotomy."
   ADR-168's §1 (the TypeScript baseline): "Every workspace `tsconfig` resolves its compiler flags
   from the base configuration; no workspace restates or relaxes a base flag (owner ruling,
   2026-09-16)." `docs/governance/safety-and-security.md`: "Four security control families are
   deferred, each with a promotion trigger, and are re-reviewed at each roadmap phase boundary;
   the list and the triggers live in `.agent/memory/operational/deferred-controls-register.md`."
   `docs/governance/sonar-disposition-policy.md`: "Sonar rule `javascript:S7764` (prefer
   `globalThis`) is rejected on the injectable-window test seam, where the seam names `window`
   explicitly so tests can inject it; the rejection carries this reason at each site."
3. **The directive clauses**, one pull request after a compaction with the reading under the floor
   twice: the continuity directive's archive clause (seven lines, with the reviewer's cure of
   2026-10-02 applied: the pre-move blob is the surface as committed at `HEAD` before the move,
   never "the move commit's parent") and the privacy directive's capture clause (the W32 sentence
   above, in its PII section).
4. **The omnibus branch**: `branch_content_proof.py` from the session state directory lands at
   `.agent/reports/agentic-engineering/` beside a one-paragraph reading; the branch is deleted by
   its seat when the script prints zero missing lines against the default tip or every remaining
   line is named in the reading as superseded or carried in fuller words.

## Out of scope

- W33 (the author-skills and deslop skills into OCE) and W44 (the form of the ADR-187 port): where
  a Practice-wide decision made in one repository lives is the extraction design's decision.
- OCE's remaining consolidation slices (s, 2fb, y) and the folds at the rollover: end state 1
  and 2 of the finish node, the implementer's and the Director's.
- The conversion of the smoke suites to no-IO tests: its own node, sized by end state 4.
- The cure of F-295 (OCE's link validator walking the gitignored session directory): a code lane.

## Plan-body first-principles check

- **Shape.** Every proof is a listing, a grep at a tip, or a commit; none measures activity. The
  count clause's shape is the Director's finding generalised from three instances in one day.
- **Landing path.** `.agent/plans/delivery/`, scanned by the plan-corpus validator; the slices
  are docs-class pull requests under the two-round budget; the directive edits are the one class
  gated by PDR-052's reading.
- **Vendor literal.** The Copilot request mechanism is quoted from OCE's skill, which carries its
  dated observations; the sentence ports the observation, not a prediction.
- **Optionality.** No deferred item: each residue item is a sentence with a home, or sequenced
  with its mechanism.
- **Proportionality.** Two slice pull requests, one records commit and one directive pull
  request.
- **Reversibility.** Every landing is a pull request or a records commit on a default or
  coordination branch; branch deletion follows the script's zero, with the script tracked.
