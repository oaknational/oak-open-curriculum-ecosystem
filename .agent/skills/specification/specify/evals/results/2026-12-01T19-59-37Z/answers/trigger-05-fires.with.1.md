I can't write this contract yet. The working directory is empty: no API spec, no description of the consuming tool, no versions. A mapping contract has to come from what each side actually guarantees and assumes. Anything I wrote now would be invented obligations presented as agreed ones, and that's the failure this contract is meant to prevent.

**What I need from you:**

1. **The API**: its name and exact version or commit, plus where its contract lives (OpenAPI or JSON Schema file, docs, or the handler code). Include any stated guarantees about errors, retries and idempotency, pagination, rate limits, and auth.
2. **The consuming tool**: what it is and its version, plus the code or config that does the mapping. Tell me what it assumes about field meanings, units, identifiers, nullability, ordering and freshness.
3. **The reliance**: what the tool does with the data. Does it only display it, or does it make decisions or write things elsewhere? Which records and environments, and how current does the data have to be?
4. **Who owns each side**, so anything missing goes back to the right team.

**What you'll get back:**

- **Each side's obligations.** What the API promises (fields, meanings, units, failure behaviour) and what the tool assumes and must handle.
- **The mapping rules.** For each field: what has to keep its meaning, which losses are allowed (dropped fields, rounding), when the tool should reject input, and which versions were checked against each other.
- **A compatibility verdict.** It holds, holds under named conditions, fails, or can't be decided from what you gave me.
- **Concrete failure cases.** Situations where each side is correct on its own and the pair still breaks. For example, a retry that creates something twice, a field whose shape is unchanged but whose unit or time zone changed, or an API version the tool was never tested against.
- **Missing evidence and per-team actions.** What's unproven, and the specific obligation each owner needs to add to their own spec.
- **When to revisit.** Version bumps on either side, auth changes, or a change in how the tool uses the data.

If you point me at the two repos or spec files, I'll start from those.
