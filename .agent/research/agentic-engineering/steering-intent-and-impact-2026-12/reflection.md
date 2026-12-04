# Steering agent behaviour: intent, recorded impact, and the gap

Stage one of three: a study of the repository's steering tools, read from files on `main` on 2026-12-04. It covers what agents visibly do (files opened, commands run, commits, pull requests, refusals by checks) and nothing else. "Observed" means read or counted in a tracked file. "Inferred" means this reader's conclusion from those files. One reader, one pass, no session records read.

## 1. What was read

| Material | Read |
| --- | --- |
| Rules, `.agent/rules/` (126 files, 1,078,595 characters) | 47 in full (409,126 characters, 38 % of the text), the five largest among them; the opening lines of the other 79 |
| Directives, `.agent/directives/` (16 files, about 297,000 characters) | All 16 in full |
| Entry points | `CLAUDE.md` (57 bytes), `AGENTS.md` (1,975 bytes), in full |
| Hook policy and hooks | `.agent/hooks/policy.json` by key; hook events and commands in `.claude/settings.json`; the `.husky/` hooks; the `check` and `repo-validators:check` script lists; the custom lint rule names in `packages/core/oak-eslint` |
| Memory | `field-notes.md` and `distilled.md` in full; the patterns README (policy sections) and one pattern in full; operational memory by file list and by counting inbound references |
| Earlier studies | The rules-and-skills design plan; `skill-use-evidence.md`; the two trial write-ups and three findings files under `.agent/research/agentic-engineering/doing-and-dreaming-2026-11/`; parts of `design.md` beside them |
| Computed | Git history of rule files; references to each pattern file from every tracked file; the `skill-use report` since 2026-11-01 |

Not read: session records, the comms stream, pattern bodies (245 of 246), decision record bodies (one opening read), sub-agent templates, skill bodies other than the five thinking skills.

## 2. The steering tools and what each is meant to produce

| Tool | Where | Meant to produce | Reaches a session by |
| --- | --- | --- | --- |
| Entry points | `CLAUDE.md`, `AGENTS.md` | The agent opens `AGENT.md` first | Loaded by the platform at start |
| Directives | `.agent/directives/` | Standing stance: start with a start-right skill, test first, strict types, how to treat the owner and peers, what "delivered" means | A chain of pointers from the entry point; nothing loads them |
| Rules | `.agent/rules/` | A named behaviour at a named moment, or always | Claude Code: 105 one-line pointers at start (6,905 characters), 21 more when a matching file is touched. Codex: nothing; `AGENT.md` tells it to open every rule file the index lists |
| Skills | `.agent/skills/` (31) | A procedure followed when a task of that kind starts | A listed name and description; full text when chosen or named |
| Hook policy | `.agent/hooks/policy.json` | A command or a written phrase is refused before it happens | Claude Code only, on every shell command, edit and write |
| Git hooks, validators, lint | `.husky/`, `agent-tools/`, `packages/core/oak-eslint` | A commit or push is refused | At commit and push, on every platform |
| Sub-agent reviewers | `.agent/sub-agents/templates/` (26), rendered to `.claude/agents/` and `.codex/agents/` | A second read finds what the author missed | When the working agent calls one; the roster is in `.agent/memory/executive/invoke-code-experts.md` and again in a rule |
| Pattern files | `.agent/memory/active/patterns/` (246) | The agent reuses a proven shape or recognises a failure it is in | Only if the agent goes to the index; `AGENT.md` asks it to "check" before "inventing a new approach" |
| Active memory | `field-notes.md`, `distilled.md` | Lessons captured as work happens, then moved to a permanent home | Start-right step; the field-notes skill |
| Operational memory | `.agent/memory/operational/` | The next session resumes the right work | Start-right step (`repo-continuity.md`, thread records); ledgers when a skill names them |
| Decision records | `.agent/practice-core/decision-records/` (144), `docs/architecture/architectural-decisions/` (225) | Reasons on record; not read by default | By link from a rule, directive or skill |
| Per-user memory and operator profile | Outside the repository | Owner preferences that may not be tracked | Loaded by the platform at start |
| Templates | Pull request template, plan templates, skill templates | The right fields appear in the artefact | When the artefact is created |

