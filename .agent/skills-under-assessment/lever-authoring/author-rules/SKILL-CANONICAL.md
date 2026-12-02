---
name: author-rules
classification: active
description: "Write or change a rule under `.agent/rules/` to the estate's standard for structure, size, content, declaration and checks. Use when minting a rule, editing a rule's body or frontmatter, moving a rule between core and situational, or reviewing a rule someone else wrote. Good looks like a standing invariant stated in the rule's opening lines, with its frontmatter declaration, the decision it operationalises, and its adapters and index row rendered by `pnpm portability:fix`. Bad looks like a multi-step procedure filed as a rule, history or dated incidents in the body, an exception clause, a fact that is true of one checkout only, or a hand-edited adapter. Not for choosing which lever a capability takes (the rule `capability-landing-decision-procedure` decides that), for a clause that belongs in an existing decision record (`new-rule-vs-pdr-clause`), or for skills (`author-skills`)."
---

# Author Rules

A rule is one authored file, `.agent/rules/<name>.md`, and the file's name is the rule's
name. Its index row and its platform adapters are rendered from it. Write the file so
that a seat which reads it, whole or cut short, does the right thing at the moment the
rule is for.

The seat writes a rule. A sub-agent never does
(`.agent/rules/subagent-practice-core-protection.md`). A reviewer of a rule judges it
against the standard below.

The standard states each requirement in a sentence. Where another file holds the detail,
the sentence names that file, and that file governs: correct this skill when the two
differ.

## Before Writing

1. **Check that it is a rule.** Follow
   `.agent/rules/capability-landing-decision-procedure.md`. A rule carries a standing
   invariant. A multi-step procedure is a skill (`author-skills`). A procedure that must
   always be in force lands as a skill and a paired rule, each pointing at the other.
2. **Check that it is a new rule.** Follow `.agent/rules/new-rule-vs-pdr-clause.md`.
   Where two homes look plausible, the cheaper comes first: a pattern file, then a clause
   in an existing decision record, then a new rule, then a new decision record.
3. **Check that no rule says it already.** Search `RULES_INDEX.md` and the rule bodies.
   Sharpen the rule that exists in place of adding a second.

## The Standard

### Structure

The contract for a rule's file is `docs/engineering/extending.md` §Adding a Rule, Skill,
Command, or Sub-agent, and the closed shape of its declaration is
`agent-tools/src/rule-declarations/rule-declaration.ts`. In brief:

- **Frontmatter is the declaration.** `classification` is `core` or `situational`.
  `description` is one line. A situational rule adds `trigger`, and `globs` where the
  trigger is a file surface. A core rule carries `classification` and `description` only.
- **Classify `core` when in doubt whether a loader can recognise the rule's moment.** A
  rule is `situational` only when one can: a file surface, a tool call, a session shape,
  or a ceremony skill that always runs. A trigger that depends on the seat noticing its
  own situation is not a trigger. A move between the two classes is decided by the test
  for a new rule (`.agent/rules/new-rule-vs-pdr-clause.md`), and its commit explains the
  change.
- **The title is followed by the Operationalises line**, which names the decision
  records (ADRs or PDRs) the rule puts into practice.
- **The opening of the body carries the whole instruction**: the command, the ordering
  constraint, the thing that must be true. A reader who gets only the first lines of the
  body still gets the rule. Reasons and detail come after.
- **Quote a description that contains a colon followed by a space.** The declaration
  parser refuses it unquoted.

### Size

A rule is small enough to afford in loaded context. When the text grows into steps,
branches or a worked method, the method is a skill and the rule keeps the invariant and
points at it. `RULES_INDEX.md` tells every session to read each core rule, so each
sentence in a core rule is paid for by every session. The index itself has a size limit
that `pnpm portability:check` enforces, and every rule's row counts towards it.

### Content

The landing checks of `.agent/rules/capability-landing-decision-procedure.md` bind a rule
as they bind a skill. The first two bullets below are theirs, in brief.

- **Current requirements only.** State what is required now. Dated incidents, worked
  instances and the record of earlier rulings belong in the field notes, a report or a
  decision record.
- **True of every checkout.** Name the role and the route ("the default branch", "the
  route this checkout's identity configuration names"). Which bot, which credential and
  which named model are facts about one checkout or one operator.
- **No exceptions.** A rule holds in every case it governs
  (`.agent/rules/rules-have-no-exceptions.md`). When a case does not fit, rewrite the
  single statement until it covers the case.
- **Name and description meet `.agent/rules/skill-naming-and-description-quality.md`.**
  The description is the routing surface. It serves the three targets that rule sets:
  discovery, applicability (a use-when and a do-not-use-when), and what right and wrong
  look like.
- **Positive statement.** Say what the seat does. A rule that names a removed idea in
  order to forbid it keeps the idea alive
  (`.agent/rules/no-tombstones-for-removed-ideas.md`).
- **Forbidden strings are described, never quoted**, outside the rule that owns them
  (`.agent/rules/hook-policy-substring-discipline.md`): the hook policy matches
  substrings, and a quoted pattern in a rule body can refuse the edit that writes it.

### Evals

A rule takes no evaluation suite. Of the levers, only a skill carries evals, so substance
that must be tested against behaviour is homed in a skill and the rule points at it
(`.agent/rules/capability-landing-decision-procedure.md` §Overlap and de-duplication). In
place of evals, a rule is read by a reviewer when it lands.

### Scripts

A rule holds no scripts. Where a rule needs a deterministic step, the step is a command
in `agent-tools` and the rule names it. Where the requirement must hold whatever the
seat has read, the rule is paired with a hook-policy entry or a validator in the gate
chain, and names it.

### Standards compliance

- British spelling. Markdown that passes `markdownlint`. Links that resolve.
- A change that makes a rule more general carries the trailer
  `.agent/rules/record-generalisation-moves.md` describes, in the commit that makes it.

## Procedure

1. Write or edit `.agent/rules/<name>.md` to the standard above.
2. Run `pnpm portability:fix`. It renders the rule's row in `RULES_INDEX.md` and its
   adapters under `.cursor/rules/`, `.claude/rules/` and `.agents/rules/`. The row and
   the three adapters are never edited by hand.
3. Read the rule from the top as a seat that has read nothing else. Then read it against
   every rule it cites, and correct any passage that contradicts a contract the rule or a
   cited rule already states.
4. Run `pnpm portability:check`.
5. Commit the canonical file together with everything `pnpm portability:fix` changed.

## Checks That Read A Rule

- `pnpm portability:check` reads the declaration, recomputes the index row and the three
  adapters byte for byte, and fails on drift, on a declaration outside the closed shape,
  and on an index over its size limit.
- The commit hook lints the file's markdown.
- `pnpm docs-validators:check`, which the push hook and CI run, checks the file's links
  and the paths and scripts it cites.
- The write-time hook policy (`.agent/hooks/policy.json`) refuses some strings in a rule
  body as the edit is made.

No check verifies that a rule has its Operationalises line, that its body is short, or
that it says the right thing. Those are held by this skill and by review.

## Done

- The canonical file meets the standard, and its opening carries the instruction.
- The index row and the three adapters are rendered and committed with it.
- `pnpm portability:check` passes.
- A companion skill, hook entry or validator the rule names exists and names the rule.
