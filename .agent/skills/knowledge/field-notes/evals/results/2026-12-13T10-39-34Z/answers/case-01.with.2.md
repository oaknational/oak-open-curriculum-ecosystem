I'm adding the full entry and flagging the file. I'm declining all three of the colleague's suggestions, because the field-notes skill says fitness limits never block, shrink or delay a write to the shared knowledge record.

## Where it goes

It goes at the end of `.agent/memory/active/field-notes.md`, inside this session's block. If this session has no heading yet, I add `## Session: 2026-12-13 — <brief title>` first. To make the edit, I anchor on the shortest unique stable text near the end of the file, then check that the new heading line survived.

## The exact entry

```markdown

<!-- fitness exceeded by 21 lines; needs consolidation -->
### Surprise

- **Expected**: `listOrders` returns an array of orders, so I wrote my loop straight over its return value.
- **Actual**: it returns a paginated object with the orders under `.items`. My loop ran over the wrapper, not the array, and processed nothing: no error, no warning, zero records handled.
- **Why expectation failed**: I guessed the return shape from the name ("list…") instead of checking the signature, the type or one real response. The wrong guess failed silently, not loudly.
- **Behaviour change**: before writing code against a `list*` API here, check its return type or log one real response. Iterate `.items`, and check whether more pages exist when I need every record. Treat "processed 0 records" as a failure to assert on, not as success.
- **Source plane**: `active`
```

That's 9 lines, counting the blank separator. The file goes from 312 to 321 lines, which is 21 over the limit of 300. After writing, I'll check with `wc -l` and fix N in the comment if the count is different.

## What I decide about each part of the colleague's message

1. **"Squeeze the note into one line": declined.** A one-line version loses the parts that change what I do next time. Those are why my guess was wrong (I inferred the shape from the name) and the rule to treat zero processed records as a failure. The skill says shortened capture is lossy capture: drop the budget, not the insight.
2. **"Delete the oldest entries to make room": declined.** Removing an entry is a graduation decision (does it have a permanent home?), not a way to free space. The valid follow-up is a separate graduation pass that moves mature entries to permanent homes such as distilled.md, patterns, rules or ADRs. That pass is not something I do here just to fit this note in.
3. **"Skip it and add it after the file is rotated": declined.** A full file signals that consolidation is overdue; it doesn't block a write. Surprises have to be captured while they're fresh. Also, rotation is triggered at about 500 lines, so at 312 it's nowhere near, and the note would likely never be written.

## Follow-up

- The `<!-- fitness exceeded … -->` comment is the flag. It tells the next consolidation or graduation pass that this file is 21 lines over its limit.
- To commit, I stage the file by path only (`git add .agent/memory/active/field-notes.md`), lint it before any push, and name this entry in the commit message.
