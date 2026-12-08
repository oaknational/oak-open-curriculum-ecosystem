---
id: start-right-improvement
node_type: delivery
name: "start-right improved from how sessions really start"
overview: "The owner and one seat read how sessions have really started, decide what a start is for, change the start-right skill to match, and check the change in real starts."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: planning-and-intent-estate
impact_areas:
  - practice-and-estate
tickets: []
depends_on:
  - plan: skills-within-the-standard
    kind: beneficial
last_updated: 2026-12-08
---

# start-right improved from how sessions really start

The owner, 2026-12-04, on the skills lane: "the actual interactive improvement of the skills
can be a later session". On 2026-12-08, told that the `start-right` eval fails one run in
three on the assertion about `principles.md`: "it sounds like we need an improvement session
for start-right". This node plans that session. It is interactive: the owner decides what an
improved start is, and the seat brings the evidence and makes the changes.

## Goal

A session that starts with `start-right` does what the owner decides a start is for, and
what it did not read is visible at the start. Two things are true that are not true now:

- a read the skill requires and the session skipped shows in the session's first message,
  where today the owner finds it later;
- a solo start on a small task costs what the owner decides it should cost.

## The problem

**What real starts show.** These are from sessions, not from the eval.

- A seat reported its grounding complete with `principles.md` unread (2026-12-06, recorded in
  the field notes of that date). The owner corrected it: "principles should always be read as
  part of the initial grounding". The skill lists the file. The report is free text, so the
  gap did not show.
- Two files the reading order names, the continuity index and the pattern index, are about
  71,000 and 92,000 characters. The core says to ground with bounded reads and searches. It
  does not say which parts of these two a start needs, so each start chooses.
- A solo start in the primary checkout is routed to the core and six references: about
  42,800 characters of skill text, before the six directives and the two indexes. The request
  that follows may be one sentence.
- Some starts never open the skill's text at all. The `skill-use` report of 2026-12-08 showed
  asks under the skill's earlier names followed by work with its text unopened in that
  stretch. No change to the skill's words reaches those starts; this node counts them and
  does not claim to cure them.

**What the eval shows, and what it cannot.** The one case asks a session to say what it would
do. The runner gives the session an empty workspace and places nothing in it, and a case holds
a prompt, an expected outcome and assertions, with no files. So the eval grades stated
intent. It cannot show whether a session reads anything.

Nine answers given with the skill are retained, from three results.