Tools the brief did not list: path-scoped rule delivery (21 rules); `.codex/rules/` (command policy, not guidance); a session-start identity hook on both platforms; `.github/copilot-instructions.md`; a tier of skills held "not loaded" in `.agent/skills-under-assessment/`, which contains the rule-writing standard.

## 3. The kinds found among the rules

Counts are from the 47 rules read in full. Each rule has one primary kind. The sample was chosen for spread, so the proportions are not the estate's.

| Kind | Count | Examples | What the text asks the agent to do |
| --- | --- | --- | --- |
| Prohibition a tool enforces or could enforce | 16 | `never-use-git-to-remove-work`, `markdown-code-blocks-must-have-language`, `watcher-stops-after-three-quiet-periods` | Never run, write or commit a recognisable thing |
| Pointer to another file | 9 | `read-agent-md`, `follow-the-practice`, `invoke-code-experts` | Open a directive, skill or roster |
| Working habit that depends on the agent noticing the moment | 8 | `read-before-asking`, `validate-full-target-estate`, `lint-after-edit` | Do a small thing whenever a situation arises |
| Procedure with steps | 5 | `capability-landing-decision-procedure`, `coordination-branch-rotation`, `worktree-hygiene` | Follow ordered steps at a nameable start |
| Value or stance | 4 | `no-speed-pressure`, `compute-dont-hope`, `rules-have-no-exceptions` | Hold an attitude; no single visible act |
| Manual for one tool | 3 | `comms-all-channels-watcher`, `liveness-heartbeat-cron`, `bot-identity-on-third-party-systems` | Run a tool with these flags, tables and recipes; team sessions only for the first two |
| Grant of authority | 1 | `confident-seats-proceed-and-report` | Proceed without asking |
| Bundle of several rules | 1 | `verify-dont-trust` (about nine separate instructions, 62,059 characters) | Several unrelated checks |

Two kinds in the brief did not appear as a rule's primary kind but appear inside most rules:

- **Record of incidents.** 36 of the 47 carry dated lines (111 of 126 across the estate). In the five largest, dated incidents and quoted owner rulings are most of the file.
- **Definition.** Terms are defined inside procedures and manuals, not in rules of their own.

Observed from the full reads:

- A rule file usually holds three layers: a short instruction, owner rulings with dates, and a log of incidents. The earlier study said this from descriptions; the bodies confirm it.
- 70 of 126 rules state themselves in a `description` of 300 characters or fewer. All 126 descriptions total 43,211 characters.
- Of the 16 prohibitions, 12 have at least a partial hook, lint rule or validator. The main clause of `source-is-typescript-esm-only` says "No lint enforces this".
- The `core` label does not mean "applies always": 27 of the 47 are `core`, including two procedures, a tool manual and seven pointers.
- Git history shows 33 rule files deleted and 9 renamed. One traced deletion moved into a directive (`no-skipped-tests` into `testing-strategy.md`, 2026-08-02); a second commit says only "to its receiving homes". Where the rest went is untraced.

The 47, by kind, so the sample need not be rebuilt:

- Prohibition: `use-result-pattern`, `notion-strategy-page-fence`, `never-commit-to-main`, `deletions-never-ride-a-push`, `no-verify-requires-fresh-authorisation`, `unattended-seats-never-prompt`, `markdown-code-blocks-must-have-language`, `sha-prefix-in-collaboration-content`, `no-conditional-tests`, `no-unbounded-host-load`, `stage-by-explicit-pathspec`, `never-use-git-to-remove-work`, `source-is-typescript-esm-only`, `no-global-state-in-tests`, `watcher-stops-after-three-quiet-periods`, `oak-chrome-session-is-metered`.
- Pointer: `field-notes-always-active`, `follow-collaboration-practice`, `follow-the-practice`, `apply-architectural-principles`, `read-agent-md`, `follow-agent-collaboration-practice`, `generator-first-mindset`, `invoke-code-experts`, `production-change-sign-off`.
- Habit: `tdd-for-refactoring`, `validate-full-target-estate`, `capture-practice-tool-feedback`, `one-instance-is-an-observation`, `read-nextjs-docs-before-coding`, `monitor-branch-touched-files`, `read-before-asking`, `lint-after-edit`.
- Procedure: `capability-landing-decision-procedure`, `new-rule-vs-pdr-clause`, `coordination-branch-rotation`, `eef-corpus-grounding`, `worktree-hygiene`.
- Value: `agents-default-no-gender`, `no-speed-pressure`, `compute-dont-hope`, `rules-have-no-exceptions`. Manual, grant and bundle: as in the table.

