I couldn't find a record to fix. The working directory (`<workspace>`) is empty, and the home directory above it has no Markdown, YAML, JSON or text files. Nothing was pasted into the chat either.

To repair the obligations, I need:

1. **The record itself.** Give me a file path or paste it in.
2. **The use it has to pass review for.** For example: discussion, implementation, integration with a named consumer, or deployment. The obligations are tightened against that use.
3. **The review findings, if you have them.** If a reviewer flagged specific obligations, send their comments so I fix those first and don't guess.

Once I have the record, I'll keep the existing obligation IDs and report what happened to each one (kept, split, merged or retired). Every obligation will state its conditions, who is responsible, an observable behaviour, its limits, what happens on failure, and how it will be checked. Every unknown will be marked as either blocking, needing a time-limited investigation, or an accepted risk signed off by someone with the authority to accept it.

This step only repairs the record. It can't award "passes review" itself; that's a separate assessment of the repaired version against the named use, which I can run once the fixes are in.
