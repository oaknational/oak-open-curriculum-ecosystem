I can't write this contract yet. The working directory is empty: there's no API spec, no consumer code and no docs. Admission requires both endpoints to be identified at exact revisions, and I don't have either. If I wrote one now, I'd be inventing obligations for both sides, and that isn't a contract either side could hold the other to.

I need four things:

1. **The API (the provider).** Its name and version or commit, and where its contract lives (an OpenAPI/JSON Schema file, docs, or source).
2. **The consumer tool.** What it is, its version, and either its code or a description of how it calls the API and uses the responses.
3. **What the tool relies on the API for.** What the tool does with the data. For example: "syncs records nightly into X," "shows Y to users," or "triggers payments based on Z." The answer decides which guarantees matter.
4. **What "mapping" means here.** Is it the field-to-field translation from API responses into the tool's model? Or is it the broader request/response relationship: auth, errors, pagination and versioning?

Pointing me at files is enough, for example "the spec is in `../api/openapi.yaml` and the tool is `../sync-tool/`."

Once I have those, you'll get:

- **What each side owes:** what the API guarantees and under what conditions, and what the tool assumes and must handle.
- **What the mapping keeps intact:** meaning, identity and units, plus what loss is allowed and when a value should be rejected. A field that's valid against the schema can still carry the wrong meaning.
- **Behaviour when things go wrong:** retries and duplicates, partial failures, pagination and ordering, auth scope, and what happens when one side changes version.
- **Counterexamples:** concrete cases where both sides are correct on their own but fail together.
- **A verdict:** whether the contract holds, holds only under named conditions, fails, or can't be decided from what you've given me.
- **Gaps in each side's own spec:** I'll list these as separate fixes for the owning side rather than quietly papering over them in the contract.

If neither side has a written contract yet, that's a different job: we'd first write down what the API itself promises, then come back to the mapping between them.
