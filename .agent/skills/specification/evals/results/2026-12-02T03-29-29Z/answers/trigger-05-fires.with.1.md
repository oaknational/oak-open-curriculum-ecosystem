I can't write this contract yet: I don't have either side of it. The working directory is empty, so there's no API spec, no code for the consuming tool, and nothing that says which version of either one we're talking about.

A contract like this records what the API actually guarantees and what the tool actually assumes, then checks whether the guarantees cover the assumptions. If I invented both sides, the result would look like a contract but bind nobody. So I need the following:

**Required**
1. **The API**: its name and exact version (a tag, commit or spec version), plus whatever currently defines it (OpenAPI/JSON Schema, proto, docs, or the source code).
2. **The consuming tool**: its name and version, plus what it relies on. The code or config that reads the API's responses is the most useful thing here, because that's where its real assumptions live.
3. **What "mapping" means here**: which fields or resources get converted into what in the tool. For example, API `order.amount` becomes the tool's `total_cents`.

**Helpful**
4. **How the tool uses the result**: what it does with the data, at what volume, and how fresh the data needs to be.
5. **Known problems or worries**: retries, pagination, nulls, units, time zones, versioning, permissions.

Once I have these, you'll get:
- **What each side owes**, taken from each side's own spec or code. Wherever a side's material says nothing, I'll list that as a gap rather than fill it in.
- **The mapping rules**: what has to stay intact (meaning, identifiers, units), what can be lost, and when the tool should reject data.
- **Failure handling**: what happens on errors, retries and partial results, and which changes on either side mean the contract has to be checked again.
- **A verdict on whether the API's guarantees cover the tool's assumptions**: yes, yes under stated conditions, no, or can't tell from what you've given me.
- **Concrete failure cases**, where each side is correct by its own spec but the pair still breaks. Examples: a field keeps its shape but loses its unit, or a retry creates a duplicate.
- **Missing obligations**, each sent back to the side that owns it.

Point me at the files or repos, or paste the specs, and I'll write it.
