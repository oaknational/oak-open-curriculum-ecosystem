---
id: skills-estate-organisation
node_type: delivery
name: "Skills-estate organisation — one concept scheme across skills, rules, and subagents"
overview: "The owner-ratified structure for the skills estate: one concern tier over flat, namespace-unique skills (families flatten to `<family>-*` ids), with the concept graph carrying every further dimension of type; annotations, derived projections, and ratified validators instantiate PDR-134/ADR-221, never a parallel taxonomy."
status: ratified
ratified_by: "Jim Cresswell"
ratified_date: 2026-08-08
ratified_where: >-
  In-session at the Director seat, 2026-08-08: four numbered owner
  rulings ratifying the Director's structure recommendation with one
  amendment (families flatten by id namespace). Follows the 2026-08-07
  grouped-by-concern ruling (captured at the Skills seat, comms event
  0e99bc22) and the 2026-08-02 commissioning word.
serves: planning-and-intent-estate
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-04
---

# Skills-estate organisation

## Goal

Every skill, rule, and subagent template carries its classification as
concept annotations on the canonical artifact itself — KIND (what it
is), STRATUM (PDR-134's four, verbatim — the portability truth), and
INTENT (what it serves) — with every index a derived projection and
the two-graph invariant (summons edges free; grounding references obey
the strata direction law) mechanically checkable. The skills corpus
additionally carries the owner-ratified FILESYSTEM STRUCTURE below.
Evidence base:
[the concept-exploration report](../../reports/agentic-engineering/skills-estate-organisation-concept-exploration-2026-08-02.md)
(2026-08-02, including the dependency-topology study and the two-graph
finding) and
[the WS0 working record](../../reports/agentic-engineering/skills-estate-organisation-ws0-working-record.md).

## The ratified structure (owner rulings 2026-08-07 and 2026-08-08)

Two owner moments settled what WS0's deep reflection carried as its
filesystem question. 2026-08-07 (no debate; captured at the Skills
seat, comms event 0e99bc22): canonical skill definitions GROUP BY
CONCERN; vendor projections STAY FLAT; PR #731 reconciles with the
ruling before it merges. 2026-08-08 (in-session at the Director seat):
the concrete shape, ratified as four numbered rulings on the
Director's recommendation:

1. **One tier, families flatten by namespace.** Canonical depth is
   `<concern>/<skill>/`, never deeper. A skill family is a NAMING
   convention plus a graph relation, not a tree shape: members are
   ordinary namespaced skills (`parallax-audit`, `parallax-frame`, …)
   sitting directly under their concern. The family-bundle directory
   shape (`<family>/skills/<skill>/`) is retired before it ever
   reaches main.
2. **The graph carries the overlap, not the tree.** The tree is a tree
   containing graph nodes; the graph expresses every further dimension
   of type. Because the tree is the LEAST FLEXIBLE expression of
   structure, its constraint on the graph is kept at a minimum by
   keeping the set of tree concerns to the SMALLEST USEFUL NUMBER
   (owner's words, 2026-08-08). Primary concern is declared in
   frontmatter and the tree position must agree — the twin-surface
   consistency that WS4 makes checkable; secondary concerns, family
   membership, kind, stratum, and intent are graph annotations only.
3. **The landing rule.** Every new skill names its concern at landing.
   "No obvious home" challenges the concern vocabulary rather than
   minting a group ad hoc; minting or merging a concern is a
   deliberate, recorded act tested against the smallest-useful-number
   principle.
4. **Rules and subagents share the vocabulary, not the shape.** They
   take concern annotations only; no filesystem regrouping. Their flat
   filenames are load-bearing identifiers (projections, hooks, policy
   matchers), and they are single files with no substructure — the
   skills corpus is the lever where directory geography pays.

### The working concern set

Eight concerns, adopting the exploration report's content-derived
intent families (adopt-don't-invent per ADR-221; `cognition` keeps the
owner's existing directory name). This table is the WORKING CUT:
placements marked † are judgment calls re-judged at each migration
PR, and the ≤20%-debate falsifier governs the vocabulary itself.

| Concern | Members (current corpus) |
| --- | --- |
| `cognition/` | metacognition, reason, concept-exploration, free-play, proportionality, cricket, retrospective, go†, and the nine `parallax-*` members |
| `knowledge/` | napkin, consolidate-docs, consolidate-until-done, curator-pass, knowledge-safety-sweep |
| `choreography/` | start-right-quick, start-right-team, start-right-thorough, session-handoff, wrap, coordination-fold, inter-practice-collaboration, set-up-worktree-lane, sif† |
| `change-custody/` | commit, gates, pr-lifecycle, complex-merge, semantic-merge, undo-change |
| `planning/` | plan, ticket-management |
| `orientation/` | under-the-hood, working-with-agentic-ai |
| `domain-craft/` | design-system-usage, fidelity-review, ground-truth-design, ground-truth-evaluation, update-bulk-download-schema, update-upstream-api-spec, working-with-graphs†, tsdoc† |
| `interop/` | codex-helper, chatgpt-report-normalisation†, the-codex-dialogues† |

Thin groups (`planning`, `orientation`, `interop`) are merge
candidates the first time a landing tests them against the
smallest-useful-number principle; the tree is cheap to re-cut
precisely because projections are flat.

### Amendment 2026-08-10c (owner word, Director-recorded): WS9 candidate — skill-craft skills + eval tooling

The owner names a coming need (2026-08-10, verbatim substance): "we
are going to need skills about skills — skill design, writing, eval
design, eval running, how to use mcpjam to help, how to test evals in
claude, codex etc… we need skill skills and we need tools to help run
skill evals." Recorded as a WS9 CANDIDATE (pointers, not specs — the
landing rule applies: minting a `skill-craft` concern, or homing these
under an existing thin concern, is a deliberate recorded act at
authoring time). Members sketched: skill-design, skill-writing,
eval-design, eval-running, cross-platform eval-testing (Claude, Codex,
… — mcpjam assisting where skills wrap MCP surfaces). Tooling half:
the WS8-general eval runner as agent-tools machinery. Sequencing
insight: the `skill-standard-pilot` node's S3 (first eval execution)
generates the evidence these skills are authored FROM — pilot first,
harvest its transcripts and frictions into the skill-craft corpus.
Existing scattered craft to consolidate, not duplicate: the
skill-naming-and-description-quality rule, the subagent-architect
agent, Anthropic's skill-creator, the spec's skill-creation pages.

### Amendment 2026-08-10b (owner word, Director-recorded): WS8 — spec supporting directories + evals, general

The owner's restated intent (2026-08-10) recovers what WS6 left as a
"candidate general mechanism": **WS8 — every skill may carry the full
agentskills.io supporting-file set** (spec §optional-directories:
`scripts/`, `references/`, `assets/`) **canonical-side**, with the
projection transform carrying them into vendor entry skills per the
spec, and **per-skill evals** per the spec's evaluating-skills method.
Grounding: canonical `SKILL-CANONICAL.md` files are transformed before
forming vendor `SKILL.md` entry files, so canonical-side structure
(including WS2's graph frontmatter, which stays internal or re-homes
under spec `metadata:`) never leaks non-spec content into projections.
The Parallax family's member-local
`cognition/parallax/references|evaluations|scripts/` (WS6 executed) is
the worked template. The executing seat designs the transform's
directory carriage (today the generator emits pointer-only SKILL.md
files; carrying supporting dirs is new machinery, test-first) and the
eval convention's home; sequenced after the WS7 group moves, beside
WS2's annotation pass.

**Pilot (owner-proposed 2026-08-10): one skill fully to standard first**
— graph frontmatter, a validator, the full supporting-directory set,
and evals per the spec's evaluating-skills method (`evals/evals.json`
cases with assertions; with-skill vs without-skill runs in clean
subagent contexts; script graders for mechanical checks + blind LLM
judge for holistic; benchmark deltas; the iterate loop). Director
working cut, owner's word picks the subject: pilot on
`design-system-usage` (strongest scriptable-assertion substrate — the
estate's own CSS/contrast/token validators grade it; content re-truing
already owed as PR-B; widest reach via design-sync), then mint
`ui-visual-design` second, born to the proven standard with the W0.7
blind-judge instrument as its eval grader.

### Amendment 2026-08-10 (owner rulings, Director-recorded)

1. **`domain-craft/` gains domain subdirectories** —
   `domain-craft/<domain>/<skill>`. Owner-named: `ui-design/`
   (design-system-usage, fidelity-review — rename in ruling 5) and
   `graph-operations/` (working-with-graphs, its † resolved by the
   owner's own example). Remaining members take domains at the group
   PR (candidates, judgment calls: ground-truth-design +
   ground-truth-evaluation → a search-evaluation domain;
   update-bulk-download-schema + update-upstream-api-spec → a
   curriculum-data domain; tsdoc† re-judged). The WS4 twin-surface
   consistency check must accept the two-level path under
   domain-craft; the group PR carries that validator change.
2. **`interop/` dissolves into `choreography-and-collaboration/`**
   (the `choreography` group renamed at its move): codex-helper,
   chatgpt-report-normalisation†, the-codex-dialogues† join the
   choreography members. The first thin-group merge, executed by
   owner word rather than a landing test.
3. **The word "design" is reserved for visual and user-experiential
   design** (owner ruling, estate-wide naming discipline).
   `ground-truth-design` carries a recorded rename candidate at its
   group PR (its referent is search-query authoring, not visual
   design); the `parallax-design-*` family naming is re-judged at
   that family's next natural boundary.
4. **`clerk-custom-ui` deleted** at owner word (2026-08-10): store
   dir, `.claude` symlink, and skills-lock entry removed; sibling
   clerk skills retained.
5. **`fidelity-review` renames to `claude-design-pipeline`**
   (owner-proposed; Director verdict YES with one condition — the
   skill gains a short pipeline-at-a-glance frame naming conversion
   playbook → export refresh via the claude-design MCP → fidelity
   review → divergence register, so the name is earned). The rename
   also dissolves the name collision with the
   `@oaknational/fidelity-review` package (package = machinery,
   skill = workflow). Executes in the domain-craft group PR.

Two annotation-time edges named by the design seat (2026-08-08, ARC
pairing) for WS2/WS3 to carry: fidelity-review ↔ the W0.7
design-review instrument (shared judge-against-reference shape; the
calibration record cites the skill's vocabulary), and
design-system-usage → the design-values-come-from-the-system rule's
concern (the skill operationalises that rule; the edge makes the
pairing discoverable).

### Family mechanics

- Member ids are globally unique in the flat namespace
  (`parallax-*`); the generator's duplicate-refusal stands.
- Family membership is a frontmatter concept (graph relation), never
  a directory.
- Family-SHARED assets (Parallax's family-level `reference/` corpus,
  its family eval suites, `manifest.json`) re-home to the estate's
  standing surfaces — default: reference material under
  `.agent/reference/parallax/`, eval suites under
  `.agent/evaluations/parallax/` — with member skills linking them.
  The implementer verifies the default against those surfaces'
  conventions at pickup.
- Vendor projections stay flat and byte-stable in their load-bearing
  surfaces: canonical moves keep adapter directory names + frontmatter
  byte-identical, with body diffs confined to the moved skills'
  pointer lines — the conservation instrument #731 proved (wording
  amended 2026-08-09 per WS6 note (e)).

### Amendment 2026-08-17 (owner word, direct to the Director, recorded in the Director rulings ledger as SKILLS-FIRST)

"finish the skill work first, including getting to the point where all
Practice skills have evals". The owner trued its scope the same day ("ONLY
about `.agent/skills`"). WS8's per-skill evals are therefore the bar for every
Practice skill, not an option. The queue-head order in the same word was
superseded that day by XPLAT-4. Recorded here on 2026-10-01 from the Director
records; one instance.

### Amendment 2026-12-01 (owner word, in session): operating-procedure skills, and whether they stay skills

The owner, on skills a session reaches by instruction: "If the built in
skill metrics are misleading for the operating procedure skills, perhaps
that indicates they should not be skills. For now, please make sure they are
labelled as operating procedure, and that we have documentation on what they
are, why they exist, and what we might do with them in future". The label
and the documentation are `.agent/skills/references/operating-procedure-skills.md`
and the line under each such skill's title. The same day the owner stated
the direction for every skill: skill-specification compliant, with evals,
complexity in `references/`, tools in `scripts/` and assets in `assets/`.

What might be done with them, undecided, each with what would settle it:

1. **Keep them as skills, and stop reading invocation counts for them.**
   The register already says which they are. Settled by: a use measure that
   counts a path read as well as an invocation.
2. **Make them a kind.** WS1's KIND vocabulary takes operating procedure as
   a value, or folds it into `standing-invariant`, so the annotation carries
   what the label line carries now. Settled by: WS1's vocabulary mint.
3. **Move the ones that hold every session into a directive-like category**,
   loaded with the directives and no longer listed as skills. The owner
   named this for `napkin`: "either it remains a skill, or it moves to a new
   category, possibly an operational directive". Settled by: the context
   cost of loading them always, against the cost of a session that skips
   one; and whether each supported platform can load the category.
4. **Fold the dependencies into their one reader.** `sif` into
   `the-codex-dialogues`, `ground-truth-design` into the
   `ground-truth-designer` sub-agent. Settled by: the owner's assessment of
   the skills in `.agent/skills-under-assessment/`, which asks the same
   question of the reviewer companions.

### Amendment 2026-12-01b (owner word, in session): the estate by purpose, maturity and use

The owner reviewed the 53 active skills and gave direction on most of them.
This amendment keeps two voices apart. A passage in quotation marks is the
owner's, verbatim. A passage that begins **Agent's reading** or sits under a
heading marked "(agent)" is the recording agent's (Jackal seeks Dreamscape,
3c800c) and is not a ruling.

#### The owner's words

**The knowledge loop.** "Consolidate until done is a workflow rather than a
skill, but we always want it run to comletion, we never use consolidate on
its own, until done is really an acceptance criterion of consolidate.
Perhaps consolidate, consolidate until done could be a single skill, and
knowledge safety sweep could be combined with the wrap skill which should be
renamed, I am not sure to what... Basically the wrap skill becomes the
invoked entry point for rough/immediate understanding, the napkin skill
which also needs renaming is the autonomous recording of immediate
information, and the consolidate skill is renamed to reflect the fact that
it takes the raw/immediate understanding and refines it into mechanisms,
skills, rules, guidance, patterns, subagents, directives, it puts the
generally applicable wisdom and knowledge in the Practice and the repo
specific understanding in the repo, and ADRs and PDRs come into it as well."
And: "Session handoff is really part of wrap now."

**Agent's reading**, as three stages. The owner said "perhaps" of the two
merges and was unsure of the names when he wrote this.

| Stage | What it is | Today's skills |
| --- | --- | --- |
| Continuous record | Autonomous recording of immediate information | `napkin` |
| Invoked capture | The entry point for rough, immediate understanding | `checkpoint` (named `wrap` until 2026-12-02), with its `session-handoff` and `knowledge-safety-sweep` references |
| Refinement | Raw understanding refined into mechanisms, skills, rules, guidance, patterns, sub-agents and directives; general knowledge to the Practice, repository-specific knowledge to the repository; ADRs and PDRs | `consolidate-docs`, `consolidate-until-done`, with running to completion as the acceptance criterion |

The agent then put three questions to the owner, numbered: (1) the
specification skills; (2) whether `the-codex-dialogues` goes to assessment
with `sif`; (3) names for the three knowledge-loop skills, with the
suggestions `field-notes`, `checkpoint` and `graduate`. The owner: "Agreed
on 2 and 3."

The agent then asked the owner to confirm the three names, `field-notes`
(continuous record), `checkpoint` (invoked capture) and `graduate`
(refinement). The owner: "Yes, those names are good".

**Direction and value.** "User value is not just about planning, it belongs
with proportionality in critically assessing the direction and value of
ongoing or past work, not just future work."

**Specification.** "I am still not really clear on what the three
specification skills are for." The agent read the three and proposed one
skill named `specification` with three modes (write, connect, assess). The
owner: "Agreed on 'specification'."

**Session start.** "Go was an experimental workflow for creating recursive
loops using only kairos mechanisms. It was incredibly powerful, but has
since been superseded by loop and goal native mechanisms, move it to
assessment." And: "Start right is almost always start right team, thorough I
use when I want a more thoughtful approach, quick was supposed to be a light
version but I think that can be handled in other ways, the team version
already handles n=1 sessions".

**Collaboration.** "The collaboration skills need a separate overhaul, and
some are experimental." "Codex into Sif is fine, then Sif to assessment
because it was never finished. I think it could be amazing, but it needs
care and thought first". On `the-codex-dialogues`: "The codex dialogues
should be part of Sif". "We only need ... one skill about coordination
branch management".

**Product and local.** "cross-fork-integration is not currently useful, it
may be in future, but could be moved to general guidance". "Ground truth
design never worked well, move it to assessment." "We only need one skill
around dependencies management".

**Cognition.** "Cognition needs an overhaul as we have discussed, including
retro, although that sits in knowledge loop as much as cognition". Earlier
the same day, on the Parallax family: "Could we rework the parallax family
as a single skill with specialist resources and assets?", then "Agreed on
Parallax, and if some of the stages or jobs are much bigger than others we
can revisit the conceptual boundaries we divide by", and "should we rename
parallax -experiment to experimental-design?". On 2026-12-03 the owner
settled the name: the reworked single skill is `structured-inquiry`
("I am warming up to structured-inquiry", then "agreed" to taking it). The
rename lands with the rework into one skill, so there is one rename and not
nine; the members become reference files named for their content, which
settles the experiment question. On metacognition: "it's not a
list of constraints or guides, it's a practice that creates fundamental
changes in the structure of thought in vector based minds (and biological
ones)", and "metacognition need not stay as a directive, it can become a
resource in that skill". On 2026-12-05 he corrected a seat that had filed the move as
later work: it is decided, and his reason for care in making it is that "it is not a list of
instructions, it is a journey that must be experienced".

**Shared references.** "The .agent/skills/ directory should have a shared
references folder, and some material currently in directives should move
there".

**The primer.** "I already signed off on working with agentic ai moving."

**A cap.** "let's try capping the total number of custom skills at 35, not
because it is the right number, but because the constraint itself forces
reflection on value and meaning". Asked whether the check should be a
ceiling that ratchets down from the current count or a plain check once the
count is at 35, the owner: "Ratchet, and 35 as soon as it will pass".

#### What it adds up to (agent)

53 active skills become 32: change custody 5, knowledge loop 3, direction
and value 2, planning 2, specification 1, session start 2, collaboration 4,
product and local 4, orientation 1, cognition 8. The count follows from the
direction. It is under the cap of 35, so the cap leaves room for three.

#### Checks run against the repository (agent)

- `sif` has one dependant among live skills, rules, directives and
  sub-agent templates: `the-codex-dialogues`, which rides it.
- The file `start-right-quick` wraps, `shared/start-right.md`, is read by
  `start-right-team`, `start-right-thorough`, `go`, the practice index and
  about twenty plans. Retiring the skill must keep the file. It is the
  first candidate for the shared `references/` folder.
- `go` has one live reader outside its own folder, `docs/README.md`.
- `session-handoff` is invoked as a step by `wrap`, and is named by two
  directives, several rules, the practice index, decision records and the
  workflows `consolidate-docs`, `go` and `start-right-team`. Folding it into
  the capture skill needs every one of those repointed.
- `distillation`, already in `.agent/skills-under-assessment/`, describes
  the path from napkin to distilled to permanent documents. It overlaps
  the refinement stage and is folded in or deleted when that skill is
  written.
- The bodies of `dependency-currency` and `update-dependencies` both claimed a
  routine currency sweep. They are one skill, `update-dependencies`, with the
  whole-estate pass as its reference.
- The three specification skills share references, each opens with a
  section on when to use one of the other two, and two of the three routing
  failures found by their trigger suites on 2026-12-01 were between them.

#### What the day's work showed (agent)

- **Wiring is not worth.** The assessment area's test asked who reads a
  skill. By that test `go` stayed active and was labelled operating
  procedure; the owner, who knows its use, moves it. Whether a skill is
  finished, works and is used is the owner's judgement. The reader check
  says only what must be repointed when a skill moves.
- **Three different things are filed as skills:** procedures in daily use,
  experiments, and things built before the need was clear. The estate's
  form does not distinguish them. The assessment area is where the second
  and third kinds wait.
- **A description cannot hold every trigger.** Shortening to 250 characters
  loses routing unless each former clause is tested for whether it changes
  which skill a session picks. The template now states that test.
- **Skills carried together are evaluated together.** A change to one
  description bears on its neighbours' trigger results, and one passing
  sample is not proof.

#### Order proposed (agent), by reversibility

Every step begins with an inventory of what reads the skills it touches and
repoints each reader. Each step is its own small pull request.

1. Moves to assessment and to guidance: `go`, `ground-truth-design`,
   `cross-fork-integration` (to guidance), `codex-helper` and
   `the-codex-dialogues` into `sif`, and then `sif`.
2. Merges: `session-handoff` and `knowledge-safety-sweep` with `wrap`;
   `consolidate-until-done` with `consolidate-docs`; the two coordination
   branch skills; the two dependency skills; the three specification
   skills; `start-right-quick` retired with its file kept.
3. The shared `references/` folder, which needs the adapter generator and
   the skill validators to recognise a folder under `.agent/skills/` that
   holds no skill. Done ahead of the retirement of `start-right-quick`
   (agent, 2026-12-02): the file that skill wraps is the folder's first
   tenant, and moving it once, to `.agent/skills/references/start-right.md`,
   repoints its readers once. The retirement followed the same day: the
   skill is gone, `start-right-team` is the default session entry for a
   solo session as for a team, and the commitments that lived only in the
   retired skill's body are in the shared grounding's "Apply and Report"
   section. A grounding step inside another procedure reads the shared
   grounding directly, so it starts no watcher or heartbeat.
4. Renames of the three knowledge-loop skills, last: `napkin` and `wrap`
   are named in rules, directives, hooks and settings. Done for two of the
   three (agent, 2026-12-02): `napkin` is `field-notes` and `wrap` is
   `checkpoint`. Where this plan names `wrap` elsewhere, it means the skill
   now called `checkpoint`. The third followed on 2026-12-03:
   `consolidate-docs` is `graduate`, by name and path only. Its body, its
   two modes and the word "consolidation" in doctrine are unchanged by the
   rename. Where this plan names `consolidate-docs` elsewhere, it means the
   skill now called `graduate`.
5. The cognition overhaul and the collaboration overhaul, each its own
   piece of work.

The description standard and the tightened validator bound apply to each
skill as it is rewritten.

**The cap as a check (agent's design, on the owner's choice of a ratchet).**
A check that refuses anything over 35 would fail the build while the count is
above it. So the skill-form validator holds a ceiling. While the ceiling is
above 35 the count must equal it: a pull request that removes a skill lowers
the ceiling in the same change, and one that adds a skill fails until it
removes another or the owner raises the number. At 35 the ceiling stops
moving and the check is the plain one: no more than 35.

#### Open items, and how each was settled

On 2026-12-02 the owner asked for every open question to be run through
the decision matrix (`present-verdicts-not-menus`) and only the survivors
brought back. One survived, the Core's skill names, and the owner answered
it. The rest carry a recommendation, so each is settled as the agent's
decision below and the owner overrides if they disagree.

- **How long a description may be when one skill carries several modes.** The
  three specification skills became one, `specification`, on 2026-12-02. Three
  wordings of its description at the 250-character bound were each run once
  against its 22 trigger cases and passed 19, 19 and 18, missing a different
  set each time (56 of 66). A 387-character wording that states all three
  modes passed 22 and 21 in two runs (43 of 44). The skill landed with the
  387-character wording, which is inside the validator's present limit of
  1,024. It replaces three descriptions that totalled about 750 characters.
  Settled (agent, 2026-12-02), on that evidence: a skill with several
  modes may run to 400 characters and every other skill to 250. The
  validator holds those two bounds: a skill declares its mode files as
  `metadata.modes`, and the longer bound is given only where two or more
  are declared and each is a file in its directory. The runs and
  their readings are under
  `.agent/skills/specification/evals/results/`.
- **What a routine solo session now carries.** `start-right-team` asks every
  seat for lane sizing and a Cricket panel at seating. The retired skill
  asked for neither, so every routine solo session now carries both. The
  solo mode added to the team skill leaves them in force. Settled: a
  consequence of the owner's choice of one entry skill, not a question.
- **Two backlog plans are about the retired skill.**
  `skill-evals-pilot-start-right-quick.plan.md` pilots evaluations on it,
  and Tranche B of `session-open-env-freshness-check.plan.md` integrates
  with it. Both sit under `.agent/plans-backlog-2026-07/`. Settled: they
  are dated backlog records and stay as written; whoever picks one up
  retargets it at `start-right-team` or the shared grounding.
- **The record is renamed with the skill; Practice Core is the open part.**
  The skill became `field-notes` first, with the record left as the napkin.
  The owner then ruled (2026-12-02): "We also have the napkin file, which
  needs to be referred to now as the field notes file, that file needs
  renaming, and there will likely be many mentions of things like 'record
  in the napkin' which now should be 'record in the notes'. There are
  likely others that I have not thought of yet". The work is in two
  changes: the file (`.agent/memory/active/field-notes.md`), the rule
  (`field-notes-always-active`) and every live path citation; then the
  vocabulary in live doctrine. Dated history keeps its words, and archived
  rotations keep the file names they were written with. Practice Core
  was renamed as its own change, with a Core changelog entry: the owner
  ruled (2026-12-02) "It's a Core change, and I approve it". Not
  changed, and open for the owner: the
  evidence kind `napkin` in the claims schema, which live state records
  carry; the contract identifier `memory-active-napkin` in the
  memory-state manifest; the corpus-analysis tooling and its report
  file names (`historical-napkin-synthesis-<date>.md`), which name the
  historical corpus they read; and backlog plans, which keep their words.
  A citation of one dated entry or rotation
  written before the rename keeps the word "napkin", because the archive
  it points at is named `napkin-<date>.md`.
- **Practice Core's skill names follow each rename.** The owner ruled
  (2026-12-02): "Core change now, per rename". The Core names
  `start-right-team` as the default session entry and records `checkpoint`
  and the merged consolidation skill, with a Core changelog entry. Still
  open in the Core: `session-handoff` is listed there as a skill and is a
  reference of `checkpoint` here; `go` is listed as a session-entry skill
  and is under assessment here.
- **Two behaviour cases of `specification` fail their rubrics.** After the
  merge, case 4 (specify a mapping contract between an API and a tool) failed
  in five samples and case 1 (a one-function record) failed in one of two.
  Both reach the right mode. Case 4's answers do not hand the seam on to the
  connect mode by name; its one earlier run under the former `specify` skill
  passed on a split vote. Case 1 split under the former skill too. No run of
  the former skills on the present model exists, so the runs do not show
  whether the merge made either worse. Settled: how to test is the agent's
  to decide. Owed: run the full set of nineteen with several samples per
  case, then fix the rubric or the skill as the runs show.
- **Other dispositions of 2026-12-02.** The identifiers named `napkin` that
  code reads stay, and so do the retained evaluation runs, which are
  evidence. `curator-pass` stays unloaded until the collaboration overhaul.
  The term is "field notes", not "the notes". The skill `checkpoint` keeps
  the owner's word working two ways: the command or the skill by name runs
  the close programme, and the bare word mid-session runs the light update.
  A Codex review is not requested by the bot: on pull request 1160 the tag
  drew no answer and held the merge until the request was withdrawn.
- **Directive material for the shared references folder.** Done on
  2026-12-03, as the agent's recommendation: `cloud-environment-routing.md`
  (a procedure read by five skills and the shared grounding) and the two
  pages about skills (`skill-composition.md`,
  `operating-procedure-skills.md`) are in `.agent/skills/references/`.
  Still owed: `metacognition.md` moves into its
  skill, and `grammar-of-thinking.md` into the shared folder, with the
  cognition overhaul. The other directives are stance, not procedure, and
  stay.

**`under-the-hood` (agent's check, 2026-12-01).** The owner asked whether the
Oak connector still exposes it. It does: the tool answered from the
production server in session. Its generator strips the skill's frontmatter
and serves a fixed list of body sections
(`agent-tools/src/under-the-hood-content-generate/sections.ts`), so the
skill's description is not served and can be rewritten like any other. Two
limits hold. The title heading is served, so it stays as written. A new
heading must be listed as served or excluded, or generation fails. The
served text also named `oak-wrap`, so the rename of that skill changed
served content: it now names `oak-checkpoint`, regenerated in the rename's
pull request.

**Trigger suites for the knowledge-loop skills: not written (agent, 2026-12-03).**
Suites were owed for `graduate`, `checkpoint` and `field-notes`. All three
are operating procedure, and
`.agent/skills/references/operating-procedure-skills.md` says of such a skill: "Its
description is not what gets it used. The instruction is." A trigger suite
measures whether a description gets a skill chosen from the listing, so for
these three it would measure the wrong thing. What would test them is a
behaviour case that puts the instructing rule in context and checks that the
session reaches the skill; none is planned.

#### The Parallax family as one skill, `structured-inquiry` (agent's design, 2026-12-03)

The owner asked for the family as "a single skill with specialist resources
and assets" and settled its name. This section is the design the lane works
to. It conserves the method: designing the family's content is the owner's
research, so the procedures, artefacts and reasoning stay as written. What
changes is everything that described nine skills: names, paths, and the
wording about how one part calls another.

**Decisions (agent's, the owner overrides).**

- The skill is `structured-inquiry`, at
  `.agent/skills/cognition/structured-inquiry/`. Its body is the present
  orchestrator's body plus a routing section.
- "Parallax" stays as the name of the method in the prose, the artefact
  vocabulary and the research that cites it. Only the skill, its adapters
  and paths take the new name.
- Each member becomes a stage file under `references/stages/`. The routing
  section carries each member's use-when and not-when conditions, because a
  reference file is not in the skill listing.
- The stages are named `frame`, `design-inquiry`, `design-experiment`,
  `product-experiment`, `synthesise`, `decide`, `audit` and `learn`, the
  identifiers the family's graph files already used. The former skill names
  (`parallax-frame` and the rest) leave the text, graphs, templates,
  validators and cases. An earlier draft of this design kept them as stage
  identifiers; the owner ruled on 2026-12-03 that this was unfinished work.
- The reference corpus is rewritten to describe one skill and its stages,
  with the reasons for each seam kept, and lives at `references/corpus/`.
- An artefact's `producing_skill` names the skill and, beside it, the
  `stage`. Its `name` follows the skill's name, so it becomes
  `structured-inquiry` at the rename; schema identifiers such as
  `parallax/experimental-design/0.1` keep the method's name.
- The audit stage says how to run it in a separate context, so independent
  assurance is something a reader can obtain, not only a warning.

**Where each file goes.**

| Former skill | Stage file | Stage |
| --- | --- | --- |
| `parallax-frame` | `references/stages/frame.md` | `frame` |
| `parallax-design-inquiry` | `references/stages/design-inquiry.md` | `design-inquiry` |
| `parallax-design-experiment` | `references/stages/design-experiment.md` | `design-experiment` |
| `parallax-product-experiment` | `references/stages/product-experiment.md` | `product-experiment` |
| `parallax-synthesise` | `references/stages/synthesise.md` | `synthesise` |
| `parallax-decide` | `references/stages/decide.md` | `decide` |
| `parallax-audit` | `references/stages/audit.md` | `audit` |
| `parallax-learn` | `references/stages/learn.md` | `learn` |

A member's other files keep their names: `references/*` goes to
`references/<stage>/`, `assets/*` to `assets/`, `scripts/*` to `scripts/`,
and a test beside a member's cases to `evals/<stage>/`, with its path to
the skill's root corrected so it still loads its script.

All nine suites merge, the orchestrator's with the members', because the
eval runner and the skill-form check read only the skill's own
`evals/evals.json` and trigger files. Behaviour cases join one file and are
renumbered. In the trigger suites a member's "should not trigger" case that
is another stage's work now expects the skill; one outside the method
still expects silence. A case that asked which member should answer is a
behaviour case, because for one skill the question is which stage runs. A
behaviour case that accepted a decline for another member's work expects
the named stage to run.

**Who uses the skill, and what the fold must keep true for each.**

| Who | To do what | Use on record |
| --- | --- | --- |
| Someone with a consequential, unsettled question | Run a whole inquiry to a decision record | One inquiry, 2026-11, under `.agent/research/agentic-engineering/` |
| Someone who wants one stage | Get that stage's artefact alone, labelled with how independent it was | None; cases and three trial runs only |
| Another skill (`user-value`, `specification`) | Hand work to a stage by name | Links resolve |
| A reader of an artefact | See which stage made it | Templates and validators |
| Whoever maintains the estate | One folder and one listing entry | The skill-form check |

The fold's benefit goes to the listing and its maintainers. Its cost falls
on the one-stage user, whose request now loads the orchestrator's body as
well as the stage file: two to nearly five times the characters the member
skill loaded. Passing validators, resolving links and trigger parity are
conformance. That someone got the audit they asked for is a separate claim,
and the one-stage bar below is its evidence.

The orchestrator's own files stay where they are. The reference corpus,
with its manifest and graph files, stays inside the skill as
`references/corpus/`, and the cross-stage evaluation suites stay in
`evaluations/`. The earlier default
in this plan, re-homing them to `.agent/reference/parallax/` and
`.agent/evaluations/parallax/`, was written for a family of separate skills
that needed a shared home. One skill is that home, so the default no longer
applies.

**Slices.** Each is its own pull request.

1. This plan section. The count does not change.
2. All eight members fold into `parallax`. The count goes from 39 to 31 and
   the ceiling is set to the cap of 35, where it stays. A half-folded family
   would need a throwaway description and a throwaway trigger suite at each
   step, and would read in two vocabularies, so the members go together.
3. The rename of `parallax` to `structured-inquiry`: folder, adapters,
   settings, and every live reader of the skill name. One rename, last. The
   count does not change.

**What a fold changes unless it is handled, and the bar for each.**

| Risk | Bar |
| --- | --- |
| A procedure is lost or altered in the move | A script compares each original body with its stage file and every changed line is read: 52 of 906 lines differ, all of them link paths, stage names, "skill" to "stage", the skill-root line, or the audit procedure. Links and backticked paths resolve |
| A request for one stage runs the whole lifecycle | The routing section says a request for one stage performs that stage alone. On 2026-12-03 three single-stage requests (audit, experiment design, framing), each in a fresh session, ran their stage alone with no charter, depth selection or other stage, so the body stays as it is. A behaviour case per stage records it at the rename; a case that runs orchestrator steps moves the orchestration procedure into its own stage file |
| Audit independence weakens when the audit is no longer a separate skill | The audit stage keeps its rule that a same-context review is never independent assurance, and says how to run the stage in a separate context: what that context is given, what it is not, and which independence value to record |
| Routing knowledge in eight descriptions is lost | Every use-when and not-when condition in a member's description appears in the routing section |
| A machine-readable name points at a skill that no longer exists | No former skill name remains outside recorded results and dated reports. `manifest.json` maps each stage to its stage file, the two plan validators require the skill's name and the stage, the member entries leave `.claude/settings.json`, and the tests for `render_graph.py` and the two validators pass |
| Other skills' trigger cases expect a member that no longer exists | Each such case names the single skill, and that skill's suite is run again. `specification`'s was, on 2026-12-03: loaded on 16 of 17, silent on 5 of 5, inside its earlier range. Its description has changed twice since that run: the rename put `structured-inquiry` in its "Not for" clause, and that clause was then reworded to bring it back to 400 characters. The suite has not been run on the present wording |
| A plan valid before the rename fails after it | The validators require the skill's name, so the rename's changelog says which field a stored plan changes. A stored artefact's producer is a record of what made it and is not rewritten |
| The single description is chosen less often than the nine were | No member had a recorded trigger run, so the merged validation suite is run once against the single skill and once, on the same cases, against the nine separate skills as they were. The bar is the nine skills' pass count, less two cases. Run on 2026-12-03: 41 of 71 cases passed for the nine and 39 for the single skill. Of the 61 cases that should load it, the nine loaded on 32 and the single skill on 29; of the ten silence cases, the nine stayed unloaded on nine and the single skill on all ten. One run each cannot exclude a difference of about ten points. Most misses in both are sessions that ask for material the request refers to and a bare test session does not hold, so the suite understates both |

**Cost.** The trigger runs are the only paid step. The two runs of 71
cases on 2026-12-03 cost 8.16 and 8.13 US dollars on the platform runner,
about 11 US cents a case, and the `specification` rerun cost 2.51. Further spend above 20 US dollars in total is put
to the owner first.

**After the lane.** The description-length check moved to its two bounds
(250 and 400). This skill declares its eight stage files as modes and its
description has 395 characters.

### Amendment 2026-12-03 (owner word, in session): skills learn from their own use

#### The owner's words

The owner, 2026-12-03, verbatim: "Please make a note that we need an
additional knowledge loop skill, or possible a use case for a knowledge loop
skill. All skills must have evals, that's already a rule. Every time a skill
is used we must log it, briefly, in an untracked log in a subfolder in the
skill folder. When we come to analyse the field notes and distilled, and
Comms logs and other recordings of events, we must also analyse which skills
were invoked and if they had any specific effect. We must also review each
skill that should have fired and did, and should have fired but didn't. We
imagine skills and classes of skills that would have been useful but which we
have not created yet. We take all thst I formation and we use it to refine
the skills and the evals and run the evals. Iterating the skills based on
real experience becomes a key mechanism in the learning loop. It might be
that the skills need a shared component to aid that observation,
traceability and analysis."

The commission, in the same message: "Use all of the cognitive skills to
break down this request, take it apart, reflect on it, improve it, express
it in your own concepts and words, and then plan the implementation then
carry out the implementation."

The owner's rulings on four questions put to him, 2026-12-04:

| Question | Ruling |
| --- | --- |
| Should the generated Claude adapters carry each skill's full text, not a pointer? | "Yes, all skills" |
| Which platforms, and what do their adapters carry? (owner, in session, the same day) | "We should reduce the target platforms to cover Claude and Codex, and in both cases we should use the full text not pointers" |
| Should a hook also write a line at the moment of use? | "Scan only" |
| Should a pass have a standing spend allowance for eval runs? | "Remove the price based constraint, I never asked for it, it was an invention of a session, later adopted as my requirement" |
| Should a named composition be drafted for each recurring stack of skills? | "Write both as drafts, but in my experience the agent does not invoke the second layer of skills, so it becomes actively damaging. We will need evals, analysis, tuning and proof before accepting this" |

#### Agent's reading (Jackal seeks Dreamscape, 3c800c; not a ruling)

A skill is a claim that certain text helps at a certain moment. The estate
tests that claim on form, on invented prompts and by an occasional trial
run. It does not test it against what happens when the skill meets real
work. The request closes that gap with one loop of five parts.

| Part | What happens | When | Who |
| --- | --- | --- | --- |
| Record | Each use of a skill leaves one line in that skill's folder | Without the session doing anything | A tool |
| Judge | The session says what a use changed, and where a skill was needed and absent | At `checkpoint`, while the context is live | The seat |
| Analyse | Uses, judgements, field notes and the comms record are read together, skill by skill | In `graduate` | The seat |
| Change | A skill's text, its description or its evals change, or a skill is proposed or retired | In the same pass | The seat; the owner where the change is his |
| Test | Each change is run against cases taken from the field | After the change | The eval runner |

**A use case, not a new skill.** The owner left this open. The request is
one more input to the knowledge loop and one more discipline on its output;
it is not a fourth stage. Three reasons:

- The capability-landing procedure admits a triggered landing only where a
  loader recognises the moment. `checkpoint` and `graduate` are run at
  every session close and every consolidation. A separate skill would wait
  for a session to notice that it was time.
- The owner's account of `graduate` (2026-12-01b) already names skills
  among the things raw understanding is refined into.
- A new skill adds a description to a listing that is held to a budget; a
  pass inside `graduate` adds none.

The pass can still be run alone at the owner's word, as one stage of
`structured-inquiry` can.

**What the reading adds to the request.**

- **A read is a use.** Most of the estate is reached by instruction and
  never invoked, so a record of invocations alone would read it as unused.
  Option 1 of the 2026-12-01 amendment waits on exactly this measure.
- **Asked for is not the same as read.** A skill's adapter is one line that
  points at the canonical file. The record says, for each time a skill was
  asked for, whether its text was then read.
- **Three classes, not two.** Needed and used; needed and not used; used
  where it did not apply. The third costs context and attention and has
  should-not cases in the trigger suites.
- **A miss has two cures.** Make the skill load, or narrow what it claims
  to cover. A cure by wording stays inside the description bounds.
- **Effect is judged against the skill's own success test.** `reason`,
  `proportionality`, `metacognition`, `concept-exploration`, `free-play`
  and `retrospective` each state one, and several state the condition
  under which the skill should be retired. Nothing counts toward those
  conditions today.
- **A seat's judgement of its own use is a self-report.** It is recorded as
  one, and an owner correction outranks it.
- **Frequency is never a value verdict.** The owner's rule for the
  2026-09-03 census holds here: read the table "like a risk assessment, but
  for value".
- **Authoring and testing are not use.** A session that edits a skill reads
  it, and a trial agent reads it. Both are marked.
- **A field case is rewritten before it becomes an eval.** The repository
  is public and the eval runner's workspace is empty, so a case keeps what
  made the moment a trigger and drops private words and any material the
  runner lacks.

**Evals.** "Every Practice skill is to have evals" is stated in
`validation-strategy.md`; 5 of the 31 skills have them and no check requires
them. This loop is one way the other 26 get their first cases: from their
own uses and misses.

#### One pass over real sessions, by hand (agent, 2026-12-03)

Done before any design, on the session records Claude Code keeps on the
owner's machine: 55 sessions, 2026-11-06 to 2026-12-03, 17 of them with
prompts from a person (605 prompts), and 1,909 sub-agent records. The
counts are observations from one machine, not rates.

Corrected 2026-12-04 against the tool's dry run. The first hand count read
one typed line with several commands stacked at its start as several asks
(9 of the 605 prompt records repeat the record before them); the tool
counts a typed line once. A second hand count on that rule matches the
tool on every figure in the first two rows below, which now carry the
corrected figures.

Corrected again the same day, after the first pull request's review. The
hand count and the tool both missed prompts the owner typed while a turn
was running, which the platform records as queued attachments and not as
user entries: 171 more prompts. Both also counted any shell command that
named a skill's path as a read of its text. With queued prompts counted,
with a shell command counting as a read only when it prints the file, and
with the read looked for across the whole stretch between compactions,
the tool's figures for the six are: asks 58, 53, 46, 37, 15 and 14 (223),
and asks with the skill's own text not opened in that stretch 21, 18, 15,
12, 9 and 9 (84). The bracketed figures in the table were not recounted
on these rules. The figures in the table are kept as the first pass made
them; the tool's report is the figure to quote.

| Finding | Evidence |
| --- | --- |
| The owner asks for the thinking skills more often than the session reaches for them | `metacognition`: 40 asks by the owner, 17 calls on the session's own initiative. `reason`: 35 and 17. `concept-exploration`: 30 and 11. `free-play`: 21 and 10. `proportionality`: 11 and 8. `user-value`: 11 and 3 |
| An ask is often not followed by a read | Asks with no read of the skill's own files between the last compaction and the next prompt, and in brackets those with no read of any file the skill's text points to either: `metacognition` 13 of 40 (4), `reason` 11 of 35 (9), `concept-exploration` 10 of 30 (6), `proportionality` 5 of 11 (2), `user-value` 4 of 11 (4), `free-play` 7 of 21 (7). Across the six: 50 of 148, and 32 with neither. An upper bound: a read through a shell variable or a glob is not seen. The bracketed figure is the safer one: `metacognition` is a short pointer to a directive, and in 9 of its 13 the session opened the directive |
| `start-right-team` is used most as the way back in after a compaction | Typed 52 times in 15 sessions: 7 as a session's first prompt, 32 as the first prompt after a compaction, 13 later |
| Evals and sessions do not load a skill the same way | The eval runner builds each skill's `SKILL.md` from the canonical body; a session's adapter holds only the pointer line |
| Sub-agents never invoke a skill | No `Skill` call in 1,909 sub-agent records; they read skill files by path |
| Most of a month's history sits under names that no longer exist | `wrap` 44 invocations, `parallax` 34; reads of `consolidate-until-done` 100, `consolidate-docs` 86, `session-handoff` 60 |

The second and fourth findings point at one change outside this work:
whether a Claude adapter should carry the skill's text. It is recorded here
as the first candidate the loop produced, with its test: after such a
change the second row reads zero, and what is left to measure is effect.
Adapters are thin pointers by a Practice Core decision (PDR-009), so the
change is the owner's and goes to him as a question.

A second look at the owner's own asks, for three thinking skills
(`proportionality`, `user-value`, `free-play`), found what the counts hid.
Of 26 distinct messages that named one of them, 25 named three or more
skills together, on twelve different days. The owner types a stack, and
two intents recur across sessions: step back and say whether the work is
worth doing (five times, on three days), and prepare for a compaction or a
handoff (seven times, on six days). So an ask in mid-session is less often
a session failing to reach for one skill than the owner asking for a kind
of thinking at a boundary, by hand, one name at a time.

Candidates for skills that do not exist, from the same pass:

- A named composition for each recurring stack, so one name stands for the
  set, and the composition makes the session read each member's text
  before it writes. `.agent/skills/references/skill-composition.md` already
  holds the idea of composition. This rests on many messages across many
  sessions, so it goes to the owner as a proposal.
- A way back in after a compaction, which is what `start-right-team` is
  mostly typed for. One month on one machine: an observation.
- Running one stage of a skill in a fresh context before changing it,
  which this lane did by hand three times. It belongs to the class WS9
  already names, skills about skills. An observation.

The kinds of skill matter to the reading. `proportionality`, `reason`,
`concept-exploration` and `metacognition` are in the register of
operating-procedure skills: an instruction is what sends a session to
them, so a miss there is a fault in the instruction or in following it,
and trigger cases do not test it. `user-value` and `free-play` are on
demand, and for them a real ask is a trigger case.

#### Design (agent)

**The recorder is a scan of session records, run by the knowledge-loop
skills.** A hook was the other candidate.

| What must be seen | Scan of session records | Hook |
| --- | --- | --- |
| A typed command | Seen | Its own event, `UserPromptExpansion` |
| Skills named after the first in one message | Seen in the prompt text | Whether the event fires for each is undocumented |
| A `Skill` call | Seen | A `PreToolUse` matcher; the input's shape is undocumented |
| A read, by tool or by shell | Seen | Runs a process on every read and every command |
| Sub-agent use | Seen | Documented in general |
| The month already on disk | Read at the first run | Nothing before it is installed |
| What it rests on | A record format that is observed, not documented; the oldest record on disk at the hand pass was 27 days old, and the platform's retention default was not read first-hand | A documented input, and a change to the shared settings, which is the owner's |

The scan needs no settings change and reads history. Its two exposures are
answered by running it at every `checkpoint` and by a count it prints: a
run that scans sessions and finds no skill event says so and exits
non-zero. `agent-tools session-metadata` and `arc-metrics` already read
these records. A hook can be added later as a second writer of the same
lines; it is the owner's decision and nothing here waits on it.

**What "every time" covers under this design.** Uses in Claude Code
sessions launched in this repository's directories (the platform files its
records by launch directory), on a machine where the harvest runs, that
are still inside the platform's retention window when it runs. The line is written at the
harvest, not at the moment of use. A session in Codex, Cursor or Gemini
leaves no line. Each limit has a named cure, a hook for the first and a
reader for each other platform's records, and neither is built here.

Measured on the owner's machine on 2026-12-03, sessions of the last 31
days that worked in this repository: Claude Code 55, with 1,909 sub-agent
records; Codex 13, all of that day, 7 of which opened a skill file; Cursor
none; Gemini none. A Codex reader is in scope, by the plain reading of
"every time". It is the third pull request, after the loop has run once on
the records that hold most of the use.

The owner's two cells map onto the lines this way. "Should have fired and
did" is a use line, with a `changed` or `held` judgement where it mattered.
"Should have fired but didn't" has no event to scan, so it is a `missed`
judgement written at `checkpoint`; an owner's ask marked `later` is the
scan's own candidate for one. A use that should not have fired is `harm`
where it cost something and `none` where it did not.

**The log.** `<skill folder>/logs/use.jsonl` in the primary checkout,
because a worktree is removed with what it holds. Git ignores `logs/`
already; an explicit line for `.agent/skills/**/logs/` records the intent.
The tool refuses to write a path git does not ignore. One JSON line a use:

| Field | Values |
| --- | --- |
| `at`, `session` | The record's time; the first eight characters of the session id |
| `by` | `owner`, `agent`, `subagent` |
| `how` | `command` (typed and expanded), `mention` (its slash-prefixed name in a prompt, never the bare word), `call` (the `Skill` tool), `read` (a file in the skill's folder, by the read tool), `shell` (such a path named in a command: weaker) |
| `when` | On an owner's ask: `first`, `after-compaction`, `later` |
| `prompted` | On a call: the owner named the skill in the same turn |
| `text_read` | On an ask or a call: the skill's files were read between the last compaction and the next prompt |
| `authoring` | The session also edited the skill |

A judgement of effect is not a log line. It is the one thing here that
cannot be rebuilt from session records, so it goes to the tracked field
notes, tagged with the skill, a reading and one sentence: `changed`, `held`
(a justified no-change), `none`, `harm`, `missed` (it applied and was not
used). These five are the ones the hand-made table of this request's own
skill use needed, or that the lane's record already holds an instance of; a
sixth is added when a use turns up that none fits. The log holds only what
the scan can rebuild. A skill that does not exist yet has no folder; the
idea goes to the field notes as a candidate.

A line says that a skill was asked for or that its file was opened. It does
not say the skill was followed.

**The tool: `agent-tools skill-use`.**

| Command | Does |
| --- | --- |
| `harvest` | Scans every session record for this repository, replaces the lines of each session it scanned with fresh ones, keeps the lines of sessions whose records are gone, and prints what it scanned, added and corrected and the names it met that are not skills now |
| `report` | Reads the logs: by skill, for one session or since a date, as a table or JSON |

A harvest replaces a scanned session's lines because two fields describe a
window that can still be open when it runs in a live session; a line only
ever appended would stay wrong. The next harvest corrects it.

The primary checkout is found from git, not from the coordination home,
which can name another repository. The population and every write path
come from that one tree through `discoverCanonicals`, so a name in a record
can only select a folder that holds a skill there, never build a path.

**Room for the log.** Two existing paths walk a skill folder:

- `skill-tree-walk.ts` reports a folder with no canonical as a dead end,
  and `skills:generate` then refuses. A skill that is renamed leaves its
  log behind in the primary checkout. A folder whose only child is `logs`
  is reported through its own handler and is not a dead end; `report`
  lists such logs.
- `skill-evals` hashes every file under the canonical folder but
  `evals/results/`. `logs/` joins that exclusion.

These two changes, and the handling of a log a renamed skill leaves
behind, are the price of keeping the log inside the skill folder. A single
log folder outside the skill tree would need none of them. The placement
is the owner's word and stays.

**The prose.**

- `.agent/skills/references/skill-use-evidence.md`: what is recorded and
  what a line proves; how to read the three kinds of skill (operating
  procedure, on demand, and `metacognition` as a practice); the five
  readings; the pass.
- `checkpoint`: one step beside the review-loop pricing. Harvest, read this
  session's uses, and write a judgement to the field notes where there is
  one to make. The session's own use of `checkpoint` must show in the
  report; if it does not, the harvest is broken and the step says so.
- `graduate`: the pass, as a step that points at the reference. For each
  skill with new lines or judgements it reads them with the field notes,
  `distilled.md`, the comms record and the other records of the period
  (thread records, the review-cost ledger), and ends in a change, a case or
  a stated no-change. A change with consequences beyond one skill goes
  through the `learn` stage of `structured-inquiry`, which already governs
  skill-change proposals.
- The pass ends by asking what the period's work wanted and did not have:
  a skill, or a class of skill. Each candidate is written to the field
  notes with the observations behind it. One seen in a second pass, or
  resting on two independent observations, goes to the owner as a proposal
  through the capability-landing procedure.

**The pass's success test.** It has paid its way when it changes a skill, a
description or an eval suite, or proposes or retires a skill, from an
observation it can point to. Three passes that end in a table and no change
mean it has become ceremony and is redesigned.

#### Bound and order (agent)

| Pull request | Holds |
| --- | --- |
| First | This amendment; the tool with its tests; the walker rule; the eval hash exclusion; the ignore line |
| Second | The reference; the `checkpoint` step; the `graduate` pass; the first harvest's readings in the field notes; and the first pass's own change: the first eval suite for `checkpoint`, its trigger cases rewritten from the owner's real phrasings. The change named here before the asks were read in full was trigger cases for `user-value` and `free-play`; the owner's asks for those two turned out to be stacked step-back and compaction requests, not moments their descriptions should match, and they feed the fifth row instead |
| Third | A reader for Codex session records, writing the same lines |
| Fourth | The adapter change the owner ruled on: the adapters on both surfaces (`.claude/skills` for Claude Code, `.agents/skills` for Codex) generated with the canonical body inside them, and the matching changes to PDR-009 and PDR-051 put to him for approval. Its test is the second row of the hand-pass table reading zero for every skill whose method is in its own file; a skill whose method is in a file it links to still needs that read, which `skills-within-the-standard` cures. The earlier conservation clauses of this plan that hold adapters byte-identical speak of the pointer adapters of their date |
| Fifth | Two compositions as drafts, not for acceptance: the step-back review and the preparation for compaction or handoff. Each is written so that it does not depend on the session invoking a second layer of skills, which the owner has seen fail, and each comes with evals that show whether every member's text was read. Acceptance waits on that proof |

Outside this work: a hook, by the owner's ruling; records from Cursor or
Gemini, which held no session in this repository in the month measured
and whose files were removed by the change that narrowed the Practice to
Claude Code and Codex;
evals for the other skills that have none, beyond cases a pass yields;
sub-agent definitions and rules, which can take the same loop later.

A pass runs the evals of each skill it changed. No spend mark stands
between a pass and its eval runs: the mark of 20 US dollars this lane
worked to was a session's invention, and the owner has removed it. What
governs a run is the fleet rule: a warrant, a measured estimate, tiers,
and a design review where the run is large.

| Acceptance | Proof |
| --- | --- |
| A harvest over recorded sessions writes lines that match a count made by another method | `repo-safe`: the tool's tests over fixture records; and a dry run compared with the hand pass above on the same day, recorded in the first pull request. The two share an author and a reading of the record format, so agreement shows the port is faithful, not that the reading is right |
| Running the harvest twice adds nothing the second time | `repo-safe`: test |
| A log in a skill folder, or left by a renamed skill, breaks no existing check | `repo-safe`: walker and eval-hash tests; `skills:check` run with a sample log in place |
| No log line reaches a tracked file or an adapter | `repo-safe`: the ignore check in the tool's tests; the generator's allowlist |
| A session can follow the `checkpoint` step and the `graduate` pass from the files alone | One fresh-context trial run of each by a sub-agent, reported in the second pull request |
| The loop changes something | The first pass ends in a change or an eval case that names the log line or field note it came from, in the second pull request |

## Why this shape (first principles, not cowpath)

The estate ratified the machinery already: ADR-221 §6 (concepts as
front-matter annotations, one referent one home, seed vocabulary
adopted not invented), PDR-134 (strata + direction law + concept
lifecycle), PDR-009/051 (kind is a Layer-1 canonical property;
activation is a Layer-2 adapter property). A standalone skills
taxonomy beside that machinery would be the invented parallel scheme
ADR-221 forbids. The tree is GEOGRAPHY, not anatomy: the dependency
study found the estate's core is a mutually-referential organism of
~12 skills spanning several concerns — summons edges are free to
cross groups, so no grouping can or should mirror the runtime graph.
Flat projections decouple runtime naming from canonical geography,
keeping the cost of re-cutting the tree near zero (cost of change is
a core owner value).

## Workstreams

0. **WS0 — deep reflection: RESOLVED.** The structure question is
   owner-ruled (§The ratified structure). The exploration report and
   working record remain the evidence base; the annotation-scheme
   residue (kind/intent vocabulary, homonymy handling) is exactly
   WS1–WS3's content and continues there. No further WS0 sittings.
1. **WS1 — Vocabulary mint (concepts-first).** KIND (six values +
   collaboration-protocol from the rules corpus; primary/secondary
   hybrid convention; `platform-binding` deliberately excluded — the
   stratum axis carries portability) and INTENT (seven families)
   enter the concept scheme as `candidate` concepts with authored
   definitions; the EIGHT CONCERN NAMES above enter the same way;
   STRATUM adopts PDR-134 verbatim, no new nodes. The
   `classification: active|passive` frontmatter field is retired in
   the same change (its honest content becomes the
   `standing-invariant` kind).
2. **WS2 — Skills corpus annotation.** Front-matter concept keys on
   each SKILL-CANONICAL.md — including `concern` (primary, must agree
   with tree position) — seeded from the report's per-skill table,
   each classification re-judged against the body at annotation time
   (the report is a draft, not an oracle). Hybrid seams marked at the
   section level where a canonical genuinely splits strata
   (pr-lifecycle). THE REMAINING OWNER GATE fires here: the annotated
   corpus is the visible surface the owner ratifies.
3. **WS3 — Rules and subagents annotation.** Concern/kind/stratum/
   intent keys on the 119 rule canonicals (always-on/trigger-loaded
   stays untouched as the activation axis) and the subagent
   templates/components (the three-layer format README stays
   untouched as format architecture). Annotations only, per ruling 4.
4. **WS4 — Derived projections + validators (post-gate only).** The
   skills index, RULES_INDEX's classification columns, and the
   composition map regenerate from annotations; ADR-221's seeded
   checks extend to: every concept key resolves; grounding references
   obey the strata direction law; derived indexes reject hand edits;
   NO canonical deeper than `<concern>/<skill>/`; tree position
   agrees with the declared primary concern. Summons cycles are
   exempt by design — the two-graph invariant is the check's core.
   **Amendment (2026-08-09, owner-linked spec):** the validator set
   additionally runs the agentskills.io reference validator
   (`skills-ref validate`) over every generated projection. Spec read
   first-hand 2026-08-09: `name` + `description` required (name
   lowercase-hyphen, no leading/trailing/consecutive hyphens, ≤64
   chars, must equal the directory name; description ≤1024);
   optional `license`/`compatibility`/`metadata`/`allowed-tools`;
   SKILL.md under 500 lines recommended. Sampled projections conform
   (oak-commit, oak-parallax-frame). The canonical files' top-level
   `classification:` key stays internal to SKILL-CANONICAL.md (not a
   spec artifact); publishing canonicals as spec skills would move it
   under `metadata:`.
5. **WS5 — Named cures from the exploration's tension list.** (a)
   Lift the portable core of pr-lifecycle's review-round state
   machine to a practice-stratum pattern cited by proportionality and
   concept-exploration (cures the grounding inversion); (b) re-home
   cricket's experiment-record (binding-tally authority) beside the
   tally with the skill keeping method + pointer; (c) regenerate and
   re-scope skill-composition.md as a derived view, its two
   composition rules preserved as ratified doctrine; (d) the
   Oak-vs-external boundary (owner aside, 2026-08-02): no third-party
   skills in `.agent/skills` — externals enter only via the
   external-skill class in `.agents/skills` (lock-pinned, vendored)
   so upstream keeps the maintenance burden; the cure is a rule
   naming the boundary plus a validator refusing third-party landings
   in core.
6. **WS6 — #731 reconciliation (determinate target).** Keep #731's
   valuable substance: family-aware discovery's tests, the duplicate
   refusal, the flat adapter projections (which already match ruling
   1's projection half), and the nine Parallax adapters. Retire the
   family-bundle walker shape in favour of the single
   `<concern>/<skill>/` shape with one optional concern tier
   (replace-don't-bridge; flat/nested coexistence is transitional
   only). Parallax lands as `cognition/parallax-*` namespaced
   members; shared assets re-home per §Family mechanics. The four
   original review legs continue inside this workstream: link audit,
   RPIF consistency review, relationship map to the cognitive skills,
   and mechanics (frontmatter reconciliation; the Python-tools
   scoping ruling vs source-is-typescript-esm-only; the family
   eval-suite convention as a candidate general mechanism). Whether
   #731 is re-cut or superseded by a fresh PR is the seat's call at
   pickup; either way #731 closes-or-merges with its machinery
   preserved and its branch state reconciled against a main that has
   moved ~477 commits.
   **Execution note (2026-08-09, Director-executor rulings at pickup,
   grounded in the pre-execution code-expert review):** (a) the true
   starting state differs from this section's authoring-time premise —
   main ALREADY holds the full 110-file bundle at
   `.agent/skills/cognition/parallax/` (landed `6cba5ca56`/`5fa0b2a0a`)
   with NO adapters, so its nine canonicals are unsummonable and the
   adapter checker's `--check` mode is blind to the gap (it discards
   the discovery `skipped` list); the reconcile therefore includes the
   checker fix, landed test-first. (b) Target CONFIRMED as this
   section's words: `cognition/<member>` — a one-tier collapse; the
   acceptance clause's "flat members" contrasts with the bundle shape,
   not the concern tier. (c) The §Family mechanics defaults FAILED
   their own pickup-verification clause (`.agent/reference/` demands a
   PDR-032 owner-vet ceremony for a 35-file promotion;
   `.agent/evaluations/` is scoped to search-quality experiments) —
   family-shared assets home instead under the root member
   (`cognition/parallax/references|evaluations|scripts/`), member-local
   by convention. (d) The Python files stay Python: the
   `source-is-typescript-esm-only` rule's own line 44 permits
   occasional Python alongside shell, so no ports; the four
   member-local validators move intact, `validate_bundle.py` retires
   with the bundle after a dependency read, `render_graph.py` + test
   re-home as root-member scripts. (e) The Depth acceptance bullet's
   companion claim "regenerated adapters byte-identical" is
   UNSATISFIABLE for any canonical move while adapter bodies embed the
   source path — WS6 proves conservation as: adapter directory names +
   frontmatter byte-identical, the body pointer line's change IS the
   move (single-line diff across all 18 adapters, both vendor
   surfaces), all other skills' adapters byte-identical. WS7 must
   amend either the clause or the adapter template before its first
   move. (f) **COMPLETED 2026-08-09: PR #731 MERGED `1356579ca`**
   (grant `86E976CA`) at the owner's dismiss-via-bot card word on the
   stale Aug-3 review; conservation proofs held exactly; head branch
   deleted. WS7 is now routable.
7. **WS7 — Estate migration.** One PR per concern group moving the
   flat canonicals into their concern, each proven conservation-clean
   per the WS6-proven instrument (clause amended 2026-08-09,
   discharging note (e); amended again 2026-09-04 for wave 1: the three
   mechanical groups — change-custody, planning, orientation — land in
   ONE PR of three atomic commits, the shape the 2026-08-17
   pre-execution review chose because concurrent group PRs conflict at
   hunk level in `practice-bootstrap.md` and on one `practice-index.md`
   row, and sequential PRs would serialise on those same hunks for no
   review benefit; the per-group proof obligations below hold per
   commit, and later groups return to one PR each): adapter directory names + frontmatter
   byte-identical, the moved group's adapter bodies differing ONLY in
   the canonical-pointer line, every other skill's adapters
   byte-identical; plus `portability:check` green, full gates green.
   Placement judgment calls (†) are re-judged in each group's PR. The
   transitional flat/nested coexistence ends when the last flat
   canonical moves. Executor (owner card 2026-08-09): Director-run
   subagent implementers at the Director seat, expert-reviewed,
   landing via normal PRs.

## Acceptance (falsifiable)

- Depth: no canonical path deeper than `<concern>/<skill>/` —
  mechanical check, green after WS7 (and enforced from WS4 on).
- Twin-surface agreement: declared primary concern and tree position
  never disagree once WS4's validator lands; the validator proves
  itself by catching a deliberately mis-homed fixture.
- The Parallax family lands as namespaced flat members with NO new
  tree shape — the extensibility proof under the ratified rules.
- Fewer than ~20% of skills provoke placement debate; breach re-cuts
  the concern vocabulary rather than accumulating exceptions.
- Every canonical move preserves runtime summons names and adapter
  contracts: adapter directory names + frontmatter byte-identical,
  body diffs confined to the moved skills' canonical-pointer lines,
  all other adapters byte-identical (amended 2026-08-09 from
  "regenerated adapters byte-identical" — unsatisfiable while adapter
  bodies embed the source path, WS6 note (e)).
- Every index consumer-visible after WS4 is generated; a hand edit to
  a derived index fails a check.
- The grounding-direction check finds the two known inversions
  (proportionality, concept-exploration) before WS5 cures them, and
  zero after.
- Functional conservation (owner word 2026-08-02): every current
  lever behaviour — skill summons, always-applied rule loading,
  subagent dispatch, adapter generation, vendored-external operation
  — is preserved, or its change is owner-ruled; simplification never
  subtracts capability silently.

## Delivery

Structure ratified 2026-08-08 (frontmatter); the WS2 annotated-corpus
gate remains the plan's one owner gate. Execution seat: OPEN — the
owner declined resuming the previously pre-warmed Skills seat
(2026-08-08 word); a fresh owner-launched seat picks up the standing
reconcile route (comms event 1ce7086b, as amended by this
ratification). Sequencing: WS6 first (it unblocks the ledgered #731
disposition and lands the walker), WS7 groups in any order after,
WS1–WS4 as their own single-story PRs with WS2 carrying the owner
gate, WS5 cures independently schedulable. Single-story PRs
throughout at PDR-132 budgets. No ticket while the Linear embargo
stands (to 2026-08-10 08:00 London; mint-at-pickup owner-waived per
the standing ruling, recorded here as the affected artifact's stamp).

## Out of scope

- Designing the Parallax family's content (owner research; it is this
  plan's extensibility TEST, not its content).
- Any change to rule substance, skill substance, or subagent
  behaviour beyond the named WS5 cures — classification annotates,
  never rewrites.
- Any runtime naming change: vendor projections stay flat and leaf
  ids stable; a summons that works today works identically after
  every workstream.
- Cross-estate portability packaging (practice-core export) — the
  stratum annotations make that legible later; packaging is its own
  plan. (The apparent rhyme between concern groups and export
  boundaries is a noted association, not a design input — portability
  is the stratum axis's job.)
- Skills outside the Practice corpus: every workstream's quantifier ranges
  over `.agent/skills` only (the owner, 2026-08-17, direct to the Director,
  verbatim: "ONLY about `.agent/skills` and not at all about
  `plugins/oak-open-curriculum`").

## Review dispositions

One dated row per routed finding (PDR-140 ledger surface).

| Date | Source | Finding | Routing |
| --- | --- | --- | --- |
| 2026-09-03 | Owner card (the MCP-673 implementing session) | The WS2 annotated corpus, presented for ratification | Ratified — owner verbatim: "Ratify the annotated corpus"; WS4's validators are unblocked; the gate row is removed |
| 2026-09-09 | The dedicated consolidation (two seats' free-play seeds, 2026-09-07 and 2026-09-09) | The rules tier's three adapters and its index row are hand-carried while the skills tier's adapters are generated; a new rule is four files plus an index row, and the portability validator refused a push for the two pieces a seat had not authored (2026-09-09). Sibling seed: `RULES_INDEX.md` generated from rule frontmatter, since the index classification test already encodes its invariants (the widest-cell, em-dash and trigger-vocabulary classes) | Routed here as a candidate WS9 (WS8 is the supporting-directories workstream above), not started: a rules-adapter generator on the skills generator's pattern, so a rule is one canonical file and `portability:check` proves nothing is hand-carried; the index generator rides the same unit. Falsifier: the generator's projections differ from the hand-carried adapters for any live rule, or the index test's invariants cannot be derived from frontmatter |
| 2026-11-16 | A read of the plans on skills, rules and sub-agents together, 2026-11-16 | The later delivery node `rules-and-skills-system-design` overlaps WS4 and WS8, and neither node named the other. That node holds a description to 256 characters, where WS4's amendment of 2026-08-09 checks the specification's 1,024. The row above records a rule-adapter generator as not started; one has existed since 2026-09-28 | Recorded for the pickup read. No workstream is changed and no order of work is set |
