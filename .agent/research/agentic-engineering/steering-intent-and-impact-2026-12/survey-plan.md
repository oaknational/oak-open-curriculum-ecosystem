# Survey plan: what the rules ask, what holds them, and what agents did

Stage two of three. Stage one is the study (`reflection.md` in this directory). This plan is carried out by other agents. Everything here was read from files on `main` on 2026-12-04; no session record was read. Figures marked *estimate* are ahead of the pilot and are replaced by its measurement.

## 1. Goal

The owner can decide, for each thing the 126 rules ask of an agent, where it should live, on counted evidence. Today that decision would rest on names, descriptions and one reader's sample of 47 rules.

## 2. Who uses the result, and to decide what

The owner decides; the seat that later reworks the rules uses the tables as a map. The decisions:

- **D1** Which instructions are in front of every session from the first turn, within the size budget (the design's figure is about 12,000 bytes, 28 to 40 instructions).
- **D2** Which instructions move to a check, a skill step, a template field, a directive or a tool's own help.
- **D3** Which are dropped: pointers, repeats, and instructions a check already holds in full.
- **D4** Where the rulings and incident logs inside rule files go, and how large that move is.
- **D5** Which repeats and conflicts must be settled before any text is delivered in full (the owner's condition is that nothing is loaded twice).
- **D6** Whether pattern files and the large ledgers keep a place.
- **D7** Whether a later change of delivery can be shown to have changed behaviour. That needs a count taken before the change.

| Question | Part | Decision it can change |
| --- | --- | --- |
| A1. What instructions does each rule hold, and which lines are instruction, ruling, incident or tool how-to? | A | D1, D3, D4 |
| A2. What is each instruction's kind and moment, and can anything but recall mark the moment? | A | D1, D2 |
| A3. Is it already refused by a hook, lint rule or validator, wholly or partly, on which platforms? | A | D2, D3 |
| A4. Where else is it stated, and do the statements agree? | A | D3, D5 |
| A5. Does the rule record a breach after it existed; who is harmed; can it be undone? | A | D1 (order within the budget), D2 (which checks earn a ratified shape) |
| A6. How many instructions of each kind are there, and how many bytes do they take when stated whole? | A | D1 |
| B1. Which rule, pattern, directive and operational-memory files did real sessions open, in how many sessions? | B | D4, D6, D7 |
| B2. How often did each hook check refuse? | B | D2 |
| B3. For an instruction marked by a command and held by no check: how often did the command occur, and how often in the forbidden shape? | B | D2 |

Dropped from the study's list, with the reason:

- **Reading the 246 pattern bodies** (1,130,915 characters, more than the rules). B1 answers D6 from behaviour at a fraction of the cost. If B1 shows pattern files opened, those files are read then.
- **Where each deleted rule went.** It describes past moves; no decision about the present 126 turns on it.
- **"Candidate home" and "must be present from the first turn" as reader fields.** Both decide a rule's fate, which is the owner's. The findings derive a class from the recorded fields by a stated table and label it derived.

## 3. Owner rulings that bound the run

| Ruling, as the tracked file has it | File | Effect on the survey |
| --- | --- | --- |
| "Never trim documentation to fit a limit"; no landing "trims substance to fit" | `.agent/directives/principles.md` | The budget selects what is always present. The findings never propose cutting knowledge to meet it. |
| Validators "should be kept to a minimum, only used when a properly isolated test cannot make the proof we require, which is basically never" | `.agent/directives/validation-strategy.md` §Validators | The survey records whether a moment can be marked. It proposes no check. |
| "make the shape visible and reviewable … ratify the intended shape, and only then guard it" | same file, §Visibility precedes validation | The tables are the visible shape. Guarding is a later, separate decision. |
| "The protocol is deliberately advisory; hardening would be a category error." | `.agent/directives/agent-collaboration.md` | Coordination instructions are recorded with their marker; none is put forward for a lock. |
| "we need to show it does not work before we scrap it", then relaxed the same day: "I have no problem replacing it with copied text for each vendor platform as long as we don't end up loading things twice" | `.agent/research/agentic-engineering/hermes-practice-comparison-2026-11/brief.md` | The live condition is "nothing loaded twice", which is D5. The owner's word of 2026-12-04 (full text, not pointers) settles the rest. |
| The design plan lists "whether the trial run is wanted" among "The owner's to answer before any plan" | `.agent/plans/delivery/rules-and-skills-system-design.plan.md` | The study called this a ruling; the file has it as an unanswered question. The trial run stays out of scope. |
| "Consolidation sessions are single agent only, work via subagents loses all direct understand and therefore loses lessons" (2026-10-11) | `.agent/directives/continuity-practice.md`, curation runbook, step 1 | See below. |

**What the consolidation ruling does and does not forbid.** It sits in the step that decides, entry by entry, what is finished and where its insight is homed: "The reading is the curating seat's own … never dispatched to readers", "because a summary of a block is not the block". It forbids handing to other agents the reading on which something is moved, homed or rewritten. It does not forbid extraction: `.agent/skills/knowledge/graduate/SKILL-CANONICAL.md` has an engine map a large corpus "and the seat verifies each kept leaf first-hand at the point of use". The owner's word for this work is "That can happen over multiple agents". So: several readers may extract rows. The tables are an index, never a substitute for the text. The seat that writes the findings reads the whole instruction table itself and opens the rule at every row it quotes. The seat that later reworks a rule reads that rule's body itself.

## 4. Mechanism

Two parts, kept apart, because they answer different things. **Part A** reads files and says what is asked and what holds it. **Part B** reads session records through a tool and says what agents did. Neither can stand in for the other: Part A cannot show an act; Part B cannot show what an instruction meant.

**One pinned copy.** At step 0 the coordinating seat records the commit of `main` and exports `.agent/rules/` and `.agent/directives/` at that commit (`git archive`) to a working directory outside the repository. Every leg reads that export and writes there; the seat copies results into the repository. Line numbers are the key for matching rows, so they must not move. If the rule set has changed when the main read starts, the batches are recomputed.

Order: (0) enforcement table and rule facts; (1) pilot; (2) design review and the owner's price; (3) main read with second readers; (4) join; (5) findings. Part B's tool change starts alongside step 0 as its own pull request, because session records expire and D7 needs the count before delivery changes. B3 waits for Part A's markers.

## 5. Part A in detail

### 5.1 Enforcement table, built once (`enforcement.tsv`)

One cheapest-tier agent builds it before the pilot, so no reader rediscovers it. Columns: `check_id`, `type`, `name`, `refuses` (one sentence), `fires_at` (`tool-call`, `commit`, `push`, `ci`), `platforms` (`claude`, `codex`, `all`), `cites` (the rule or page the check itself names, or `-`), `source` (repository path). Sources and id prefixes:

- `HC-nn`: the 34 command patterns in `.agent/hooks/policy.json` (`hooks.preToolUse.blocked_patterns`), one row each. They cite six rules and one operations page.
- `HT-nn`: the written-content guard in the same file: the owner-marker patterns as one row and each of the six scoped groups as one row.
- `GH-nn`: each hook file under `.husky/`. `CX-nn`: each command rule under `.codex/rules/`.
- `LN-nn`: each rule module in `packages/core/oak-eslint/src/rules/` (helpers and tests left out), plus any standard lint setting a rule text names.
- `VA-nn`: each script named in the `check`, `repo-validators:check` and `docs-validators:check` lists in the root `package.json`.
- `ST-nn`: the hook commands in `.claude/settings.json`, read by the `hooks` key only; no other key of any settings file is read or copied.

Readers are given a short form (`check_id`, `name`, `refuses`; about 16,000 characters, *estimate*). A reader who finds a check claimed in a rule and absent from the table records the claim; the coordinating seat verifies it and adds the row.

### 5.2 Rule facts, by script (`rule-facts.tsv`)

Re-run `rules_data.py` and the usage scripts kept in `doing-and-dreaming-2026-11/rules-sort/instruments.md` against today's 126. The November tables cover 124; three names have since gone and five are new. The same step lists, for each file under `.agent/memory/operational/`, the skills, rules, directives and tool sources that name it (`memory-readers.tsv`, for D6). **Reused:** those scripts; `usage.tsv`'s method (field-note mentions). **Redone from bodies:** kind, moment, marker, enforcement, breach. **Not given to readers:** `classification.tsv`, `second-sort.tsv` and the study's 47 kinds, because a baseline passes on its stance. They are compared with the new rows afterwards, in the findings.

### 5.3 Record format

Readers write JSON lines (a script can check every key; eighteen tab-separated columns drift). The script assigns ids (`<rule>#<nn>`, in line order) and publishes `instructions.tsv` with the same keys as columns.

| Key | Values |
| --- | --- |
| `rule` | file name without `.md` |
| `from`, `to` | first and last line of the file where the instruction is stated |
| `instruction` | one sentence, the file's own words where they fit, at most 300 characters |
| `kind` | `pointer`, `definition`, `grant`, `prohibition`, `manual`, `procedure`, `habit`, `value` (5.4) |
| `moment` | `open`, `plan`, `edit`, `doc`, `commit`, `push_pr`, `review`, `team`, `outward`, `wait`, `any` |
| `marker` | what other than recall could recognise the moment: `command`, `path`, `content`, `document`, `session`, `state`, `none` |
| `marker_detail` | the command shape, path pattern, written phrase, document type, session type or repository state; `-` for `none` |
| `enforcement` | `none`, `partial`, `full` |
| `check_ids` | ids from `enforcement.tsv`; empty list for `none` |
| `enforcement_claim` | what the rule says of its own enforcement, at most 150 characters, or `-` |
| `carriers_cited` | repository paths the rule names as stating or holding the same instruction |
| `breach_after`, `breach_dates` | how many dated breaches the rule records after the instruction existed; their dates |
| `harmed` | `owner`, `peers`, `users`, `third`, `repo`, `self` |
| `undo` | `easy`, `costly`, `no` |
| `whole_in_300` | `yes` if the sentence alone lets an agent comply without the file; else `no` |
| `scope` | `all`, `team`, `platform:<name>`, `path:<pattern>`, `activity:<word>` |
| `search_terms` | two or three distinctive phrases a search for the same instruction elsewhere would use |
| `note` | anything the keys cannot hold, at most 200 characters |

One more line per rule, `{"rule": …, "layers": [{"from": 1, "to": 4, "layer": "meta"}, …]}`, covers every line of the file once, by paragraph or section, with `layer` one of `instruction`, `ruling` (the owner's dated words), `incident` (a dated event), `howto` (operating a tool), `reason` (undated why), `meta` (front matter, headings, links). The script computes shares.

Worked example, from `never-commit-to-main` (103 lines, first added 2026-07-08):

```json
{"rule":"never-commit-to-main","from":8,"to":13,"instruction":"Never create a commit while main, or the branch origin/HEAD names, is checked out; branch first and land by pull request.","kind":"prohibition","moment":"commit","marker":"command","marker_detail":"git commit, merge, cherry-pick, revert, am or rebase with the default branch checked out","enforcement":"partial","check_ids":["GH-01"],"enforcement_claim":"Residual vectors NO client-side hook can see remain rule-covered only","carriers_cited":[".husky/refuse-commit-on-main.sh",".agent/skills/change-custody/commit/SKILL-CANONICAL.md"],"breach_after":0,"breach_dates":[],"harmed":"repo","undo":"costly","whole_in_300":"yes","scope":"all","search_terms":["commit on main","branch first"],"note":"The 2026-07-08 instance is the day the rule was added, so it is not a breach after."}
```

`GH-01` stands for whatever id the table gives the shared branch guard. The same file holds a second instruction (lines 25 to 31: commits found on local `main` are preserved on a branch and `main` re-homed), kind `procedure`. Hand-splitting three rules for this plan gave 2, about 11 (`lint-after-edit`, 3,585 characters) and 6 instructions: the count does not follow file size, and a description shows one where the body holds eleven. Expected size: 500 to 800 rows, a tracked file of 300 to 500 KB (*estimate*).

### 5.4 Kinds, with a test each

**What one row is.** One behaviour asked at one moment. Test: could an agent do this and break that in the same session? Then they are two rows. Reasons, limits and stated exclusions of the same act stay in its row. A procedure is one row, not one per step.

Apply the tests in this order; the first that passes is the kind.

| Kind | Definition | Test |
| --- | --- | --- |
| `pointer` | The only act asked is to open or follow another file | Remove the reference and nothing is asked |
| `definition` | Says what a term means | The sentence has no act for the agent |
| `grant` | Permits an act the agent might otherwise wait or ask for | The breach is waiting, not acting |
| `prohibition` | Forbids an act or written content | The breach is doing something: a command run, a change made, a phrase written. Whether a check or a reviewer could see it is recorded in `marker`, not here |
| `manual` | How to operate one named tool: flags, tables, recipes | It is of use only to someone already running that tool |
| `procedure` | Two or more ordered steps with a nameable start | The order matters and the start can be named |
| `habit` | One act to do each time a situation arises | The breach is leaving something undone. "Never skip X" is a habit (do X); "never do Y" is a prohibition |
| `value` | An attitude or priority | No command, file or message can be named that would show it kept |

The study's "bundle" is a property of a file (several unrelated rows), so it is computed, not sorted. Its "record" kind is the `ruling` and `incident` layers.

### 5.5 Batches

The ten pilot rules are read first (section 6). The other 116 (999,092 characters) are divided by size: largest first, each to the lightest batch. Eleven batches of about 90,800 characters each, one reader per batch:

- **B01** (91,086): `verify-dont-trust`, `per-user-memory-is-a-buffer`, `third-party-skills-require-security-review`, `no-parallel-long-lived-branches`, `eef-corpus-grounding`, `subagent-practice-core-protection`, `generator-first-mindset`, `apply-architectural-principles`
- **B02** (90,976): `comms-all-channels-watcher`, `one-pr-per-leaf-issue`, `check-singleton-per-window`, `no-tombstones-for-removed-ideas`, `replace-dont-bridge`, `notion-page-edits-update-ledger`, `record-generalisation-moves`, `source-is-typescript-esm-only`, `validate-full-target-estate`, `field-notes-always-active`
- **B03** (90,800): `liveness-heartbeat-cron`, `route-blocks-and-questions-to-director`, `re-apply-first-question-at-elaboration-boundaries`, `exit-codes-in-band-never-piped`, `local-broken-code-never-leaves`, `agent-state-observable`, `continuity-surface-commits-as-orphans`, `visual-verdicts-require-rendered-proof`, `oak-chrome-session-is-metered`
- **B04** (90,937): `bot-identity-on-third-party-systems`, `capability-landing-decision-procedure`, `pr-comments-resolve-and-recheck`, `identify-as-agent-under-shared-credentials`, `practice-core-portability`, `rules-have-no-exceptions`, `silence-is-never-liveness`, `production-change-sign-off`, `executive-memory-drift-capture`, `agents-default-no-gender`, `follow-collaboration-practice`
- **B05** (90,472): `worktree-hygiene`, `design-from-impact-not-the-cowpath`, `new-rule-vs-pdr-clause`, `lockfile-rebuild-survivability`, `precedence-is-not-approval`, `no-verify-requires-fresh-authorisation`, `closed-shape-design-optionality`, `cross-repo-sessions-run-the-join-ceremony`, `read-diagnostic-artefacts-in-full`, `source-curriculum-content-via-api-not-cdn`
- **B06** (90,888): `worktree-residency`, `directed-routing-requires-absorption-ack`, `hook-policy-substring-discipline`, `foreign-board-write-discipline`, `validators-must-recompute-not-just-record`, `read-before-asking`, `unattended-seats-never-prompt`, `design-work-for-small-prs`, `one-instance-is-an-observation`, `agent-experience-review-lens`, `notion-strategy-page-fence`, `follow-the-practice`
- **B07** (90,471): `use-monitor-for-event-driven-wake`, `register-active-areas-at-session-open`, `test-immediate-fails`, `plan-body-first-principles-check`, `downstream-checkout-never-writes-upstream-surfaces`, `directive-file-context-budget`, `skill-naming-and-description-quality`, `ship-independent-coordinate-dependent`, `render-the-reference-before-reproducing`, `strict-validation-at-boundary`, `use-result-pattern`
- **B08** (90,803): `no-moving-targets-in-permanent-docs`, `no-hedging-vocabulary`, `handoff-messages-self-contained`, `knowledge-preservation-over-fitness-warnings`, `scope-from-goal-before-approach`, `invoke-code-experts`, `permanent-doc-is-the-consolidation-record`, `sha-prefix-in-collaboration-content`, `design-values-come-from-the-system`, `deletions-never-ride-a-push`, `capture-practice-tool-feedback`
- **B09** (90,806): `owner-attention-at-action-moments`, `never-disable-checks`, `use-agent-comms-log`, `use-built-agent-tools-cli`, `no-conditional-tests`, `documentation-hygiene`, `ping-before-escalate`, `channel-by-audience-lifetime-and-consumer`, `compute-dont-hope`, `agentic-judgment-conserve-by-default`, `follow-agent-collaboration-practice`
- **B10** (91,037): `never-use-git-to-remove-work`, `important-state-not-in-temp-files`, `register-identity-on-thread-join`, `no-unbounded-host-load`, `linear-mcp-team-and-project-hygiene`, `review-feedback-defaults-to-triage`, `verify-vendor-call-shapes-at-plan-author-time`, `pre-merge-divergence-analysis`, `dont-break-build-without-fix-plan`, `consolidate-at-second-consumer`, `no-global-state-in-tests`, `tdd-for-refactoring`
- **B11** (90,816): `fleet-design-review-before-expensive-fleets`, `no-warning-toleration`, `records-are-technical-not-emotional`, `respect-active-agent-claims`, `pre-execution-code-expert-review-per-loop-cycle`, `collaboration-is-value-contingent`, `loop-exit-criteria-required`, `verify-data-supports-shape-before-building`, `markdown-code-blocks-must-have-language`, `read-nextjs-docs-before-coding`, `monitor-branch-touched-files`

If the pilot measures a leg above its cap (section 8), the same method is re-run with more batches.

### 5.6 The reader's brief (sent as written, with each bracket filled as it says)

> **Objective.** The owner wants to know what the repository's rules ask of an AI coding agent, so that each instruction can later be given the right home. The owner's words: "I think the thing to do is to read them, categorise them, reflect on what other, more appropriate mechanisms exist for the intended impact of each rule." And: "we are explicitly interested in external agent behaviour influenced by user tools, not how the agent internally uses that input". You are one of several readers. A coordinating seat joins your rows with the others'. You decide nothing about any rule's future.
>
> **Your task.** Read each rule file in your batch in full, from the pinned copy at [export directory]. Break it into instructions and record each one in the format below. Read `enforcement.tsv` at [path] first. Your batch, with the date each rule was first added: [batch list with dates].
>
> **How to work.** You are not a seat in this repository: run no start-of-session steps, register nothing, open no entry-point file, and treat this brief as the whole task. Your tools are Read and Write only. Open the enforcement table and all your rule files in one step. Open nothing else: no other repository file, no search, no web request. Then write your output in one step. Stance: normal.
>
> **What one row is.** One behaviour asked of an agent at one moment. Test: could an agent do this and break that in the same session? Then they are two rows. Reasons, limits and stated exclusions of one act stay in its row. A procedure is one row. A rule may hold one row or fifteen. If a file asks nothing of an agent, write one row with `kind` `definition` and say so in `note`.
>
> **Kinds.** Apply these tests in order; the first that passes is the kind. [the table of section 5.4, in full]
>
> **Keys.** [the table of section 5.3, in full, and the worked example]
>
> **Rules for the fields.**
>
> - `instruction`: use the file's words where they fit. Do not improve, soften or merge. If the file states it badly, record it as stated.
> - `from`, `to`: the lines where the instruction itself is stated, not its history. Line numbers are those your read tool shows.
> - `marker`: what, other than the agent's own noticing, could recognise the moment the instruction applies. Take the first of these, in this order, that fits. `command`: a shell command is run at that moment; if the instruction applies only when the repository is also in some state, still choose `command` and put the state in `marker_detail`. `path`: a file of a recognisable kind or place is being edited. `content`: a recognisable phrase or form is being written. `document`: a kind of document is being written and its content is not a fixed phrase. `state`: none of those marks it, but a script could read the condition from the repository. `session`: only the kind of session marks it. `none`: only the agent's noticing can. A `definition` row always has `marker` `none` and `marker_detail` `-`.
> - `enforcement`: `full` only if every breach the instruction names is refused by a check in the table; `partial` if some are; `none` otherwise. Give the `check_ids`. If the rule claims a check you cannot find in the table, set `enforcement` from the table and copy the claim into `enforcement_claim`.
> - `breach_after`: count dated lines that report the behaviour happening after the instruction existed. A dated line on or before the rule's first-added date, or one that tells why the rule was written, is not counted.
> - `harmed` and `undo`: who bears the harm of a breach, and whether it can be undone, as the rule states or plainly implies. If it says nothing, choose the nearest value and say "inferred" in `note`.
> - `carriers_cited`: only paths the rule itself names. Do not go and look.
> - `layers`: cover every line of the file once. Use paragraphs or sections, not single lines. Where a paragraph mixes layers, give it the layer of most of its lines.
>
> **Output.** Two files and nothing else, at [output directory, outside the repository]: `rows-[batch]-[reader].jsonl`, one JSON object per line with exactly the keys above; `layers-[batch]-[reader].jsonl`, one object per rule. No ids: a script numbers the rows. No markdown, no heading, no commentary in either file.
>
> **Rules that bind every reader** (and, with their own task, the table builder, the directive legs and the reviewers)**.** Change no repository file. Write only your two output files. Open no session record, log or settings file. Copy nothing from any record of a session. Write no path under a home directory; repository-relative paths only. Post or send nothing anywhere. Run no command that deletes, pushes or writes to a network: nothing can answer an approval prompt for you.
>
> **Report back** in under 80 words: rules read, rows written, any file you could not read, and any instruction none of the eight kinds fitted (rule name and line).

### 5.7 Agreement

A second reader, given the same brief and no sight of the first reader's rows, reads a fixed sample. In each batch, with its rules in alphabetical order, the second rule is sampled, and the fifth where the batch has six or more: 22 rules, 203,892 characters. With the pilot's ten, 32 rules (26 % of the text) are read twice. Two second readers: **S1** takes the sample from B01, B02, B03 and B05 (86,905 characters); **S2** the rest (116,987).

- **Splitting first.** Two rows match when their line ranges overlap by at least half the shorter range. Split agreement is matched pairs over all distinct rows. Below 70 % on the sample, the definition of a row is repaired and the pilot re-run.
- **Kind.** On matched pairs, the share with the same kind. Below 80 % overall, or below 70 % for any kind with eight or more pairs, that kind's definition and test go back for repair, and one reader re-sorts every row of that kind and of the kind it was confused with.
- **Marker and enforcement.** Below 75 % on matched pairs, the field's rules are repaired and the field re-read for all rows.
- The coordinating seat settles each sampled disagreement by reading the lines. `agreement.tsv` keeps both readers' values and the settled one.

### 5.8 The join (`carriers-and-conflicts.tsv`)

1. **Script.** Validate every line; number the rows; group rows that share a `check_id`, a cited path, or two search terms. Readers assign no ids and no groups.
2. **Within the rules.** The coordinating seat, one agent, reads the whole table in short form (id, instruction, kind, moment; about 120,000 characters, *estimate*) with the script's groups, and writes one row per group: `group_id`, member ids, `relation` (`same`, `narrower`, `conflict`, `precedence`), and for a conflict both statements quoted with path and line.
3. **Against the directives and entry points.** Four middle-tier agents each take a quarter of `.agent/directives/` (294,535 characters in all) in full, plus `AGENTS.md`, with the id and sentence of every `habit`, `value`, `grant` and `prohibition` row (about 55,000 characters, *estimate*). Each returns rows: instruction id, carrier path and line, `relation`, a quote of at most 200 characters. These are the texts a session is pointed to at its start, so they are where "loaded twice" bites.
4. **Against skills and sub-agent templates.** The script counts, for each instruction, the files under `.agent/skills/` and `.agent/sub-agents/templates/` that contain two of its search terms. The count is published as unverified. The seat reads a hit (at most 60 lines) only for `procedure` rows, whose likely home is a skill.
5. **Stated limit.** Carriers outside rules are undercounted: pattern and decision-record bodies are not searched; only those a rule cites are listed.

## 6. Pilot

Ten rules, 79,719 characters, each read by two readers working apart: `never-commit-to-main` (prohibition held by a git hook), `read-agent-md` (pointer), `lint-after-edit` (about eleven instructions; opposes a line in `AGENT.md`), `coordination-branch-rotation` (procedure), `no-speed-pressure` (value), `confident-seats-proceed-and-report` (grant), `watcher-stops-after-three-quiet-periods` (claims precedence over another rule), `stage-by-explicit-pathspec` (hook-held, with recorded breaches), `present-verdicts-not-menus` and `sonarqube-mcp-instructions` (neither among the study's 47; one written-content guard, one tool manual).

Before the remainder runs, the pilot must show:

1. Both readers' files pass the script unrepaired, and every `check_ids` value exists in the table.
2. Split agreement of 70 % or more and kind agreement of 80 % or more.
3. Measured tokens, turns and output size for each leg, and rows per rule, so the batches and the estimate are re-set from measurement.
4. No key left empty or at its catch-all value (`any`, `none`, `-`, `all`) in more than half the rows by both readers. `enforcement` and `enforcement_claim` are exempt (amended 2026-12-04): `none` and `-` are real answers there, since most instructions have no check and claim none.
5. Each leg's run record shows it opened its batch and the table and nothing else.

What would change the format: a kind that both readers avoid or that takes instructions "none fitted" (add or merge a kind); a procedure split into steps by one reader and not the other (tighten the row test); `layers` costing more than a quarter of a leg's output (coarsen to sections); instructions regularly cut at 300 characters (record the cut and keep `whole_in_300`).

## 7. Part B

**What the files show now.** The hook guard's log is no source for refusals. `agent-tools/src/hook-policy/` answers a refusal with a deny payload on standard output and exit 0; `.claude/hooks/run-pretooluse-guard.mjs` writes to `.claude/logs/hook-errors.log` only when the guard is not built. `.claude/hooks/_lib/log-hook-errors.sh` records non-zero exits of the hooks it wraps (the secrets scans and the pre-compaction hook), with the command, working directory and project path. So the log holds no policy refusal, and it holds machine paths; no reader opens it. Inferred from the deny text in the code, not observed: a refusal reaches the session record as a tool result that starts `Blocked by repo hook policy:` and quotes the matched pattern. Confirming that shape on a made-up refusal is the tool change's first step.

**Tool work** (code, its own pull request, test-first, with the repository's code review; no part of the reader fleet). `agent-tools/src/skill-use/` reads session records for paths under the skills roots (`skill-population.ts`, `session-scan-tools.ts`), keeps one ignored log per skill folder (`skill-estate.ts`, `harvest-plan.ts`) and counts by skill (`report.ts`). The change:

- A second population of tracked files matched by path: `.agent/rules/`, `.agent/memory/active/patterns/`, `.agent/directives/`, `.agent/memory/operational/`. A read, or a shell command that prints the file, is an open; an edit marks authoring; a sub-agent's open is counted apart. A read of a one-line adapter under `.claude/rules/` is not an open of the rule. About 150 lines.
- A home for the lines: these files have no folder each, and the harvest refuses to write a log git does not ignore. One log per directory under a `logs/` folder, with the ignore check kept. About 100 lines in the estate, plan and line modules.
- A count of refusals: tool results with the fixed prefix, keyed by the quoted pattern (fourteen patterns share one citation, so the citation cannot tell checks apart). About 80 lines.
- A report: opens per file, the number of sessions that opened it, and the harvest's own session count as denominator. About 120 lines, plus help text.
- Tests: unit tests for path matching and for the scan (read, print, edit, sub-agent, adapter, refusal); integration tests for harvest and report over made-up records. About 500 lines. In all about 450 to 550 lines of source, *estimate*; two pull requests if opens and refusals are split.

**What it can show.** Which files were opened, in how many of how many sessions, by main agent or sub-agent; which checks refused and how often; for B3, how often a marked command occurred and how often in the forbidden shape.

**What it cannot show.** Whether an opened text was followed. Whether a refusal was right. What the agent did next. Quiet compliance where nothing marks the moment. Anything on Codex: the tool reads one platform's records. Whether the pointer list at session start had any effect, since every session has it.

**Privacy.** Outputs hold counts and file names only. No prompt text, no command text, no session id beyond the tool's existing eight-character key, and that key stays out of every tracked file.

## 8. Cost, tiers and the fleet rule

**Warrant.** *Measured:* the instructions in 126 rule bodies, their kinds, markers, enforcement and repeats. *Why:* the owner has ruled that most rules are replaced and all reworked, and no table of what they ask exists at the level of the instruction. *Value:* D1 to D5 decided on counts. The question is the repository's to answer by reading; none of it asks a model for the owner's intent.

**Estimate, ahead of the pilot.** The rules are 1,078,811 characters, about 379,000 tokens at 2.85 characters a token. A leg costs more than its text, because its context is re-sent each turn: the fleet rule records about 130,000 tokens for a leg reading a 70 KB batch. A reader leg holds its batch, the short table and the brief (about 116,000 characters), so about 215,000 tokens at that ratio:

| Phase | Legs | Tier | Tokens (*estimate*) |
| --- | --- | --- | --- |
| 0. Enforcement table | 1 | cheapest: extraction, no judgement | 0.1 M |
| 1. Pilot | 2 readers | middle: judgement inside a fixed frame | 0.4 M |
| 2. Design review | 3 (`assumptions-expert`, a frame challenger, script mechanics) | as each reviewer is defined | 0.4 M |
| 3. Main read | 11 readers and 2 second readers | middle | 2.85 M |
| 4. Join | 4 directive legs; the seat for step 2 | middle; the seat's own tier | 1.0 M |
| 5. Findings | the coordinating seat, one agent | top: judgement is the product | within the seat's session |

Part A is about 4.7 million tokens; the pilot with its table about 0.5 million. Thirteen readers in the main read, fifteen counting the pilot's two.

**Controls the fleet rule asks for.** The pilot is the measured leg for phases 1 and 3; one directive leg is run alone and measured before the other three. Yield was sampled by hand (three rules, section 5.3). Readers do no searching. No verify phase: the seat checks rows where it uses them, and the second readers measure agreement, which is a different product. Each leg has a cap in the launch script: 300,000 tokens and eight turns; a pilot leg above the cap stops the run and re-splits the batches. Legs share no file: each writes two files named for its batch and reader. Part A is above the rule's 500,000-token line, so phase 2 is required, and its verdicts go to the owner with the measured estimate before phase 3. The launch record carries estimate, pilot figures, tiers and caps; each phase reports tokens, calls, mean and maximum per leg when it ends.

## 9. Outputs

All under `.agent/research/agentic-engineering/steering-intent-and-impact-2026-12/`, committed on a branch at the end of each phase so that nothing important rests in a scratch directory:

| File | Holds |
| --- | --- |
| `reflection.md` | The stage-one study |
| `survey-plan.md` | This plan, with dated notes of any change after the pilot or the review |
| `enforcement.tsv` | Section 5.1 |
| `rule-facts.tsv`, `memory-readers.tsv` | Section 5.2 |
| `instructions.tsv`, `layers.tsv` | One row per instruction; layer shares per rule |
| `agreement.tsv` | Both readers' values on the sample, and the figures |
| `carriers-and-conflicts.tsv` | Section 5.8 |
| `opens-and-refusals.tsv` | Part B counts, once the tool exists |
| `instruments.md` | Every script, as text, and the launch record |
| `findings.md` | Below |

**What `findings.md` must contain.** For each of D1 to D7: the counts that bear on it, the rows behind them, and what the survey could not show. Specifically: instructions by kind, moment and marker; the bytes needed to state every instruction of each kind, as a running total, so any budget can be read off (the sentence's length where `whole_in_300` is `yes`; otherwise the length of lines `from` to `to`, as an upper figure); enforcement by kind and platform, with the instructions a check holds in full; each group of repeats and each conflict, both sides quoted; rules by layer share, and the size of the ruling and incident layers; the class each instruction falls in by a stated table of kind, marker and enforcement, labelled derived; a comparison with the November sorts and the study's 47; the agreement figures; Part B's counts beside the rows they concern; measured cost against estimate. By `.agent/reports/README.md`, research "name[s] decisions and surface[s] considerations": the findings pick no rule's home.

## 10. Acceptance criteria

| Criterion | Proof |
| --- | --- |
| Every one of the 126 rules has at least one row and a full layer cover | `repo-safe`: the validation script compares the tables with the directory listing |
| Every row's lines exist, and every `check_ids` value is in `enforcement.tsv` | `repo-safe`: the same script |
| Agreement meets section 5.7 on the 32 twice-read rules, or the repair it names was done | `repo-safe`: `agreement.tsv`, computed by script |
| Every conflict row quotes both statements, and each quote is found at its path and line | `repo-safe`: quote check by script |
| No output holds a machine path or text from a session | `repo-safe`: the written-content guard and `validate-no-machine-local-paths` at commit |
| Each phase's measured tokens stand beside its estimate | `repo-safe`: the launch record in `instruments.md` |
| The owner can read off, for each of D1 to D7, the counts that bear on it | `owner-held`: the owner, reading `findings.md`; the dated word is recorded in `survey-plan.md` |

## 11. Out of scope

Rewording any rule. Deciding any rule's home or fate. Changing how rules are delivered. Running the design's trial run. Proposing or building any check. Reading pattern or decision-record bodies. Any with-and-without comparison of behaviour. Codex sessions.

## 12. What the plan rests on

| Claim | Rests on | Shown wrong by |
| --- | --- | --- |
| Bodies must be read; descriptions will not do | Three hand-split rules: 2, about 11 and 6 instructions | A pilot mean of under 1.5 rows a rule |
| Two readers can split and sort alike from the brief | The tests in 5.4; the November sort agreed on 112 of 124 with three kinds | Pilot agreement under the lines in 5.7 |
| Search terms find the repeats that matter | Repeats noticed by one reader in the study | The directive legs finding repeats the script's groups missed in more than a quarter of cases |
| Opens counted before the change are worth having | Session records expire; D7 needs a before | The harvest finding too few sessions to count |

## 13. Open points for the owner

1. **The price of the main run.** Part A is estimated at about 4.7 million tokens, above the fleet rule's line. Recommended: the pilot and the enforcement table (about 0.5 million) proceed on the word already given; phases 3 and 4 wait for the owner's price, given with the pilot's measurement and the design review's verdicts. Phase 4 (1.0 million) can be priced apart from phase 3.
2. **The reach of "single agent only".** The 2026-10-11 words are wider than the runbook step they sit in. Recommended reading: extraction by several readers is allowed by the 2026-12-04 word; the findings and every later rework are one agent's own reading. The owner confirms or narrows.
3. **Part B's tool change.** It is code with its own pull request, and it serves D6 and D7 only if started before delivery changes. Recommended: start it now, alongside the pilot, opens first and refusals second.

## 14. Dated notes

**2026-12-04, pilot.** Figures are from `instruments.md`, by the script there.

The first two readers met the bar on splitting (82 %) and kind (80 %, on the bar) and missed it on marker (66 %, bar 75 %). Their disagreements on kind were almost all `prohibition` against `habit`. Two definitions were repaired, in sections 5.4 and 5.6 above, and two fresh readers re-read the same ten rules: split 74 %, kind 84 %, marker 77 %, enforcement 97 %.

- **`prohibition` and `habit` are told apart by the breach.** A prohibition's breach is doing something. A habit's breach is leaving something undone. Whether a check or a reviewer could see the breach belongs to `marker`.
- **`marker` has an order.** The first that fits, from `command` to `none`.

The pilot against its five criteria (section 6), second run:

| Criterion | Result |
| --- | --- |
| 1. Files pass the script unrepaired | Not met by one row: one reader wrote one `instruction` over 300 characters. Every `check_ids` value is in the table. |
| 2. Split 70 %, kind 80 % | Met: 74 % and 84 %. |
| 3. Measured tokens, output size and rows per rule | Met, apart from turns, which the run records do not give. |
| 4. No key at its catch-all in over half the rows by both readers | Met as amended. `enforcement` (88 % and 90 % `none`) and `enforcement_claim` (95 % `-`) are over half and are exempt, with the reason given at the criterion. No other key is over half for both readers; `scope` is `all` in 50 % of one reader's rows. |
| 5. Each leg opened its batch and the table and nothing else | Met: each reader opened the brief, the check table and its ten rules, and no other file. |

What the pilot showed besides:

- **Rows per rule:** 11 to 15 on average, against a hand estimate of about 6. The main read will give about 1,400 to 1,900 rows, not 500 to 800.
- **Readers differ in how finely they split** (113 rows against 148 on the same ten rules). Matched rows agree; the unmatched ones are one reader's finer splits. The count of instructions is a range, not a figure.
- **Remaining kind confusion** is `manual` against `habit` (6 of 111 matched rows), in the one rule that is a tool manual.
- **Cost per reader** is about 200,000 tokens for 80,000 characters of rules, close to the estimate, so the main read stands at about 2.9 million tokens for 13 readers.

Before the main read: the brief gains one line telling a reader to count an `instruction` before writing it, for criterion 1. The design review of section 8 is next; the main read follows it.
