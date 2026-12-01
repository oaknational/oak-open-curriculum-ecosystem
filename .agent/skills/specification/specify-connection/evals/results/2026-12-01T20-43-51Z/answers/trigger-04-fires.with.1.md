I can't run the seam check yet because I can't find either endpoint. The working directory (`<workspace>`) is empty. The repo has no commits, and the only other file is `../.gitconfig`. I didn't find an API contract, a mapping tool, or any spec or version for either one.

I haven't written a seam contract. Without the real contracts it would be invented, and an invented "holds" before shipping is worse than no answer.

To do the check, I need:

1. **The API:** its name and exact version, and where its contract lives (OpenAPI or other schema, spec doc, or source). I specifically need what it guarantees about its subjects: identifiers and whether they stay stable, units, which fields are optional or nullable, pagination and ordering, error and retry behaviour, and how it handles deprecation.
2. **The mapping tool:** its name and exact version, and where its contract or source is. I need what it assumes about the API's subjects and what it promises to keep intact when it maps them (identity, meaning, units), plus what it rejects or drops.
3. **How the output will be used:** what consumers will do with the mapped subjects once this ships, and for which data or users.

A repo path, a branch, or a couple of file paths or URLs is enough to start. I'll then find each side's obligations and test whether they fit. That covers meaning and units surviving the mapping (passing the schema doesn't prove that), version skew, retries and duplicate effects, and partial failure. You'll get a clear verdict: holds, holds under named conditions, fails, or can't be decided from what you've given me. Any obligation that's missing will be traced back to whichever side owns it.
