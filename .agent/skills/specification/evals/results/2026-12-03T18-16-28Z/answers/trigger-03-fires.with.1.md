I can't start the revision yet. The working directory (`<workspace>`) is empty, and the parent folder holds only git metadata. There's no service contract, schema, interface definition or code that relies on it, and your message doesn't say which condition changed.

To revise the spec and trace what depends on the old condition, I need:

1. **The contract:** its file path or repo, or paste it here. Tell me if the authoritative version is a schema or interface definition (OpenAPI, protobuf, etc.) rather than prose.
2. **The change:** the condition as it was, the condition as it is now, and who authorised the change.
3. **What might rely on it:** the consumer repos, services, documents or tests to search. If you don't know, point me at a codebase and I'll look for dependencies myself.

Once I have those, I'll update the condition in the contract and list each place that relies on the old one. For each, I'll say whether it still holds or breaks under the new condition, in its meaning, its behaviour, who approves it, and whether the old tests or evidence still cover it. I'll also flag anything we can't settle yet.
