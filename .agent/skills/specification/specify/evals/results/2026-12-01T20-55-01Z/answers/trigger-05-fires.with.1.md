I need some details from you before I can write this. The working directory (`<workspace>`) is an empty git repo. It has no API definition, schema, client code, tests or docs, so there's nothing to say which API or which tool this is.

If I wrote a contract now, I'd be making up both sides. A contract that's meant to tell each side what it owes can't rest on invented fields and behaviour.

**What I need (any of these works):**

1. **The API side:** an OpenAPI or JSON Schema file, the handler code, or a few example requests and responses. A path to a different repo is fine.
2. **The consuming tool:** what it is, and the code or config that reads the API's output (field mappings, parsers, adapters).
3. **How the contract will be used:** for discussion, so someone can build to it, or to check an integration that already runs? This sets how strict and how evidenced it needs to be.
4. **Any known problems:** fields that have broken before, how versions change, who owns which side.

**What you'll get back:**

- One worked example of a call that succeeds, plus the failure cases: bad input, missing or null fields, partial failure, unknown enum values, version drift.
- A field-by-field mapping. For each field: who must send it, its type and allowed values, how it's transformed, and what the tool must do when it's missing or unexpected.
- What each side owes the other: the API's guarantees (stability, error shapes, pagination, ordering) and the tool's duties (tolerating extra fields, retries, being safe to repeat). It will also say what neither side may rely on.
- Open questions, each marked as blocking, needing investigation, or accepted as a known risk.
- How each guarantee will be checked (for example, contract tests or schema validation).

The contract will link to your existing schema rather than copying it, so the schema stays the single source of truth. Once both sides are written down, I can check whether what the API guarantees actually covers what the tool assumes.

Point me at the API and the tool and I'll write it.
