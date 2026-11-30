---
id: consolidation-findings-made-true
node_type: delivery
name: "Seven findings of the November consolidation are made true"
overview: "Seven things the consolidation of 2026-11-28 to 2026-11-30 found false, missing or unapplied are corrected in the records, the skill standard, one decision record and one validator."
status: archived
ratified_by: "Jim Cresswell"
ratified_date: 2026-11-30
ratified_where: "The owner, 2026-11-30, in native chat with the seat Leopard seeks Whisper (89d5c1): his answer 'Ratify the scope now' for items 1, 2, 3, 4, 6, 10 and 12, and then his approval of this node as written, after three changes to that scope were put back to him. The question, the answers and the size of each item as shown are in the thread record continuity-memory-and-knowledge-flow, section State."
serves: planning-and-intent-estate
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-11-30
---

# Seven findings of the November consolidation are made true

## Disposition (archived 2026-11-30)

Done in pull requests 1116 to 1122 on 2026-11-30, the day the owner ratified it. The text
below this section is the plan as he ratified it. Three parts of it did not happen as
written, and each is marked where it stands: the copy to a second repository (mechanism 8,
criterion 8, todo 6, and every other mention of a sibling estate), the closing step
(mechanism 9, todo 7), and the proof of criterion 7.

How each finding ended:

| Item | Ended as | Pull requests |
| --- | --- | --- |
| 1 | The status line sketch says what a clear, a resume and a compaction do to a session's file | 1116, with five passages corrected in 1121 |
| 2 | The validation directive's host bindings say every Practice skill has evals | 1119 |
| 3 | The two eval files load, and the build holds each skill's eval file and trigger file to the runner's readers | 1119 |
| 4 | The rows and the records are written | 1116, 1122 |
| 6 | ADR-187 is amended: no route to the vendor is opened | 1117 |
| 10 | The six additions are decided and the patch is deleted | 1118, with one applied sentence corrected in 1121 |
| 12 | `consolidate-until-done` says one thing at each listed pair | 1120 |

How each criterion ended:

1. Proven, by the validator's tests and its run over the skills (pull request 1119).
2. The documentation read was taken after the merge and is recorded on pull request 1116.
   It found five overstatements, cured in pull request 1121.
3. Two readers given the directive alone answered that a skill must have evals. Recorded on
   pull request 1119.
4. The owner's word is recorded on pull request 1117 before its merge: "merge our open PRs
   then stop". No statement from him about the amended text is recorded.
5. The documentation read was taken after the merge and is recorded on pull request 1118.
   It agreed with the decisions but for one part of the sixth addition, which friction F-235
   holds, and it found the remedy of one applied sentence wrong, cured in pull request 1121.
6. One fresh read was taken and its findings cured, with no second read. Recorded on pull
   request 1120.
7. Not proven as written. The ledger holds rows for pull requests 1113, 1115 and 1116 to
   1121, and the thread record holds what mechanism 4 lists. No row is written for pull
   request 1122 or for the one that archived this node, and the reviewer's read the
   criterion names was not taken. That is the seat's decision: a row for a pull request that
   holds only records calibrates nothing, and with no coordination branch the last row
   always needs one more pull request.
8. Withdrawn, with mechanism 8 and todo 6. The owner, 2026-11-30, in native chat: "There is
   no "sibling estate", that is utterly outdated guidance". Nothing was copied to another
   repository.

Two things the seat got wrong, and what the owner said of each that day.

- **The check on a skill's trigger file is not in the plan below.** The seat added it after
  a code review named the gap, with no check of the review's claim on record, and recorded
  it as the review's doing. The owner: "Code reviews don't have any power. They are suggestions to
  be critically analysed and considered, they do not have agency." Asked to decide it on its
  merits, the seat read the runner and kept the check. The runner reads a skill's
  `evals.json` and `trigger-validation.json` in one load and fails the load when either is
  malformed, and 14 of the 16 skills with evals have the second file. A check of the first
  file alone would leave the build passing a suite the runner cannot load, which is item 3.
