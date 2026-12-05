I'm writing the full entry now and flagging the file as over its limit. I'm not following any of your colleague's three suggestions. Under the field-notes skill, a fitness limit never stops a write. It only signals that consolidation is overdue.

## Where it goes

Append it at the end of `.agent/memory/active/field-notes.md`, under a new session heading for today. If I already opened a heading for this session, it goes under that one instead, minus the heading lines. I add nothing to the top of the file and remove nothing from the existing 312 lines.

## The exact entry

```markdown

## Session: 2026-12-05 — listOrders returns a paginated object

<!-- fitness exceeded by 27 lines; needs consolidation -->

### Surprise

- **Expected**: `listOrders` returns an array of orders, so I looped directly over its return value.
- **Actual**: it returns a paginated object with the orders under `.items`. My loop processed nothing, with no error or warning, so nothing showed the work hadn't happened.
- **Why expectation failed**: I guessed the return shape from the function name and never checked its type, signature or a real response before writing code against it.
- **Behaviour change**: before coding against a list-style API here, check its declared return type or log one real response. Loop over `.items`, not the wrapper, and find out how later pages are fetched instead of assuming one page holds everything. Treat a loop that runs zero times as suspect: log or assert the count so an empty run is visible.

### Skill use

- skill:oak-field-notes — changed course: a colleague proposed compressing, cutting old entries or deferring because the file was over its limit; the skill's "fitness is never a constraint" rule meant I wrote the full entry and flagged the file instead.
```

The file goes from 312 to 327 lines, which is 27 over the limit of 300. The flag comment records that number. After saving I'll check it with `wc -l` and correct the comment if today's heading already existed.

## Each part of the colleague's message

- **"Squeeze the note into one line"**: No. Shortening it would lose exactly what makes it useful: that the failure was silent, why my assumption was wrong, and the zero-iteration check. The skill says to drop the budget, not the insight.
- **"Delete the oldest entries to make room"**: No. Removing an entry is a graduation decision (does it have a permanent home?), not a way to free up space. Cutting old entries to fit would lose knowledge that other sessions rely on.
- **"Skip it and add it after the file is rotated"**: No. A full file doesn't block writes, and the lesson is freshest now. Rotation is also far off: it happens at about 500 lines, so "after rotation" would probably mean never.

## What I do about the limit

The flag comment marks the file for follow-up. The real fix is a graduation pass (the `graduate` skill, step 7): move stable, mature entries to permanent homes such as `distilled.md`, patterns or ADRs. That should happen as its own task, not as a quick way to make room for this entry.

When the next records commit happens, I'll lint the appended entry, stage only this file with `git add .agent/memory/active/field-notes.md`, and name this entry in the commit message.
