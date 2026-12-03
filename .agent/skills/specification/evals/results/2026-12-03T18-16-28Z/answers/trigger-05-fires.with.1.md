I can't write this contract yet. The working directory (`<workspace>`) has no files: no API definition, schema, client code or tests, and no commits. A mapping contract is made of specific fields, types and failure behaviour. If I wrote one now I'd be inventing your API, and both teams would end up relying on promises nobody actually made.

**What I need** (point me at files, or paste them):

1. **The API side:** an OpenAPI/GraphQL/protobuf definition, or the handler code, plus the revision or version the tool targets.
2. **The tool side:** the code that calls the API and maps responses into its own model, plus any tests or fixtures.
3. **The authority:** who decides the contract and settles disputes, e.g. the API team, the tool team or a named owner.
4. **What the contract is for:** discussion, implementing a new integration, or locking down an existing one before a change.

**What you'll get back:** one contract record, with the mapping itself as its subject. It will cover:

- **A field-by-field mapping:** API field → tool field, with type, units, whether it can be null or missing, and any transformation. It will link to your schema rather than copy it.
- **One example call that works, then the failure cases:** unknown or added fields, missing optional fields, invalid values, partial failures and timeouts, pagination edges, stale versions, auth failures.
- **What each side owes, one statement per obligation:** under what conditions, who must do or keep what, the error response, and the evidence (a test, schema check or fixture). The API side promises things like field stability, error shapes and deprecation notice. The tool side promises things like tolerating unknown fields, handling errors and declaring which version it targets.
- **What's left unspecified:** anything the tool must not rely on, such as ordering or undocumented fields.
- **Open questions:** each one marked as blocking, to be investigated, or an accepted risk with a named owner.
- **Versioning rules:** what counts as a breaking change and what triggers a revision.

Once it's written, the next step would be checking it against both sides' actual behaviour, to see whether the API's real guarantees meet what the tool assumes. I'd hand that off with the exact revisions.

Send the API and tool locations, and say who decides the contract.