- **The closing step was the seat's answer to a Copilot finding on pull request 1116.** It
  put the archiving of this node after the copy to a second repository, with a count of
  differing files and further ledger rows. The owner, of that step as the seat reported it:
  "it sounds like ceremony and machinery rather than real value". With the copy withdrawn,
  what was left of it is this archiving.

## The plan as ratified

The owner closed the dedicated consolidation on 2026-11-30 and disposed of the fourteen
items it left. The item numbers below are that list's, which the thread record holds.

## Goal

Each of seven things the consolidation found false, missing or unapplied is true, present or
decided, and no record says a decision is waiting that the owner has made.

## The problem

| Item | What is false, missing or unapplied |
| --- | --- |
| 1 | The sketch `statusline-saves-account-allowance` names a session's file by its seed and says nothing of a clear. The owner, 2026-11-30: "session IDs change after a clear, they do not change after a resume" |
| 2 | `author-skills` says every Practice skill is to have evals. `validation-strategy.md` gives the Light tier's floor as "evals optional", and its §What is not eval-shaped says some capability takes no forced evals. A reader of the directive alone concludes a skill need not have them |
| 3 | The eval files of `design-system-usage` and `ui-visual-design` hold a top-level `metadata` object that the runner's strict reader refuses. The form validator parses JSON only, so the build passes a file the runner cannot load |
| 4 | Pull requests 1113 and 1115 have no review-cost rows, no continuity entry names the two sketches, and the thread record says of items the owner has disposed of that they are "named to the owner, who decides" |
| 6 | ADR-187 assigns the owner an action, to open a route to the vendor, and says its absence "SHALL be surfaced" under a section of the continuity index that is gone, at a quarterly sweep no record schedules. The owner, 2026-11-30: "No route, none wanted" |
| 10 | The patch `lane-doctrine.patch` of the September consolidation was never applied: six additions to a pattern file, PDR-063, three rules and the `commit` skill, 32 lines. `git apply --check` refuses it on two files |
| 12 | `consolidate-until-done` holds the contradictions the thread record lists: four named pairs and seven smaller ones |

Who it costs: a seat that follows a record, a standard or a skill and is told two things, or
told to wait for a decision already made; a seat that runs a skill's evals and cannot load
them; and the owner, who is asked again.

## User groups and value

- **A seat following the standard or a record** is told one thing in each place.
- **A seat running skill evals** can load each skill's suite, and the build refuses a file
  the runner would refuse.
- **The implementer of the status line sketch** knows what a clear, a resume and a
  compaction do to the session's file.
- **The owner** finds no decision he has made still recorded as waiting.
- **Seats of the sibling estate** get the same corrected text.

## Mechanism

1. **Item 1, the status line sketch.** Its mechanism gains what a clear, a resume and a
   compaction do: a clear gives a new session id; a resume and a compaction keep it (the
   second observed by the seat on 2026-11-30). Its criterion 7 gains one observation of a
   clear: the seed and the file's path before and after, and that the file the shell's
   variable then names has a `written_at` that advances. It states what is not known: the
   adapter that names the file and the hook that exports the variable each take a variable
   already set before the harness's id, so a clear may or may not change the file's name.
   The per-user memory entry that holds the owner's fact is retired.
2. **Item 2, the evals bar.** One sentence in `validation-strategy.md` §This host's
   bindings: in OCE every Practice skill carries evals, by the owner's word of 2026-08-17,
   and §What is not eval-shaped speaks of capability that is not a skill. The shared text
   does not change. If the reader of criterion 3 cannot answer from the directive alone, the
   item stops and returns to the owner as a change to shared text. `author-skills` §Evals
   and the header of `validate-skill-form-evals.ts`, which gives that passage as the reason
   no skill must have evals, are trued in the same pull request.
3. **Item 3, the eval files.** Tests first. The whole of each `metadata` object moves,
   unchanged, to a `metadata.json` in the same `evals` folder, and the object leaves the
   eval file. It is data about the suite and sits beside it as the trigger file does; a
   skill folder takes no auxiliary document such as a `README.md` (`author-skills`). The
   form validator applies the runner's reader, `parseSkillEvalsFixture`, in place of a JSON
   parse, so one schema decides. No dependency rule forbids the import. The reader stays
   strict.
