---
id: statusline-saves-account-allowance
node_type: delivery
name: "The status line saves the account's allowance where a seat can read it"
overview: "Each session's status line saves the allowance figures the harness sends it to that session's own small file, and the guidance that tiers sub-agents tells a seat to read its file."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: agent-platform-citizenship
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-11-30
---

# The status line saves the account's allowance where a seat can read it

Future work. The owner, 2026-11-30, to the seat that wrote this node: "please plan the
statusline enhancement as future work, but do not start it yet". Nothing here is built. The
work starts at the owner's word, which is his ratification of this node, and nothing else
releases it.

## Goal

A seat that is about to choose the model for its sub-agents can read how much of the
account's allowance is used, and when each window resets, with one command.

## The problem

- **The gap.** On each refresh the harness passes the status line command a JSON object. For
  an account with an allowance it holds a `rate_limits` object with an entry for each
  window. The status line command is the one place this repository's code receives those
  figures. The adapter reads two windows from them, draws them as gauges, and writes them
  nowhere. A user's own status line script can save its input, but a session of this
  repository runs the tracked status line and not that script, so such a file is not
  written while only this repository's sessions work.
- **Who it costs.** A seat pricing a fan-out, which tiers its legs without knowing how much
  allowance is left. And the owner, who is then the only check on quota. His words in the
  rule `fleet-design-review-before-expensive-fleets`: "You can't start a suite of Fable
  instances like that … doing that burns quota too quickly".
- **The mechanism, as a hypothesis.** A seat that can read the figure, and must state it
  before a fan-out, will tier more cheaply when the allowance is nearly spent. This node
  makes the figure readable and stated. Whether seats then choose differently is not
  proven here.
- **The constraints.** The status line is a soft surface: nothing this adds may blank it or
  change what it draws. The payload also carries the session's id and local paths, which
  the adapter treats as sensitive: its payload log is off unless asked for, and owner-only.
  And many sessions run the same adapter at once, each given its own payload.

## User groups and value

- **A seat choosing a model for sub-agents** reads its own session's file and has the
  figures its own status line shows: the share of each window used and when it resets.
- **The owner** stops being the only reader of the gauge, and hears the figure before a
  fan-out. Claim boundary: the payload holds no figure for any one model, so the file
  answers "how much of the account's allowance is used" and not "how much is left for the
  most capable model". Where a choice needs a figure the file does not hold, the seat asks
  the owner.
- **Another user of this repository** gets the same small files on their own machine,
  holding allowance percentages and times and nothing else.

## Mechanism

1. **Each session saves its own figures.** On every run that renders, the adapter writes one
   file for its session: the two windows it already extracts, `five_hour` and `seven_day`,
   each present only if the payload carried it, each as `used_percentage` and `resets_at`,
   under one `rate_limits` key, with `written_at`, the time of the save. The payload's four
   numbers are each optional on their own, and what is saved for a window that carries one
   of its two and not the other is not decided here: the first todo decides it. Each save mirrors
   that session's payload and carries nothing forward from an earlier one, so the file
   holds what that session's gauges show. It is built from the four numbers
   `planStatuslineExecution` returns, so the payload is parsed once, as now. Nothing else
   in the payload is saved.
2. **Where.** `practice-statusline-allowance/<seed>.json` under the user's state home
   (`XDG_STATE_HOME`, or `.local/state` in the home directory), in a directory beside the
   frame counters' (`statusline-frame-store.ts`). The name is the session's resolved seed
   itself, unchanged, and a file is saved only for a seed of the harness's form: letters,
   digits, hyphens and underscores, at most 128 characters. The frame counters replace
   other characters, which lets two seeds share a name; here a seed outside the form saves
   nothing, so two sessions with different seeds never share a file and a seat finds its
   own by the seed as it stands. Two sessions that hold one seed, as two started with the
   same variable set would, share one. A clear gives the session a new id. A resume keeps
   the id, and so does a compaction, so each keeps its file. The owner, 2026-11-30: "session IDs change after a clear, they do not change
   after a resume". The compaction was observed in a session of this repository the same
   day. Where the seed is taken from the harness's id, a clear gives a new seed and a new
   file, and the old file stops being written and stays. Whether it is taken from that id
   after a clear is not known: step 6.
