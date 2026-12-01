# Skill canonical template

Copy the block below into a new `SKILL-CANONICAL.md`, then follow the
guidance under it. The same guidance governs a rewrite of an existing
skill's description or title.

```markdown
---
name: skill-name
classification: active
description: "<What it produces, verb first>. Use when <the situations that call for it>. Not for <the nearest neighbour> (<that skill's name>)."
---

# Skill Name

## Applicability

- **Use when**: <the situations in full, with the surfaces and files they touch>
- **Not for**: <each near miss, and the skill or rule that owns it>
- **Right looks like**: <the observable shape of doing it well>
- **Wrong looks like**: <the named failure shapes>

## <First section of the procedure>
```

## The description

The description is what a session reads when it decides whether to open
the skill. It is at most 250 characters, each Unicode code point counted
once, on one line.

1. **First sentence: what the skill produces.** Start with the verb.
   Name the outcome, never the mechanism, and never "This skill".
2. **`Use when`: the trigger.** Write the situations in the words a
   session would think at that moment: the task, the surface, the file.
3. **`Not for`: the nearest neighbour.** Include it only when another
   skill or rule owns a situation that reads like this one, and name
   that owner in parentheses. Leave the clause out when there is none.
4. **Leave the rest to the body.** History, dates, host profiles, how the
   skill works, and what right and wrong look like belong in the body.
5. **Quote the value** when it holds a colon followed by a space.

Three that meet the bar:

| Skill | Description | Characters |
| --- | --- | --- |
| `commit` | Create a conventional commit that passes this repository's hooks, staged by explicit path. Use for every commit, in any checkout. Not for pushing or opening a pull request (pr-lifecycle). | 187 |
| `parallax` | Orchestrate a proportionate end-to-end inquiry: frame, design, investigate, synthesise, decide, audit. Use when a consequential task is ambiguous, contested or novel. Not for one isolated stage (a parallax-\* sibling) or simple retrieval. | 237 |
| `author-skills` | Create or revise a skill under `.agent/skills/` and render its adapters, to the estate's standard. Use when adding, changing or registering a skill, or deciding whether guidance belongs in one. Not for rules (author-rules). | 223 |

Count a draft with `python3 -c 'import sys; print(len(sys.argv[1]))' "<description>"`,
which counts code points as the skill-form validator does.

## The title

The canonical has one H1, and it is the skill's name: hyphens written as
spaces, each word capitalised. `user-value` is `# User Value`;
`start-right-quick` is `# Start Right Quick`. A word with an established
written form keeps it: `tsdoc` is `# TSDoc`, `docs-adr` is `# Docs ADR`.
The title carries no subtitle, dash or parenthesis. What the skill does
is the description's first sentence.

## The Applicability section

`## Applicability` sits directly under the title and calibrates a reader
who has already opened the skill. It expands the description's two
clauses and adds the two the description has no room for: what right
looks like and what wrong looks like. It never replaces the trigger in
the description, because a session that has not opened the skill cannot
read it.

When an existing description is shortened, its former text moves into
this section word for word, so nothing it said is lost before the body is
next revised.