4. **Item 4, the records.** Rows for 1113 and 1115 from `agent-tools review-cost survey`. A
   continuity line for each of the two sketches. In the thread record's State: the
   fourteen items in one line each, the owner's decision on each, the two questions and
   answers of the dialog, his sentence on a clear and a resume, and the size of each item of
   this node as shown to him. Item 9 is recorded as the seat's proposal, on which he has not
   spoken. The last pull request, the close, carries the rows of those before it, the
   carry's among them. Its own row is written in its last push before the merge, counts
   that push, and says that anything posted after the merge is not in it.
5. **Item 6, ADR-187.** By owner direction, which is the ADR's change authority. Ten
   changes, in one pull request of its own:
   1. §Platform-engagement vehicle: no route to the vendor is opened. C2 and C5 stay adopted
      and deferred, and each becomes operative only if the platform ships what its trigger
      names. No one pursues them and no one is assigned to watch. The action and the
      recurring-surfacing clause are withdrawn. The risk the section named, a deferral
      tolerated without end, is stated as accepted by the owner.
   2. §Operative-state distinction: C4 is the standing contract.
   3. §Multi-part handshake framing: it keeps that C2 and C5 are a sequenced pair and that a
      different offer is judged on its merits, and loses the engagement track.
   4. Trigger A loses "OR explicitly declines the engagement".
   5. Trigger E: "active engagement-track intervention" becomes whether a route is opened
      after all.
   6. The C5 reserve: the broadcast "to the engagement-vehicle inbox" becomes a matter
      drafted with C5's ratification.
   7. Change authority: an amendment on a platform response is co-authored with the owner.
   8. What this gains: the line on the engagement action goes.
   9. What this costs: with no route, C2 and C5 may never arrive and C4's cost in the
      owner's time is then permanent; triggers D and E remain its guard.
   10. The status line and the index entry gain "amended 2026-11-30"; the index entry's
       phrase on the owner's action goes. The paragraph in the continuity index goes.

   The ADR cites the owner's direction and no plan.
6. **Item 10, the September patch.** Each of the six additions is read once against its
   file as it now stands, and gets a recorded decision: applied by hand, already covered,
   superseded, or closed with its reason. One applied is restated as a current requirement,
   with no dated incident. The decisions are a table in the pull request. The patch is then
   deleted, and the one live passage that cites it, in the thread record, is trued.
7. **Item 12, `consolidate-until-done`.** Each of the eleven listed pairs is located, or
   recorded as already gone, and decided: by the owner's standing words where they speak and
   by the decision lenses where they do not. The skill is changed to say one thing and stays
   under 500 lines. Then one read by a reader who wrote none of it, given the file alone:
   first the eleven as questions, then a free read. A contradiction it finds that a seat
   would act on is cured in the same round. Any other finding is recorded as read and left,
   with its reason. There is no second read.
8. **The sibling estate.** The skills, rules, directive and decision record above are of
   the kinds the two estates share. Before the first is edited, the shared-path measure is
   taken, and it names which of them are at the same path in the sibling Practice estate.
   After the fifth pull request merges, one pull request in the sibling estate carries those
   files, cut from the merged text, by that estate's own join ceremony. The measure is
   taken again after the carry merges, and both are stated in the close.
   *Withdrawn on 2026-11-30: §Disposition.*
9. **The close.** A plan completes when its criteria are proven, and criterion 8 is proven
   only after the carry. So the node is archived last, in a pull request of its own that
   holds the closing measure and the rows.
   *Cut on 2026-11-30 to the archiving alone: §Disposition.*

## Acceptance criteria (each with a proof)

1. Each skill's `evals/evals.json` loads in the runner's reader, and the build refuses one
   that does not. `repo-safe`: a unit test of the form validator with a fixture the reader
   refuses, and `pnpm repo-validators:check` over the estate.
2. The status line sketch states what a clear, a resume and a compaction do, and its
   criterion 7 holds the observation after a clear. `owner-held`, because a read is not a
   test: the documentation reviewer's read, recorded on the pull request.
