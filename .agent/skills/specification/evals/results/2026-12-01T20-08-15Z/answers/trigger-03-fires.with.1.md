I can't start the revision yet. There's no service contract or specification to work from.

The working directory (`<workspace>`) is empty. The repository around it has no commits and contains only `.gitconfig` and git metadata. So I have no specification to revise and nothing to search for code, tests, schemas, other specs or runbooks that depend on the old condition. I don't want to invent a contract.

To go ahead I need:

1. **Where the specification is.** A file path, another repo or directory, or the text pasted in.
2. **What changed.** The old condition, the new one, and ideally the identifier of the obligation it belongs to (for example, "requests are idempotent within 24h" changing to "within 1h", or "responds within 200 ms p99" changing to "within 500 ms").
3. **Who made the change and when it takes effect.** For example, the provider changed it on their own, a renegotiated agreement, or a regulatory requirement. This decides whether consumers have to accept the change or can push back.
4. **What to search for dependents.** The consumer services, client code, tests, monitoring and alert thresholds, runbooks or other specs that might assume the old condition. If they're in this machine's filesystem, a root path is enough.

Once I have these, I'll:
- Revise the obligation and keep its identifier.
- Record whether the change is compatible in meaning, behaviour, authority and evidence.
- List everything that relied on the old condition, with file and line references, and say whether each one still holds, breaks, or needs a decision.
- Name any seam with another component that needs a closer compatibility check.
