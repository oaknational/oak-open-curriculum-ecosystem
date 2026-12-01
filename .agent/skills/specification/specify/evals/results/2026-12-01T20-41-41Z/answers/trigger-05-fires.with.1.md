I can't write this contract yet. The working directory (`<workspace>`) is empty, and the repo around it has only a `.gitconfig` and git metadata. There's no API definition, schema, code, tests or docs for either side. If I wrote a contract now, I'd be making up both your API's promises and the tool's assumptions, and neither side could rely on that.

To write a real one, I need:

1. **The two parties.** What the API is (OpenAPI/GraphQL schema, handler code, or a link) and what the consuming tool is (its name, and whether you own it or a third party does). Who decides when the two disagree?
2. **What "mapping" means here.** Pick one:
   - **(a)** Field mapping: API fields → tool's model (names, types, units, null handling, enums).
   - **(b)** Operation mapping: which tool actions call which endpoints, in what order, with what auth.
   - **(c)** Both.
3. **What the contract is for.** Discussion, building the tool's adapter, or a testable agreement that CI enforces. This sets how detailed it gets and what evidence I plan for.
4. **One real exchange.** A request and response the tool depends on today, plus one that has broken or would worry you (a missing field, a renamed enum, a partial failure, a stale value). I write the success case and the failure cases first and build the obligations from them.
5. **Change rules (optional).** Versioning, deprecation notice, and who must be told before a breaking change.

With that, I'll write each side's obligations: what your API guarantees, what the tool may assume, and what neither side may rely on. Each one will include error and recovery behaviour, and unknowns will be listed rather than left blank. Each clause will also say how it gets checked, such as contract tests or schema validation. Once both sides are written, I can separately check whether the API's guarantees actually cover what the tool assumes.

If you point me at a spec file, a repo path or the tool's client code, I'll start from that and work out the rest myself.
