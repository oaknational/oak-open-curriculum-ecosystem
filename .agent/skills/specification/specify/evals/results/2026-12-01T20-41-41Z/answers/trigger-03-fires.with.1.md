I couldn't start the revision because there's nothing to revise yet. The working directory is empty, and the parent folder holds only git metadata and a `.gitconfig`. I found no service contract, specification, interface definition, schema or code.

Your message also doesn't say which condition changed. Before I can rewrite the contract and trace what depends on it, I need:

1. **Where the contract is:** a file path, or paste it here. If there's an OpenAPI, protobuf or JSON Schema definition, or code and tests that implement it, I need those too. Each one is the authority for its own part, so I'll link to them rather than copy them.
2. **What changed:** the old condition and the new one. For example, "rate limit was 100 requests/min per client, now 50", or "idempotency keys were kept for 24h, now 1h".
3. **Who made the change and why:** whether it's an adopted decision or still a proposal. That decides whether I write it as a firm requirement or a provisional one.
4. **Where dependents might live:** other repos, client SDKs, runbooks, SLOs, alerting, downstream services or other specs that might rely on the old condition.

Once I have those, I'll:
- revise the specification and record how the change affects meaning, runtime behaviour, decision authority and existing evidence (backward-compatible or breaking);
- list everything that relied on the old condition, and whether each item still holds, breaks or needs re-checking;
- list any unknowns, with how each should be handled (block the change, investigate within a set limit, or accept the risk with someone's sign-off);
- for any important dependency between two parts, hand off a separate check of whether both sides still fit together.
