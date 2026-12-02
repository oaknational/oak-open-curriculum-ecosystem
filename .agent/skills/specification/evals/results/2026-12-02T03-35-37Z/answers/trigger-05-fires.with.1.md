I can't write this contract yet. Neither side exists anywhere I can see: the working directory is empty, and so is the home directory around it. There's no API spec, client code or schema. If I wrote a contract now, I'd be inventing what each side guarantees, and the point of the contract is to record what each side actually promises.

To write it, I need:

1. **Both sides, at a specific version.** Which API (an OpenAPI or proto file, a repo path, or a docs URL) and which tool consumes it (its repo or the client code), each at a commit, tag or version.
2. **What the tool relies on.** What does it do with the API's responses: display data, write records, trigger actions, make decisions? This decides which guarantees matter.
3. **Anything already written down** about either side's obligations: SLAs, field definitions, auth scopes, error handling, versioning or deprecation policy. If a side says nothing on a point, I'll record that as a gap rather than guess.

Once I have those, you'll get:

- **The contract itself:** what the API guarantees (fields, meanings, units, IDs, errors, rate limits, auth, versioning) and what the tool must do (inputs it sends, retries and idempotency, handling of unknown or missing fields, timeouts).
- **Whether the two sides actually fit,** and if only under some conditions, which ones.
- **Concrete cases where each side is correct on its own but the pair still breaks.** For example, a retry that creates a duplicate, a field whose shape stays the same but whose unit changes, or a pagination or ordering assumption that one side doesn't make.
- **Missing obligations,** each assigned to the side that should fix it.
- **What forces a review,** such as a new version of either side, a change in auth, or a change in what the tool relies on.

If both sides live in repos, point me at them and I'll pull the details out myself.