3. **What the saved data is.** Local and thrown away: never tracked, about 150 bytes for
   each session, rewritten on every refresh. A file stays after its session ends, as the
   frame counters do, and the directory can be deleted at any time: a live session writes
   its file again on its next refresh.
4. **A reader never sees half a file, and temporary files do not pile up.** The save
   writes a
   temporary file named for its session and its process, renames it over the session's
   file, and first removes any other temporary file of its own session. A file of another
   session is never touched: the names differ by session. Removing a temporary file that a
   second run of the same session still holds costs that run its rename and loses nothing,
   because the session saves again on its next refresh. A rename makes each write whole
   and does not order two runs: where a cancelled run finishes after a later one, the file
   holds the earlier payload, one update old, until the session's next refresh, which is
   at most ten seconds on this repository's setting. The save takes no lock to prevent
   that, because a lock is a way for a status line to hang. The store's seam is the frame
   store's, with rename, list and remove added. Neither temp-and-rename writer the
   repository has fits: `mcp-conformance/owner-only-write.ts` refuses a file that is not
   owner-only and refuses a platform without POSIX modes, and
   `collaboration-state/atomic-file.ts` is asynchronous and syncs to disk, where the status
   line's emit and bin are synchronous and this state is thrown away and rebuilt. So this is
   the frame store's write with a rename, and makes no claim of durability.
5. **The bar is never disturbed, and a failed save is visible to the reader.** The save is
   synchronous and never throws: a failure is discarded at the adapter, as the frame
   store's and the payload log's are. A seat sees a failing save as no file, or as a `written_at`
   that has stopped: the reading instruction treats a file older than ten minutes, which
   is sixty refreshes, as no figure.
6. **The reading instruction.** A short note in `.agent/claude-harness-integrations/`
   gives the command, which reads the file named by the session id the session-identity
   hook exports to shell tools (`PRACTICE_AGENT_SESSION_ID_CLAUDE`). The hook exports it
   only where the harness gives it an environment file (`CLAUDE_ENV_FILE`), and the note
   says what a seat without the variable does. It says when to read:
   before a fan-out, and at each pull request boundary. It says what to do: state the
   figures, or that there are none, in the fan-out's cost estimate or the report, and ask
   for any figure a choice needs that the file lacks, by the route the session's rules give
   for a question to the owner. And it says what counts as
   no figure: no file, an old `written_at`, an absent window. The passage "Tier every leg
   to its judgment weight" in `.agent/rules/fleet-design-review-before-expensive-fleets.md`
   gains one sentence that points a seat on that harness at the note. The tool's README
   section on the status line documents the file. Not known: what a clear does to the
   seed. The adapter that names the file and the hook that exports the variable each take
   a variable already set before the harness's id
   (`agent-tools/src/claude/statusline-identity-input.ts`, and `resolveSeed` in
   `agent-tools/src/claude/session-identity-hook.ts`). If both processes still hold the old
   value after a clear, the session keeps its old file, which goes on advancing. If the
   adapter takes the new id and the shell keeps the old value, the shell names a file that
   has stopped, and the seat reads no figure: a defect to cure in the hook before the note
   lands. Criterion 7 observes which happens.

Who touches a session's file: that session's status line runs, of which two can overlap
when a cancelled run finishes late, and that session's seat reading it.

What does not change: the tracked shims and the status line entry in `.claude/settings.json`.
A shim hands the harness's input to the built adapter and reads none of it.

## Where this differs from the request as relayed

The request reached this seat through another of the owner's sessions, which described the
step as: the tracked shim writes the JSON it receives, unchanged, to
`~/.claude/statusline-last.json` on each run, the path a user's own script may also write.
This node keeps the purpose and differs in three ways. The owner can overrule any of them
when he ratifies.

