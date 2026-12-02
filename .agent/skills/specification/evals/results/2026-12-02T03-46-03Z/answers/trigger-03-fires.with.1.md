I'm using the specification skill in revise mode. Revise mode starts from the changed condition and traces everything that relies on it, but there's nothing for me to work from yet. The working directory (`<workspace>`) is empty, and the repository has no commits. There's only a `.gitconfig` in the parent directory, so there's no contract, schema or consumer code here.

I need four things to go ahead:

1. **The contract:** a path or pasted text for the service specification (an OpenAPI or other schema, an SLA, or a written contract), plus its current revision or version.
2. **The change:** the old wording and the new wording. For example: "responses within 200 ms p99" becomes "within 500 ms p99", or "idempotent on retry" is now limited to 24 hours.
3. **Who decided:** who changed it and whether it's adopted or still proposed. That decides whether I write it as a firm obligation or keep it as a proposal.
4. **Where dependents live:** the repos, folders or docs for consumers, other services, runbooks, tests and monitoring that might rely on the old condition. If they're spread across several repos, I can search them in parallel.

Once I have these, I'll:
- revise the specification with a new revision number, keeping existing identifiers and listing what was added, retained, changed or retired
- check whether the change still works for existing consumers, separately for meaning, behaviour, who decided and evidence
- list each place that relies on the old condition, with its location and how it breaks (or doesn't) under the new one
- flag any heavily relied-on dependency as a separate follow-up check of whether the two sides still fit together, rather than rewriting the consumer's side myself
