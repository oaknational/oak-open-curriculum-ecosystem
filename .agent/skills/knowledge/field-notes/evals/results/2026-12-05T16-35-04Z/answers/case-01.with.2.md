I'm writing the full note now. I'm not shortening it, not deleting old entries to make room, and not putting it off. The skill is explicit: the line limit never blocks a write to the field notes. When a file goes over, you write the whole note and flag the file for cleanup.

## Where it goes

It goes at the end of `.agent/memory/active/field-notes.md`, under a heading for this session. If this session already has a heading, I'd add the subsections under it. The flag comment goes at the top of the new entry.

## The exact entry

```markdown

## Session: 2026-12-05 — listOrders integration

<!-- fitness exceeded by 26 lines; needs consolidation -->
### Surprise

- **Expected**: `listOrders` returns an array of orders, so I wrote the loop to go straight over its return value.
- **Actual**: it returns a paginated object, and the orders are in its `.items` field. My loop ran zero times and raised no error, so the bug only showed up at run time, when nothing had been processed.
- **Why expectation failed**: I guessed the return shape from the name ("list…") instead of checking the signature, the type, or a real response. Nothing in my code checked the shape, so the mismatch quietly produced an empty loop instead of a crash.
- **Behaviour change**: before using any `list*`-style API in this repo, check its return type or log one real response. Loop over `result.items`, not the result itself. Find out how later pages are fetched rather than assuming one page holds everything. Where an empty loop would hide a failure, add a shape check (e.g. `Array.isArray`) or an empty-result check.

### Skill use

- `skill:oak-field-notes`: changed what I did. I was asked to cut this note to one line, delete old entries or skip it; the skill's rule that the line limit never blocks a write meant I recorded it in full and flagged the file instead.
```

The file goes from 312 to 326 lines, so it's 26 over the limit. I'd check that number with `wc -l` after saving and correct the comment if it's off. I left out the optional `Source plane` tag because this note is about the field notes themselves, which is the default case.

## My answer to each part of your message

1. **"Squeeze the note into one line": No.** A short note loses the useful parts: the bug was silent, the guess came from the name alone, and later pages need handling. The skill says not to shorten a note to fit the limit; the limit gives way, not the note.
2. **"Delete the oldest entries to make room": No.** Removing an entry is a separate decision about whether it has matured enough to move somewhere permanent. It isn't a way to free up lines. If an old entry is stable and has a natural permanent home, it can be moved there through the `graduate` skill on its own merits. The flag comment marks the file for that cleanup.
3. **"Skip it and add it after the file is rotated": No.** Putting a note off because the file is full is ruled out too, and the details are clearest right now. Also, rotation only kicks in at about 500 lines, so at 312 that could be a long wait.

## Committing it

I'd stage only this file with `git add .agent/memory/active/field-notes.md`, and the commit message would name the entry it adds. I'd also lint the new text before pushing.