- **The adapter saves, not the shim.** The shim passes its input straight to the adapter
  and has no tests. No file under `.claude/` changes. The cost: the adapter runs only where
  `agent-tools` is built, so a session in a fresh worktree has no file until its build.
- **The two windows, not the whole payload.** The rest of the payload is the session's id,
  its paths and its cost, which the adapter treats as sensitive and no reader here needs.
  The cost: a window the vendor adds later reaches the file only when the adapter learns
  to read it, as its gauges would.
- **One file for each session, not one shared file.** Each session's payload carries the
  figures the harness last gave that session. One shared file holds whichever session ran
  last, and every session runs every ten seconds whether or not it has anything new, so a
  reader could not tell whose figures it held or how old they were. A seat's own session
  is the freshest source it has: it is in the middle of a turn. The cost: the command
  names the session, and a reader that is not a session of this repository has no file.

A user's own script, and the shared file it writes, are untouched and outside this work.

## Acceptance criteria (each with a proof)

1. After a run, the session's file holds exactly the windows its payload carried, in the
   closed shape, with the time of the save: both, one, or none. A payload that does not
   parse, or resolves no seed of the harness's form, saves nothing. `repo-safe`: an
   integration test of the save over an in-memory file system that reads the file's state
   afterwards, beside the code and modelled on
   `agent-tools/tests/claude/statusline-debug-log.integration.test.ts`.
2. A save for one session changes no file, and no temporary file, of another session.
   `repo-safe`: the same test, with a second session's file and temporary file in place.
3. Every state of the session's file a reader can observe during a save parses as the
   closed shape. `repo-safe`: an integration test whose file system exposes each state
   the destination passes through, so a writer that truncates in place fails it.
4. A temporary file an earlier run of the same session left is gone after the next save.
   `repo-safe`: the same file system.
5. With a file system that refuses every call, `emitStatusline` returns the same text as
   without the save, and throws nothing. `repo-safe`: an integration test through
   `emitStatusline` with the real save over the failing file system.
6. The path the adapter writes for a session seed is the documented one, and two seeds
   never share a path. `repo-safe`: a unit test of the pure path function: a literal path
   for a seed of the harness's form, and no path for a seed outside it. The README and
   the note are kept to that literal by review, and criterion 7 finds the real file
   through the variable.
7. In a session of this repository, in a built checkout, the session's file appears,
   holds only `rate_limits` and `written_at`, and its `written_at` advances within one
   refresh. `owner-held`, because it is the state of a running installation: a seat on the
   owner's machine reads its file twice a refresh apart at the owner's word and records
   the dated observation on the pull request of the first todo. No such file exists
   before the work, so the observation can fail. The seat then observes a clear in that
   session. It records the variable's value and the file's path before the clear and after
   it, and whether they differ, and reads that the file the variable names after the clear
   has a `written_at` that advances. That observation can fail too, and steps 2 and 6 say
   what each outcome is.
8. A reader given only the rule and the note is shown three cases and answers as follows:
   a file with a window at eighty percent, where it states that figure and its reset time
   in its estimate; no file, and a file an hour old, where for each it states in its
   estimate that it has no figure. Any other answer is a defect in the text. `owner-held`,
   because a read is not a test, validator or CI
   check: the seat that opens the second pull request commissions a reader who wrote
   neither text and records the answers and each correction on that pull request.

## Todos

Each declares the intake contract at open, because each carries prose, and stays within
the default budget of two review rounds.

1. **The save.** One pull request. Tests first: the closed shape and the path function
   (new, in `agent-tools/src/claude/`, with a unit test beside them); the per-session
   store (new, with its integration test beside it); `statusline-emit.ts` (a new injected
   dependency, called where the plan renders); `statusline-identity.ts` (the bin composes
   it); `fakeDeps()` and new cases in the existing emit test; and the status line section
   of `agent-tools/README.md`. About eight files. The ratified node
   `arc-colour-statusline` has a story that edits the same bin, which is an overlap to
   watch and no dependency.
