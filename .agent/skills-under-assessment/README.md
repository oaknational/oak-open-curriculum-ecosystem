# Skills under assessment

Skills here are not loaded. No adapter is generated for them and no session
lists them. Each one waits on the
owner's decision: update it, bring it back, fold it into something else,
or remove it.

The files keep the family layout they had under `.agent/skills/`, so a
skill that comes back moves to the same place.

## Why a skill is here

No session on the owner's machine had invoked any of these when they
moved, and nothing a session loads instructed it to read them.

The test is what reads the skill. A skill named by a directive, a rule or a
session workflow is operating procedure; one read by another active skill,
a sub-agent template or a test is that reader's dependency. Both stay
active however rarely they are invoked
(`.agent/reference/operating-procedure-skills.md`). A skill read only by a
guide for people, or by a pipeline outside the session, moves here, and
that reader is pointed at the new path. Two are in that last case, and the
table says which.

Some are here for a different reason: the owner judged the skill unfinished
or superseded and moved it at his word, whatever read it. The table quotes
him. A test that checks such a skill's own files against each other moves
its paths with the skill and keeps running; it guards the files and does
not need the skill loaded.

## What to decide for each

| Skill | Question to answer |
| --- | --- |
| `reviewer-companions/accessibility` | Is this better as a component of the `accessibility-expert` sub-agent? |
| `reviewer-companions/architecture` | Is this better as a component of the `architecture-expert` sub-agent? |
| `reviewer-companions/config` | Is this better as a component of the `config-expert` sub-agent? |
| `reviewer-companions/docs-adr` | Is this better as a component of the `docs-adr-expert` sub-agent? |
| `reviewer-companions/react-component` | Is this better as a component of the `react-component-expert` sub-agent? |
| `reviewer-companions/security` | Is this better as a component of the `security-expert` sub-agent? |
| `reviewer-companions/subagent-architecture` | Is this better as a component of the `subagent-architect` sub-agent? |
| `lever-authoring/author-skills` | The standard now lives in a rule and a template. Does anything here remain that neither holds? |
| `lever-authoring/author-rules` | Does the rule-authoring standard belong in a rule and a template, as the skill standard does? |
| `knowledge/curator-pass` | Moved at the owner's word. Consolidate the knowledge-loop skills first: the same thing is said once, in one skill. Does a separate curator pass survive that? Its surface survey was one of two checks for state left in temporary files; the rule `important-state-not-in-temp-files` now names review alone. |
| `change-custody/deslop` | Does a platform ability or an official skill now do this? |
| `distillation` | Does `consolidate-docs` already cover this? |
| `domain-craft/project-spec-creation` | Do the `specification/` skills and `plan` already cover this? |
| `domain-craft/ui-design/design-system-usage` | Written for an earlier form of the Claude design system. Does the current one need a skill at all? The design-sync pipeline still reads these files from this location. |
| `domain-craft/ui-design/ui-visual-design` | Written for the front-end workspaces, where work is paused and is to be picked up again. Bring it back when that work resumes; check then what `frontend-design`, the official skill, already covers. |
| `orientation/working-with-agentic-ai` | A portable primer for people new to working with AI agents, moved here at the owner's word. `AGENT.md`, `CONTRIBUTING.md` and the orientation lens still point people to it, and it is read as a file from this folder. Is it better as a document under `docs/` than as a skill? |
| `domain-craft/ui-design/visual-comparison` | Written for the front-end workspaces, where work is paused and is to be picked up again. Bring it back when that work resumes; check then whether it is part of `visual-verification`, which stays active. |
| `go` | An experimental workflow for recursive loops built from kairos mechanisms alone; the owner: "incredibly powerful, but has since been superseded by loop and goal native mechanisms". Is anything in it not covered by those mechanisms? |
| `ground-truth-design` | The owner: "never worked well". The `ground-truth-designer` sub-agent still reads it for its method. Rewrite it, fold what works into the sub-agent, or delete both? |
| `ground-truth-evaluation` | Is this a reference of the search workspace's own guide? |
| `sif` | The Subagent Invocation Framework, with its two instruments inside it at `sif/instruments/`: `the-codex-dialogues` and `codex-helper`. The owner: "it was never finished. I think it could be amazing, but it needs care and thought first". What is the finished design, as one skill with its instruments as references and scripts? |
| `working-with-graphs` | The MCP app's manual acceptance guide cites this as its doctrine for graph tools. Is it better as a document beside that guide? |

## Bringing a skill back

Move its folder to the same path under `.agent/skills/`, bring its
description, title and body to the standard in
`.agent/rules/skill-naming-and-description-quality.md` and
`.agent/skills/skill-canonical-template.md`, run `pnpm skills:generate`,
and add it to `.agent/practice-index.md`.