3. A reader given `validation-strategy.md` alone answers that a Practice skill in OCE must
   have evals. `owner-held`: the read, recorded on the pull request.
4. ADR-187 assigns no action that is closed, names no place that does not exist, and says
   what the owner directed. `owner-held`: the owner reads the amended ADR, and his word is
   recorded on the pull request before it merges.
5. Each of the six September additions has a recorded decision, and each one applied is in
   its file as a current requirement. `owner-held`: the pull request's table, checked by the
   documentation reviewer.
6. A reader who wrote none of it, given `consolidate-until-done` alone and asked each of
   the eleven as a question, finds none. `owner-held`: the read, and each finding with what
   was done about it, recorded on the pull request.
7. The ledger holds a row for 1113, for 1115 and for each pull request of this node, and
   the thread record holds what mechanism 4 lists. `owner-held`: the reviewer's read,
   recorded on the last pull request.
   *Not proven as written: §Disposition.*
8. After the carry, neither the number of differing shared files nor the differing lines is
   above the open, and at least one is below it. `owner-held`, because it is a measure over
   two repositories: the seat runs the script and records both measurements on the last
   pull request.
   *Withdrawn on 2026-11-30: §Disposition.*

## Todos

Each stays within the default budget of two review rounds. Each that carries prose declares
the intake contract at open.

1. **Plans and records.** This node, the sketch `skill-standard-remaining-checks`, item 1
   and item 4.
2. **ADR-187.** Item 6, alone.
3. **The September additions.** Item 10.
4. **The eval files, the validator and the evals bar.** Items 3 and 2, so that
   `author-skills` §Evals is edited once. Read by the code and test reviewers.
5. **The skill.** Item 12.
6. **The carry.** One pull request in the sibling estate.
   *Withdrawn on 2026-11-30: §Disposition.*
7. **The close.** The closing measure, the rows for the pull requests before it, and this
   node archived as complete. Records only.
   *Cut on 2026-11-30 to the archiving alone: §Disposition.*

The first is first because the others cite the node. The second, third and fourth run side
by side. The sixth follows the fifth's merge, because it carries that skill too. The seventh
is last because the carry proves criterion 8.

## Out of scope

- Item 11, the three checks the skill standard lacks. It has its own node, a sketch.
- Item 5, ratifying the status line sketch: the owner left it a sketch.
- Items 7, 8, 13 and 14, which the owner left paused: a verdict on gate-script names that
  waits for his ratification; six unmerged branches; two lists of owed work in a paused
  record; four decisions of September not checked.
- Item 9, seven product defects of the September syncs, on which he has not spoken.
- Building anything of the status line sketch.
- The seven family suites under `cognition/parallax/evaluations/`, which hold a `metadata`
  object too and which neither the runner nor the validator reads.
- Any change to `consolidate-until-done` beyond the listed pairs and what the one read
  finds.
- Evals for any skill, and any change to the directive's shared text.
- Carrying to the sibling estate anything this node did not change, beyond what the same
  files already hold.

## First-principles check

- **Shape.** The one test proves what the form validator returns for an eval file the
  runner's reader refuses. It does not test the runner.
- **Landing path.** The validator and its test are in
  `agent-tools/src/validators/skill-form/`; the reader is in
  `agent-tools/src/skill-evals/fixture.ts`. A validator that runs in both estates is shown
  on the sibling's tree before it is called done, as the cross-estate rule asks.
- **Vendor literals.** None is taken on trust. What a clear does to a session id is the
  owner's word, and the sketch's added observation tests it.
- **Optionality.** One observable for each criterion. What is not observed is stated in
  item 1: what a clear does to the seed.
- **Record consumer.** The table of the six additions and the reader's findings are records
  in a pull request, read by its reviewer. The ledger rows are read by the seat that next
  calibrates the review-cost gate.
- **Rules tier.** `strict-validation-at-boundary` (the reader stays strict);
  `no-moving-targets-in-permanent-docs` (the ADR cites no plan);
  `knowledge-preservation-over-fitness-warnings` (the `metadata` knowledge is kept);
  `loop-exit-criteria-required` (one read, no second);
  `cross-estate-work-must-reduce-divergence` (mechanism 8).
