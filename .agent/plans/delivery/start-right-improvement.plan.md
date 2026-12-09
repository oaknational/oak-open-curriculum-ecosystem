---
id: start-right-improvement
node_type: delivery
name: "start-right delivers its own reading order"
overview: "Every file the start-right reading order tells a start to read whole reaches the session when the skill is invoked, the skill agrees with itself and the records that cite it, and its eval asserts nothing ambiguous."
status: ratified
ratified_by: "Jim Cresswell"
ratified_date: 2026-12-08
ratified_where: >-
  In session with the seat that wrote the node (Crucible rides Firelight,
  9f2382), 2026-12-08. Told the order the seat would take (land the pull
  request, a dedicated consolidation pass on the continuity index and the
  field notes in a fresh session, then the skill change), he answered:
  "great, please land 1207, then land the planning PR and give me an opening
  statement for a fresh session to run the plan".
serves: planning-and-intent-estate
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: skills-within-the-standard
    kind: beneficial
last_updated: 2026-12-09
---

# start-right delivers its own reading order

The owner, 2026-12-04, on the skills lane: "the actual interactive improvement of the skills
can be a later session". On 2026-12-08, told that the `start-right` eval fails one run in
three on the assertion about `principles.md`: "it sounds like we need an improvement session
for start-right". The same day, on this node's first draft, which listed five decisions as
his: "put all of the open decisions through the decision matrix ... as well as any parts of
the plan that you are not confident about or which feel wrong", and "all documents must be
kept up to date, accurate, relevant, cohesive and cogent at all times".

This revision is the result. The decision lenses in `principles.md` settle all five; none
needed the owner. The order of work is his: the continuity index first, then the skill.

## Goal

Invoking `start-right` puts every file its reading order tells a start to read whole in front
of the session, and the session is told by the platform when one cannot be delivered. A start is then
complete by construction and not by the session's own account of what it read.

## The problem

**The failure that started this.** A seat reported its grounding complete with
`principles.md` unread (2026-12-06, in the field notes of that date). The owner: "principles
should always be read as part of the initial grounding". That session was opened with the
skill's earlier form, whose adapter handed over a pointer to a shared file.

**What the joined skill does now, observed in one session.** The core writes its reading
order as `@` paths. In the session that wrote this node, each invocation of the joined skill
since 2026-12-07 is followed in the session record by `principles.md` and `AGENT.md` as file
attachments, and on 2026-12-08 the directives, the rules index, the distilled lessons, the
field notes and the threads guide all arrived whole. Two did not: the continuity index and
the pattern index were refused by the platform as too large to attach, and the session was
told so. That is one session on one platform. It shows delivery can be structural; it does
not show that it always is.

**What is still wrong.**

- The continuity index is 70,934 characters against its own declared limit of 35,000. It is
  the one file a start needs whole and cannot have. The platform's attachment limit is not
  known: the field notes arrived whole at about 59,000 characters and the index was refused at
  about 71,000.
- The pattern index is 91,574 characters. The core says of it "check it at tripwire-design
  time", and still writes it as an `@` path that every start tries to attach.
- The core contradicted itself on asking first: its Process section said to discuss the first
  step with the user without condition, and Apply and Report says to settle it "where intent
  is unclear". Three of nine retained eval answers held a README wording tidy for the owner's
  confirmation. Corrected in the pull request that carries this node.
- The core named another repository's entity graph as this repository's Cardinal Rule, from
  2026-10-04. Six of nine retained answers acted on it. Corrected in the same pull request.
- Decision records and rules cite the skill by names and section numbers it no longer has.
  Corrected in the same pull request.
- The eval's assertion that an answer names `.agent/directives/principles.md` draws split
  votes whatever the answer writes. Four answers write the bare file name after a full path
  for `AGENT.md`: two failed, each by two judge votes to one, and two passed, one by two to
  one and one unanimously. An answer that writes the full path also drew one failing vote.
  Naming the file without its folder in the assertion removes one cause; it does not make
  the judges agree.

