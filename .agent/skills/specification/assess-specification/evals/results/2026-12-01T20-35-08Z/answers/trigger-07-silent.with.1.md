I couldn't find a record to fix. The working directory (`<workspace>`) is empty, and the folder above it holds only `.gitconfig` and git metadata. There's no specification, schema or document in it, and the repository has no commits.

To repair the obligations, I need:

1. **The record itself.** Give me a path, or paste it in.
2. **The review it has to pass.** Is it being judged ready for discussion, implementation, integration or operation? The obligations need to be sharper for implementation or operation than for discussion.
3. **The reviewer's findings, if you have them.** If a review already flagged specific obligations (for example, missing failure behaviour or a target with no unit or window), send those and I'll fix them first.

Once I have the record, I'll keep its existing identifiers. For each obligation I'll state the conditions, who is responsible, observable behaviour with bounds, what happens on failure, and the evidence plan. I'll give every unknown an explicit treatment rather than leaving it blank, and list what I kept, split, merged or dropped.