Per-rule tables already exist for all 124 rules of November, made from names and descriptions: `.agent/research/agentic-engineering/doing-and-dreaming-2026-11/rules-sort/` (`data.tsv` facts, `classification.tsv` and `second-sort.tsv` two readers' kinds and moment markers, `usage.tsv` trial opens and field-note mentions, `rule-date-lines.tsv`, `patterns.tsv`). `findings.md` there also sorts by moment in a session and by who is harmed.

Comparison with the two earlier sorts (made from names and descriptions, three kinds: activity 90, habit 28, pointer 6): this reading agrees on pointers and on the habit group, and splits their "activity" group into enforceable prohibitions, procedures and tool manuals. Their second reader reported that a standing constraint had no place in three kinds; the prohibition kind here is that place.

## 4. Evidence of impact, by tool

The evidence ladder used: exists; delivered at start; file opened; followed; outcome changed.

| Tool | Observed in files | Highest rung reached | No evidence |
| --- | --- | --- | --- |
| Entry points | In ten short trial sessions, `AGENT.md` was opened in 2 (both in the arm told to run start-right) and in none of the five given the task alone | Delivered; opened sometimes (n=10) | Long sessions |
| Directives | The same trial: `principles.md` opened in 2 of 10. A field note records a start-right text of 660 lines "not read in full until the owner's later ask" | Opened sometimes | Whether any directive text changes an act |
| Rules as pointers | Trial: 11 of 124 rule files opened across ten sessions; 0 to 4 per session; those opened were on the task's subject. Of 28 habit rules, 1 opened in the first ten sessions and 2 in the next ten. A rule's own text records a session that "treated the injected pointer list as the rules read". A field note records that "a compaction kept the rule pointers and dropped their bodies" | Opened for subject-matching tasks | Any rule's effect on an act in real work |
| Rules as text in context | Trial: 28 habit descriptions delivered as text changed the form of two answers on one task of five and no conclusion; the same sentence was acted on in one planning task and not in another | Followed once (n=20, one run) | Long sessions, sessions that edit |
| Rules, in the capture record | Earlier study: across the field notes and 121 archives, `verify-dont-trust` is named 142 times, the most of any rule; 27 of 124 rules are never named. A mention may be a citation or a breach | Named | Whether a never-named rule is never met or never broken |
| Rules, by their own account | 12 of the 47 record a breach after the rule existed. `stage-by-explicit-pathspec`: "Both seats held the cure text in context and the mechanism did not fire at either action moment". `verify-dont-trust`: "six-plus further instances hit four different seats in three days" after the section landed. `worktree-hygiene`: branches "sat pushed and PR-less for an hour with this rule loaded" | Present and not followed, recorded | How often a rule is followed without incident (never recorded) |
| Hook policy | 34 blocked command shapes and 38 blocked phrases, tied to 9 rules. Rule texts and field notes record refusals happening, including false refusals. A pattern file: "the text did not fire, the hook did". One rule records agents routing round a block | Outcome changed, for the shapes listed | A count of refusals. The guard's wrapper writes hook errors and non-zero exits to an untracked log under `.claude/logs/`; it was not opened, and whether it holds every refusal is unknown. Codex has no guard |
| Git hooks, validators, lint | Field notes record commits and pushes refused and then cured. `no-conditional-tests` records that the clause was "prose only, and the gap had a cost" until a lint rule existed | Outcome changed | Which rule-shaped requirements they cover without naming the rule |
| Skills | `skill-use report` since 2026-11-01: the owner asked for a skill by name 326 times; in 120 (37 %) the skill's text was not opened in that stretch. 214 of the 326 came mid-session. Agents called a skill 185 times when the owner had named it and 40 times when not. Field notes carry `### Skill use` judgements: changed, held, none, missed | Followed, by self-report | A session denominator; effect by independent reading |
| Sub-agent reviewers | Field notes record reviewers and outside readers finding defects the author missed, on at least six dated entries, and the owner's ruling that reviews "are suggestions to be critically analysed" | Outcome changed, by self-report | How often they are called when a rule says to |
| Pattern files | 92 of 246 are named by no file outside the patterns directory; 29 are named by any rule, directive, skill or sub-agent. A validator checks the index and nothing reads the bodies. Earlier study: no pattern file opened in ten trial sessions, one opened once in twenty | Exists | Any use in real work |
| Active memory | `distilled.md` is empty at rest and lists seven lessons moved to named homes. Field notes hold dated corrections. A field note records a lesson written that morning not binding its author that afternoon | Written and moved on | Whether a moved lesson changes a later act |
| Operational memory | `repo-continuity.md` is named by 7 rules and 7 skills; thread records by 6 rules and 5 skills. The frictions register (382,000 characters) is named by one rule, one directive and one skill; the review-cost ledger by one directive (a `review-cost` tool recomputes its numbers); the director rulings ledger by none, in text or code. A field note records two continuity surfaces stale at a checkpoint | Read at start, by instruction | Whether the ledgers are read by anyone |
| Templates | One pattern records six plans that took a commit layout from a plan template against the directive's text: "the template was the load-bearing artefact" | Outcome changed (n=1 account) | Other templates |
| Decision records | Linked from rules and directives; PDR-098 is cited by rules as the account of text not holding | Exists; cited | Opened in real work |
| Per-user memory | Field notes record an entry written to contradict a standing rule, and a limit invented by a session then carried through compactions as the owner's | Delivered; acted on wrongly twice | Routine effect |

The "highest rung" column is this reader's inference from the observed column. Plainly: outside one short trial, for no rule without a paired check is there file evidence that it changes what agents do. The trial is the row "Rules as text in context": 28 habit descriptions delivered as text changed the form of two answers and no conclusion. The files hold evidence of rules present and broken, and of checks refusing. They hold almost nothing about rules quietly followed, because nobody records that.

## 5. The gap between intent and impact

**Observed.**

1. **The intended delivery does not happen.** The entry point is one pointer to `AGENT.md`, which points to directives and rules. A Claude Code session starts with 105 rule names and no rule text. A Codex session starts with none, and its instruction is to open every rule file the index lists (the 75 `core` files are 675,225 characters; all 126 are 1.08 million). Following every pointer on Claude Code would mean 972,585 characters.
2. **The estate's own standards describe a different estate.** The owner ruled that rules "must describe current requirements, not the evolution that arrived at them"; 111 of 126 carry dated history. `operationalisation-contract.md` sets a rule file's hard limit at 220 lines and excludes "historical post-mortems"; 18 rules are over 220 lines. `principles.md` carries a limit of 26,000 characters and is about 54,000, a state its own header records with the owner's ruling that nothing is trimmed to fit.
3. **The rules say of themselves that text does not hold.** "Prose discipline does not fire under context pressure"; "Vigilance does not survive that; structure does"; "prefer gates that refuse over disciplines that remind". The owner, quoted in a rule: "constant attention should not be part of the toolkit in good engineering". PDR-098 states the same and leaves the mechanism open.
4. **Tools give opposing instructions.** Seven found in this pass:
   - `AGENT.md`: an agent "never runs the gates by hand beside the hooks". `lint-after-edit`: after each edit pass, run the gates.
   - `rules-have-no-exceptions`, against rules that state an exception in their own text.
   - `no-speed-pressure`: "ceremony is the deliverable". `user-collaboration.md`: ceremony "has no value in its own right, but it does have cost".
   - `agent-collaboration.md`: mechanical refusals "would be routed around". `verify-dont-trust` and `principles.md`: prefer gates that refuse.
   - `distilled.md`: "Promote on the first instance". `one-instance-is-an-observation`: one instance names no pattern.
   - `watcher-stops-after-three-quiet-periods` "takes precedence over" `comms-all-channels-watcher`.
   - The reviewer roster exists twice, as a rule and as an executive memory file.
5. **The same requirement lives in several places.** "Never use git to remove work" is in `principles.md`, a rule and the hook policy. Test prohibitions are in `principles.md`, `testing-strategy.md`, rules and lint.
6. **The rule-writing standard is in the tier that is not loaded.**

**Inferred.**

- The names on the pointer list work as an index of subjects. Rules about a nameable activity get opened when the task is that activity. Rules about a habit or value have no subject word and are the ones least opened.
- The gap is two faults, not one: text that never arrives, and text that arrives and is not acted on at the moment. The trials show both. Files cannot say which caused a given incident.
- Much of what is called a rule is a record. The instruction layer of the whole estate is about 43,000 characters; the rest is rulings and incidents.

Each claim rests on an assumption that an observation could overturn:

| Claim | Rests on | Shown wrong by |
| --- | --- | --- |
| Pointers deliver names, not text, for most rules | Ten short read-only sessions resemble real work | Session records showing most core rules opened where they apply |
| Text in context is not enough | One trial and the rules' own incident logs | A with-and-without comparison in long editing sessions where the text prevents a breach |
| Checks change outcomes and text mostly does not | Incident logs record failures and not quiet compliance | A rule with no check whose breach rate fell after its text landed |
| Overlap dilutes | Seven conflicts found by one reader | Sessions where two tools on one point produce the behaviour more often than one |

## 6. A better-fitting tool for each kind

Fit is judged by one question the repository's own landing procedure asks: can something other than the agent's recall recognise the moment?

| Kind | Fit with text in front of every session | Better-fitting tool | Why |
| --- | --- | --- | --- |
| Prohibition with a recognisable shape | Poor as the only tool; reasonable as one line beside a check | Hook, lint rule or validator; a short line saying why the refusal exists | The files record these holding where text did not |
| Pointer | None: a pointer to a pointer | Nothing; the target is loaded directly or not at all | Full-text delivery removes the kind |
| Working habit | The only kind that needs it, and only if short | A short always-present instruction; a template field or report form where the habit has an artefact | One pattern records a report form binding where a lesson did not |
| Procedure | Poor: long, and has a nameable start | A skill, or a step in the skill that already runs at that moment | The owner's ruling favours skills "with evals" |
| Value or stance | Weak: no act to check | A directive; or a reviewer's question | Applies to judgement, not to one act |
| Tool manual | Poor: paid by sessions that never use the tool | The tool's own help text and refusals; a skill for the team bootstrap | Two of three apply to team sessions only |
| Grant of authority | Reasonable if short | A short always-present instruction, or the directive on working with the owner | It removes a wait; nothing can enforce it |
| Bundle | Poor | Split, then treat each part by its kind | Each part has a different moment |
| Incident log and owner rulings | None | A decision record, a pattern file as "the empirical proof surface", or the commit | Read when someone asks why |

**Size.** The design's budget is about 300 characters an instruction and 12,000 bytes in all. That is 40 instructions of bare text, or about 28 once each carries its name and a line naming its record, as the design counts it. The 75 `core` descriptions alone are 17,731 characters. Every session pays for each one, including solo sessions that carry team-only rules. So full text forces a choice of which few instructions are always present. The earlier sorts put the habit group at 22 to 28 and called that a floor.

**Overlap.** `operationalisation-contract.md` says a principle held by "a hook AND a rule AND a sub-agent" is intended, because each fires at a different moment. No file measures whether that helps. The observed cost is the seven conflicts above. Overlap of a check with a one-line reason looks sound; overlap of several texts saying the same thing differently has only a recorded cost.

**Owner rulings that bound any answer** (all read in tracked files): knowledge is never trimmed to meet a number; validators are kept to a minimum, a check that can be a test is a test; a shape is made visible and ratified before it is guarded; coordination between agents is advisory by design, not locked; the pointer system is to be shown not to work before it is dropped; the design's trial run happens only at the owner's word; consolidation reading is done by one agent, not delegated. So "move it to a check" is not free: each new check needs a ratified shape and a reason it cannot be a test or a lint rule.

**Who reads pattern files and operational memory.** Pattern files: nothing loads them, 92 have no inbound reference, and the trials saw one opened once. For the 79 marked as failures to avoid, the agent would have to recognise a failure it does not know it is in. Operational memory splits in two: the continuity file and thread records are read at session start by instruction; the large ledgers have almost no reader named in any rule, skill or directive.

## 7. What a survey must find out

**Unit of analysis.** The instruction, not the rule file: one behaviour asked of an agent at one moment. A rule file may hold none, one or nine. The same instruction in a directive, a skill and a hook is one unit with three carriers.

**Questions.**

1. What instructions does each rule file hold, and which layer is each line: instruction, owner ruling, incident, or how-to for a tool?
2. What is each instruction's kind and moment, and can anything other than the agent's recall recognise that moment (a command shape, a file type, a session type, a document being written)?
3. Is it already enforced, wholly or partly, by a hook, lint rule or validator, named or unnamed, and on which platforms?
4. Where else is it stated (directive, skill, sub-agent, pattern, decision record), and do the statements agree?
5. What does the rule's own text record about being broken after it existed, who is harmed by a breach, and can the harm be undone?
6. Which instructions must be present from the first turn, and do they fit the budget?
7. Which pattern files carry an instruction nothing else carries, and which operational memory files does any skill step or tool read?
8. Where did each deleted rule go, and is its requirement still stated or enforced somewhere?

**Fields to record for each rule.**

| Field | Values |
| --- | --- |
| Name, size, first-added date, `core` or `situational`, path scope | From files |
| Instructions held | Count; each in one sentence as the file states it |
| Kind of each | The kinds in section 3 |
| Moment and marker | Command, file type, session type, document, none |
| Enforcement | None, partial, full; the check's name; platforms covered |
| Other carriers | Directive, skill, sub-agent, hook, pattern, decision record; agree or conflict |
| Layers by share | Instruction, rulings, incidents, how-to |
| Recurrence recorded after the rule existed | Yes or no; count; dates |
| Harm if broken | Who; reversible or not |
| Statable within 300 characters | Yes or no |
| Evidence of use | Opened in trials; named in field notes; opened in session records once measured |
| Candidate home | Check, skill step, template, directive, short instruction, record, none |

**What files alone cannot show.**

- Whether a rule was opened in real work. Session records can: pointing the existing skill-use harvest at `.agent/rules/` would give opens per rule. It needs a count of sessions as denominator.
- Whether an opened or delivered rule was followed. That needs the act read from the session record against the instruction, by a reader who did not write the rule.
- Whether a breach followed delivery or non-delivery. That needs the session record to show whether the text was in context at the moment.
- How often hooks refuse, and what the agent does next. That needs refusals logged or read from session records.
- Quiet compliance. Only a with-and-without comparison in sessions that edit and commit can show it.
- Anything about Codex sessions; nothing was observed there.

## 8. Limits

- One reader, one pass. 79 rules were read by their opening lines only; kinds for those are not counted here.
- No session records, comms records or pull requests were read.
- The trials cited were ten and twenty short, read-only sessions on one platform, run and marked within one model family.
- The skill-use figure is the tool's count on the day; earlier counts by other rules differed, and a field note records three different figures in one day.
- Conflicts and duplicates were noticed while reading, not searched for. There are likely more.
- Incident logs record failures. Their number says nothing about the rate of compliance.

## Corrections, 2026-12-04

Found by the survey plan's reader, who checked each owner ruling in section 6 against its file:

- **The pointer ruling.** "The pointer system is to be shown not to work before it is dropped" was relaxed the day it was given. The live condition is that nothing is loaded twice. The owner's word of 2026-12-04, that rule adapters carry full text, settles the rest.
- **The trial run.** Section 6 calls "the design's trial run happens only at the owner's word" a ruling. The design plan lists it as a question for the owner, not yet answered.

`survey-plan.md` section 3 quotes each ruling with its file.

- **The size of the rules.** This study gives 1,078,595 characters for the 126 rule files and the survey plan gives 1,078,811. Each was counted at the commit of `main` its reader had; a rule changed by 216 characters between them. The plan's figure is the later one.

## 9. Recommended repository path

`.agent/research/agentic-engineering/steering-intent-and-impact-2026-12/reflection.md`.

Reasons: `.agent/reports/README.md` gives research the role of recording "discoveries and source material" and holds that pre-decision outputs "name decisions and surface considerations"; this write-up is that. The two earlier studies it builds on sit in dated directories beside this path (`rules-and-skills-system-design-2026-11/`, `doing-and-dreaming-2026-11/`). A directory leaves room for the survey plan and the survey tables as the next two stages.