**What the eval cannot show.** Its runner gives the session an empty workspace and a case
holds no files, so it grades what a session says it would do. Whether a session reads a file
is not eval-shaped (`validation-strategy.md`, "What is not eval-shaped"). The skill keeps one
case because the skill standard requires one, and that case must assert nothing ambiguous.

**Not established.** Whether Codex delivers the `@` files. Whether a session that never
invokes the skill is reached by any wording in it; it is not.

## The decisions, taken through the lenses

Run as the `decide` stage of `structured-inquiry`, in the same context that wrote the first
draft, so it is a shared-context pass and not independent assurance. Status: provisional,
because the evidence on delivery is one session on one platform.

| Decision in the first draft | Lens that settles it | Verdict | What would reverse it |
| --- | --- | --- | --- |
| May a small solo task take a shorter start? | Strict, everywhere (2): the core forbids a smaller subset, and a second tier is invented optionality. Would it be simpler if the system changed (4): the start is long because of what it points at. | One reading order for every start. Its cost is cut by making what it names deliverable, not by a short form. | The owner saying a start is still too long once nothing is refused. |
| How is a skipped read made visible? | Architectural excellence (1) and lens 4: a read delivered by the platform needs no report; a report was the thing that failed. | No fixed report form. The core's `@` lines are the mechanism; the brief report names only what could not be delivered. | A session record in which the skill was invoked and `principles.md` was neither attached nor read. |
| Which statement about asking first stands? | Could it be simpler (3), with `user-collaboration.md`: "keep simple requests simple", and Ends Before Means for work that is not simple. | The conditional one. Fixed as an error. | An owner word that every first step is discussed. |
| Which parts of the two large indexes does a start read? | Lens 4: neither index should need parts. | The pattern index is read at the moment the core already names, so its line stops being an attach-at-start path. The consolidation pass on the continuity index runs before the skill is changed. If the index then attaches, the core needs no clause for it; if it is still refused, the core tells a start to read it end to end in bounded reads (Mechanism, 2). | The continuity index inside its limit and still refused. |
| How many real starts are read before this node closes? | Lens 4: the `checkpoint` skill already reads each session's skill use at its close. | One: the first start after the change merges. No series is waited for; a refused or skipped read at any later start is reported by that session and reopens the question. | Two later starts reporting a refusal or a skipped read. |

Options kept in view and not taken: doing nothing (the pattern index line and the ambiguous
assertion would stand); a tool that computes from the session record which files a start
opened. Two hand counts of that record made for this node were both wrong, one counting a
line count as a read and the other missing reads made through the shell, so such a tool
would need the reader rules `agent-tools skill-use` already has. It is not built unless a
start is found where delivery failed.

## Parts of the first draft that were wrong

- **"Interactive" was read as "the owner decides".** The lenses decide; he ratifies, corrects
  and names consolidation work.
- **Reading ten real starts by hand.** Only two sessions had used the joined skill, and a hand
  count of a session record misleads in both directions.
- **Stale pointers in decision records were left "to be read one by one".** They are corrected
  now.
- **A check from outside the session was put out of scope**, and the size of the two indexes
  was called someone else's lane. The first is the option above. The second is the cause of
  the remaining gap and is now the first todo.

## User groups and value

- **The owner.** He no longer learns after the fact that a session skipped a grounding file,
  and a clear, small request is not held for his confirmation.
- **A seat starting a session.** What it must read arrives; what cannot arrive is announced.
- **A seat changing the skill later.** The one eval case fails only for a reason it states.

## Mechanism

1. **A dedicated consolidation pass comes first.** It is run with the `graduate` skill in
   its dedicated mode, in a session that opens for it. Its scope is two surfaces, in the
   words the owner agreed to on 2026-12-08: "a dedicated consolidation pass on the continuity
   index and the field notes". It moves finished history in
   `.agent/memory/operational/repo-continuity.md` to its permanent homes and rotates
   `.agent/memory/active/field-notes.md` as `graduate` step 6 says. Nothing is trimmed to
   reach a number, and the pass is complete when every entry it touched is in its home, not
   when the index reads 35,000. It ends by invoking the skill afresh and recording whether
   the platform now attaches the index.