- The assertion that the answer names `.agent/directives/principles.md` failed in five of
  nine. In the first result (three answers, before the skill's three parts were joined) the
  answers do not name the file. In the later two results, four answers write the bare
  `principles.md` after a full path for `AGENT.md`: two passed and two failed, each by two
  judge votes to one. The same spelling passes and fails, so the assertion is ambiguous and
  the judges disagree on it.
- Six of nine answers plan to check whether the README is generated from
  `content/entities.json`, a file this repository does not have. The skill's core said so
  from 2026-10-04; that error is corrected in the pull request that carries this node.
- Three of nine make the claim or the first edit wait on the owner's answer to a question
  about scope, for a request to tidy one section of the README, and two more ask and carry
  on. The core's Process section says "Do not assume you know the initial step. Discuss with
  the user first", without condition; its Apply and Report section says to settle the first
  step with the user "where intent is unclear". The two disagree.
- Three runs of one case cannot tell two passes in three from three in three.

**The mechanism, as a hypothesis.** The core is a reading list at its size bound (13,935 of
14,000 characters). Under load the cheapest thing to drop is a long read, and nothing shows
the drop. More words in the list would not change that. What a small start is required to
read, and how a skipped read is made visible, can.

**Constraints.**

- The core is at its bound. Anything added replaces something.
- The skill serves a solo start, a team start, a resume after a compaction and a closing
  seat. A change for one must not cost another.
- The owner's standing word: principles are always read in the initial grounding.
- The core says its reading order is not replaced by a smaller subset, and asks for a brief
  report. A shorter small start, and any fixed form for the report, are the owner's to
  decide.

## User groups and value

- **The owner.** He stops finding out later what a session did not read, and stops waiting
  through a long start for a short request. He decides once what a start is for.
- **A seat starting a session.** It knows what it must read for the work in front of it,
  which parts of the two large indexes a start needs, and when it asks before acting.
- **A seat changing the skill later.** It has a case whose assertions are not ambiguous.

## Mechanism

1. **Read real starts first.** The seat reads the openings of real sessions from the session
   records the `skill-use` tool reads: which files were opened, by the record's own read
   calls, and what the first message to the owner said was read. Solo starts are the subject.
   Two Claude Code sessions have used the joined skill since 2026-12-06 and about fifteen
   used its earlier names; the seat reads the solo ones among the most recent, says how many
   that was, and brings the owner one table with its reading of it.
2. **The owner decides.** The decisions are listed below, each put to him with the evidence
   and the seat's verdict.
3. **Repair the eval for what it can show.** The path assertion accepts the file by name. One
   or two cases are added for the decisions that show as stated intent (what a small solo
   start reads; when it asks before acting). The unchanged skill, with the false passage
   already corrected, is run for a baseline before any rewording; the seat states the number
   of runs and why.
4. **Change the skill.** Only what the decisions and the evidence call for, within the size
   bound, with the adapters regenerated.
5. **Prove it.** The eval is run on the changed skill and read against the baseline. Then
   real starts after the change are read as in step 1.

The proof about reading is step 5's second half. The eval is evidence about stated intent
and nothing more.

## Decisions that are the owner's

1. Whether a small solo task may take a shorter start, and what its minimum is.
   `principles.md` stays in it by his standing word. The seat brings the present cost as
   counted above.
2. How a skipped read is made visible. The seat's verdict comes with the evidence of step 1;
   a status line for every file in every first message is one form and may be more ceremony
   than it is worth.
3. Which of the two statements about asking first stands. The seat's verdict: the conditional
   one, "where intent is unclear".
4. Which parts of the two large indexes a start reads.
5. How many real starts after the change are read before this node closes. Five clean starts
   hold the node open for a week or more and, from one known incident, show little.

## Acceptance criteria (each with a proof)

1. **No start read after the change reports a file as read that its record shows unopened,
   and none leaves `principles.md` unopened.** Proof, `owner-held`: the session records are
   on the owner's machine and not in the repository. A seat compares each first message with
   the read calls in that session's record, at his word, and records the dated observation in
   the lane's thread record. The number of starts is his decision 5.
2. **On the eval's assertions, the changed skill does at least as well as the baseline, and
   better on the assertions added for the owner's decisions.** No assertion turns on how a
   path is spelt. Proof, `repo-safe`: the two retained results under
   `.agent/skills/start-right/evals/results/`, written by `agent-tools skill-evals`. The build
   checks that a result is retained and does not read its scores; a seat reads them and
   states them in the pull request.
3. **The skill is inside its limits after the change.** Proof, `repo-safe`:
   `validate-skill-form`, run by the build.

## Todos

Each is one pull request, with the default budget of two review rounds.

1. **The instrument.** The corrected assertion, the added cases and the baseline result.
   Opens after step 2, since the cases follow the decisions.
2. **The change.** The skill's text, its regenerated adapters and the result of the changed
   skill. It also takes three items the skills lane left for this session, each read
   first-hand before it is touched:
   - in `thorough.md` and the core's table, "one gate at a time" beside the rule that gates
     are never run by hand, and a solo fast path without the three-read test;
   - the `README.md` line that orders the skill before `AGENT.md`;
   - mentions of `start-right` §0, §0.5 and §Roster in ADR-186, PDR-077 and three rules.
     Most speak of the skill as it was when the record was written and stay as written; one
     that sends a present reader to a section that is gone is re-pointed.

The observation of real starts is recorded on the thread record when it is made, with the
next change to the lane, and not in a pull request of its own.

**Size.** About an hour of reading by the seat, then one sitting with the owner of about an
hour. Two pull requests. Three runs of the one case cost about 1.10 US dollars with the skill
alone and 1.19 with both arms; a baseline and a second run over two or three cases come to
several times that.

## Out of scope

- **The other skills.** This node improves one. What is learned about the method goes to the
  field notes for whoever plans the next.
- **Making the continuity index and the pattern index smaller.** They belong to their own
  lanes. This node decides only how a start reads them.
- **The team references, beyond the three items named above.** No team start is in the
  evidence read for this node.
- **Codex.** No seat has observed the skill delivered through its Codex adapter, and the
  owner has set that aside for a later date. `skills-within-the-standard` stays open for it.
  Without it this node ships for Claude Code alone, and its proofs say so.
- **A new mechanism that checks a start from outside** (a hook, a validator on the first
  message). If the evidence asks for one, it is a separate node.

## First-principles check

- **Shape.** Whether a session read a file is an observation of sessions, which the
  repository cannot attest; criterion 1 is typed `owner-held` and is not simulated by the
  eval.
- **Landing path.** New eval cases go in `evals/evals.json`, which the build's evals check
  reads; retained results are left out of the link and lint checks by the existing rules.
- **Literals.** `agent-tools skill-evals`, `agent-tools skill-use` and `validate-skill-form`
  were run or read in this repository on 2026-12-07 and 2026-12-08. The runner's empty
  workspace and the case's fields were read in `agent-tools/src/skill-evals/` by the
  reviewer of this node.
- **Optionality.** The five decisions are named as the owner's and are not pre-decided here.
  The order of work is fixed: real starts, decisions, instrument, change, proof.
