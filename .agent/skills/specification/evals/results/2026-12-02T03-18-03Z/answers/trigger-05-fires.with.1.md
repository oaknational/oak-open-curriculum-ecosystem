I couldn't write the contract yet because there's nothing to build it from. The working directory (`<workspace>`) is an empty git repo with no commits. I found no API definition and no consuming tool.

A mapping contract between two sides has to come from what each side actually guarantees and expects. If I wrote it without those, I'd be making up both sides' commitments, which defeats the point of "both sides know what they owe."

**What I need from you:**

1. **The API:** its name and version or commit, and its contract source (an OpenAPI or JSON Schema file, protobuf, docs, or the handler code).
2. **The consuming tool:** its name and version, and how it reads the API (the client code, the mapping or transform config, or its docs).
3. **What the tool does with the data:** for example, it imports records into a store, shows them to users, or triggers actions. This decides which mismatches actually matter.
4. **Any known problems so far** (optional): dropped fields, unit or timezone surprises, retry duplicates, auth issues.

Paste them, point me to file paths, or drop them into this repo.

**What you'll get back** (one document, kept to this connection):

- **Endpoints and versions:** which version of the API and which version of the tool the contract covers.
- **What the API owes:** the fields and types it guarantees, required vs optional, units, IDs, ordering and pagination, how errors look, idempotency, and limits.
- **What the tool owes:** which fields it relies on, how it handles missing or unknown fields, how it retries and backs off, and what it does when it fails partway.
- **The field mapping:** each source field to its target, with what must carry over unchanged (meaning, identity, units, precision), what loss is acceptable, and when the tool must reject input. Data that passes the schema can still mean something different, so this gets checked separately.
- **Auth:** which credentials or scopes the tool uses, and that they give it no more access than it needs.
- **Failure cases:** concrete scenarios where each side behaves correctly on its own but the pair breaks, such as a retry that creates duplicates, a renamed enum, a value with no unit, or a version pair that was never tested together.
- **Verdict on compatibility:** works, works only under named conditions, doesn't work, or can't tell from what you provided.
- **Gaps for each side:** where the API's or the tool's own spec is silent, I'll list that as a gap for that side to fill rather than inventing the missing guarantee.
- **What reopens the contract:** a version bump on either side, a new consumer use, or a change in auth.
