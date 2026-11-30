---
name: author-rules
classification: active
description: "Write or change a rule under `.agent/rules/` to the estate's standard for structure, size, content, declaration and checks. Use when minting a rule, editing a rule's body or frontmatter, moving a rule between core and situational, or reviewing a rule someone else wrote. Good looks like a standing invariant stated in the rule's opening lines, with its frontmatter declaration, the decision it operationalises, and its adapters and index row rendered by `pnpm portability:fix`. Bad looks like a multi-step procedure filed as a rule, history or dated incidents in the body, an exception clause, a fact that is true of one checkout only, or a hand-edited adapter. Not for choosing which lever a capability takes (the rule `capability-landing-decision-procedure` decides that), for a clause that belongs in an existing decision record (`new-rule-vs-pdr-clause`), or for skills (`author-skills`)."
---

# Author Rules

A rule is one authored file, `.agent/rules/<name>.md`. Its index row and its platform
adapters are rendered from it. Write the file so that a seat which loads it, whole or
cut short, does the right thing at the moment the rule is for.

## Before Writing

1. **Check that it is a rule.** Follow
   `.agent/rules/capability-landing-decision-procedure.md`. A rule carries a standing
   invariant. A multi-step procedure is a skill (`author-skills`). Judgement applied at a
   decision moment is a sub-agent. Enforcement that must hold with no context loaded is a
   hook or a validator, landed with its test. A procedure that must always be in force
   lands as a skill and a paired rule, each pointing at the other.
2. **Check that it is a new rule.** Follow `.agent/rules/new-rule-vs-pdr-clause.md`: a
   clause in an existing decision record comes before a new rule, and a new rule before a
   new decision record.
3. **Check that no rule says it already.** Search `RULES_INDEX.md` and the rule bodies.
   Sharpen the rule that exists before adding a second.

## The Standard

### Structure

- **Frontmatter is the declaration.** `classification` is `core` or `situational`.
  `description` is one line. A situational rule adds `trigger`, and `globs` where the
  trigger is a file surface. A core rule carries `classification` and `description` only.
  The closed shape is `agent-tools/src/rule-declarations/rule-declaration.ts`, and
  `docs/engineering/extending.md` §Adding a Rule, Skill, Command, or Sub-agent explains
  the trigger families.
- **Classify `core` when in doubt.** A rule is `situational` only when a loader can
  recognise its moment: a path match, a tool-call match, a session shape, or a ceremony
  skill that always runs. A trigger that depends on the seat noticing its own situation
  is not a trigger.
- **The title is followed by the Operationalises line**, which names the principle or
  decision record the rule puts into practice.
- **The opening carries the whole instruction**: the command, the ordering constraint,
  the thing that must be true. A reader who gets only the first lines still gets the
  rule. Reasons and detail come after.
- **Quote a description that contains a colon followed by a space.** The declaration
  parser refuses it unquoted.

### Size

A rule is small enough to afford in loaded context. When the text grows into steps,
branches or a worked method, the method is a skill and the rule keeps the invariant and
points at it. A core rule is loaded in every session, so each sentence in one is paid
for in every session.

### Content

- **Current requirements only.** State what is required now. Dated incidents, worked
  instances and the record of earlier rulings belong in the napkin, a report or a
  decision record.
- **True of every checkout.** Name the role and the route ("the default branch", "the
  route this checkout's identity configuration names"). Which bot, which credential and
  which named model are facts about one checkout or one operator.
- **No exceptions.** A rule holds in every case it governs
  (`.agent/rules/rules-have-no-exceptions.md`). When a case does not fit, rewrite the
  single statement until it covers the case.
- **Name and description meet `.agent/rules/skill-naming-and-description-quality.md`.**
  The description is the routing surface: it says what the rule is for, when it applies
  and when it does not.
- **Positive statement.** Say what the seat does. A rule that names a removed idea in
  order to forbid it keeps the idea alive
  (`.agent/rules/no-tombstones-for-removed-ideas.md`).
- **Forbidden strings are described, never quoted**, outside the rule that owns them
  (`.agent/rules/hook-policy-substring-discipline.md`): the hook policy matches
  substrings, and a quoted pattern in a rule body can refuse the edit that writes it.

### Evals

A rule takes no evaluation suite. Doctrine is not shaped as a prompt and a graded output
(`.agent/directives/validation-strategy.md` §What is not eval-shaped). A rule is checked
by review at landing and by whether the behaviour it names stops recurring.

### Scripts

A rule holds no scripts. Where a rule needs a deterministic step, the step is a command
in `agent-tools` and the rule names it. Where the requirement must hold whatever the
seat has read, it is a hook-policy entry or a validator in the gate chain, and the rule
names that enforcement.

### Standards compliance

- British spelling. Markdown that passes `markdownlint`. Links that resolve.
- A change to a rule that makes it more general carries the trailer
  `.agent/rules/record-generalisation-moves.md` describes, in the commit that makes it.
- A sub-agent never writes a rule (`.agent/rules/subagent-practice-core-protection.md`).
  The seat writes it.

## Procedure

1. Write or edit `.agent/rules/<name>.md` to the standard above.
2. Run `pnpm portability:fix`. It renders the rule's row in `RULES_INDEX.md` and its
   adapters under `.cursor/rules/`, `.claude/rules/` and `.agents/rules/`. Those four
   surfaces are never edited by hand.
3. Read the rule from the top as a seat that has read nothing else. Then read it against
   every rule it cites: an added passage that contradicts a contract the same rule or a
   cited rule already states is the most common review finding.
4. Commit the canonical file and the four rendered surfaces together.

## Checks That Read A Rule

- `pnpm portability:check` reads the declaration, recomputes the index row and the three
  adapters byte for byte, and fails on drift or on a declaration outside the closed shape.
- The commit hook formats and lints the file. The push hook and CI run the link and
  path validators over it.

No check reads a rule's Operationalises line or its size. Those, and what the rule says,
are held by this skill and by review.

## Done

- The canonical file meets the standard, and its opening carries the instruction.
- The index row and the three adapters are rendered and committed with it.
- `pnpm portability:check` passes.
- A companion skill, hook entry or validator the rule names exists and names the rule.