2. **The reading instruction.** The note and the rule's sentence, written by the seat with
   the `author-rules` skill. The rule is at the same path in the sibling Practice estate,
   so the sentence and the note land in both estates in the same words
   (`cross-estate-work-must-reduce-divergence`): one pull request in each. The exchange
   register gains the row that carries the adapter's step to that estate. Until that
   estate's adapter saves, its seats find no file, which the note reads as no figure. On
   a machine where a per-user note already carries a reading instruction, that note is
   retired when the tracked note lands. If criterion 7's observation of a clear finds the
   shell naming a file that has stopped, the hook is cured first, in this todo, and the
   note lands after it.

The first is first because the second names a file that the first creates.

## Out of scope

- A figure for any one model. The payload holds none.
- A gateway's spend figures, which the vendor's page documents as a third entry, and which
  the adapter does not read.
- One account-wide file, and any reader that is not a session of this repository.
- A command in `agent-tools` that prints the allowance. One `jq` call reads the file, and a
  command earns its place when a second reader needs more than that.
- Removing the files of sessions that have ended, here or for the frame counters.
- Any change to what the bar draws, which the ratified node `arc-colour-statusline` owns.
- Recording or charting allowance over time.

## First-principles check

- **Shape.** Each test proves what this repository's adapter saves for a given payload. No
  test asserts that the harness sends `rate_limits`.
- **Landing path.** New tests sit beside the code they test, as the testing directive asks
  and as `agent-tools/src/claude/statusline-owner-jobs.unit.test.ts` does; the runner
  includes test files under both `src/` and `tests/`. The status line runs the built
  adapter (`agent-tools/dist/src/claude/statusline-identity.js`), so the save fires in a
  checkout only after its build, which is why criterion 7 names a built checkout. With no
  build the shim exits silently and no file is written.
- **Vendor literals.** Read on the vendor's status line page
  (`https://code.claude.com/docs/en/statusline`) on 2026-11-30: `rate_limits` appears for
  subscribers and behind a gateway that sets a spend limit, only after a session's first
  response; its windows are `five_hour`, `seven_day` and `spend_limit`, each of which may
  be absent; a window is dropped once its reset time passes; a command still running when
  the next update arrives is cancelled; no entry is specific to a model. Not on that page:
  how a command is cancelled, so step 4 assumes a cancelled run may still finish. Observed
  in a session of this repository the same day, one that had not been cleared: the shell a
  seat's commands run in holds `PRACTICE_AGENT_SESSION_ID_CLAUDE`, and its value names that
  session's frame counter file. The implementer reads the page again at pickup. Capability locus: the status line
  command is tracked in this repository (settings, shim, built adapter); the variable is
  exported by this repository's session-identity hook; a user's own script is user-level.
- **Optionality.** One observable signal: the session's file, with its windows and its
  `written_at`. What cannot be observed is stated: no figure for one model, and no proof
  here that seats tier differently.
- **Record consumer.** The file is a record. Its reader is the seat of its own session,
  about to set the model tier of its sub-agents, and the decision that reading it changes
  is which tier a leg runs on and whether the seat asks the owner first.
- **Rules tier.** No file under `.claude/` changes, so the surface ADR-187 covers is
  untouched. The shape is closed (`strict-validation-at-boundary`,
  `closed-shape-design-optionality`). The store adds a rename to the frame store's write
  and copies neither durable writer, for the reasons in step 4
  (`consolidate-at-second-consumer`). The rule's sentence lands in both estates
  (`cross-estate-work-must-reduce-divergence`). A failed save is discarded at the adapter,
  as the frame store's is, and the reader is given the absence and age tests of step 5
  (`silence-is-never-liveness`). No tracked file holds the saved data or a machine-local
  path.