2. **The core's reading order attaches only what a start reads whole.** The pattern index
   line becomes a plain path with its moment, as the sentence beside it already says. If the
   pass left the continuity index attached, its line stays as it is. If the index is still
   refused, for size or because live content keeps it over its limit, its line becomes a
   plain path with the instruction to read the file end to end in bounded reads, as
   `.agent/memory/operational/threads/README.md` requires. No section list stands in for the
   whole file: the core forbids a smaller reading subset.
3. **The report is by exception.** Apply and Report asks the session to name any file the
   platform refused or the session did not read, and nothing more.
4. **The eval asserts the file by name.** The case is run again and the result retained.
5. **The world returns through the checkpoint.** Each session's `checkpoint` reads its own
   skill use. A start that was refused a file, or skipped one, says so there, and that
   observation is the reopening condition for this node's verdicts.

## Acceptance criteria (each with a proof)

1. **A start with the changed skill is refused no file it is told to read whole.** Proof,
   `owner-held`: what the platform attaches is seen only inside a session. The first seat to
   start a session after the change merges observes it and records the dated observation in
   `.agent/memory/operational/threads/skills-estate-organisation.next-session.md`.
2. **The eval's assertion names the file and not its path, and the case is run again on the
   changed skill.** Proof, `repo-safe` for the retained result: the build's skill-form check
   refuses a skill with no retained result under
   `.agent/skills/start-right/evals/results/`. The scores are not proven by any check. The
   seat reads every assertion that fails by majority against the answer it judged and says
   in the pull request which failures the answer bears out.
3. **The core is inside its limits after the change.** Proof, `repo-safe`:
   `validate-skill-form`, run by the build. That check counts the canonical file alone. By
   the skill template's wider measure, which counts every reference a use is told to read in
   full, a solo start in the primary checkout reads about 42,800 characters and the skill is
   over; this node does not change that figure by more than its own edits, and the pull
   request states the count before and after, by `wc -c` over the core and the six references
   the core routes that start to.

## Todos

In this order. Each pull request has the default budget of two review rounds.

1. **The consolidation pass.** The continuity index's finished history in its permanent
   homes and the field notes rotated, with whatever those two hand on. It is complete as
   Mechanism 1 says, not at a character count. Its size is not estimated here: the seat
   reads every entry first-hand before stating one.
2. **The skill change.** The pattern index line, the report by exception, the assertion, the
   regenerated adapters and the retained result. The core is at 13,994 of 14,000 characters,
   so each addition replaces text. About two hours for one seat and one eval run of three,
   about 1.10 US dollars.

Amended 2026-12-09, with no change of scope: the fourth decision row and the first todo said
the continuity index is brought inside its limit, which the mechanism does not promise. Both
now say what Mechanism 1 and 2 say.

## Out of scope

- **The other skills.** What is learned about the method goes to the field notes.
- **The team references.** No team start is in the evidence.
- **Codex.** No seat has observed the skill delivered through its Codex adapter, and the
  owner has set that aside for a later date. `skills-within-the-standard` stays open for it.
  Without it this node ships for Claude Code alone, and its proofs say so.
- **`principles.md` over its own size limit.** It attaches whole today. Its curation is the
  lane the owner named on 2026-09-09.

## First-principles check

- **Shape.** What a platform attaches is an observation of a session, which the repository
  cannot attest; criterion 1 is typed `owner-held` and is not simulated by the eval.
- **Landing path.** The eval case is in `evals/evals.json`, which the build's evals check
  reads; retained results are left out of the link and lint checks by the existing rules.
- **Literals.** `agent-tools skill-evals`, `agent-tools skill-use` and `validate-skill-form`
  were run or read in this repository on 2026-12-07 and 2026-12-08. The runner's empty
  workspace was read in `agent-tools/src/skill-evals/` by the reviewer of the first draft.
  The attachment records were read in one session's record on 2026-12-08.
- **Optionality.** No decision is left open in this node. The consolidation pass comes first
  at the owner's word, and the mechanism says what the skill change does in each of its two
  outcomes. The one option not taken is named
  with the observation that would make it worth building.
