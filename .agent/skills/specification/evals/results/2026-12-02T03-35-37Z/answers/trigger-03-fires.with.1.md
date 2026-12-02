I can't start the revision yet. The working directory (`<workspace>`) is empty, and I found no specification, contract, schema or code under `home/` either. That leaves nothing to revise and nothing to search for dependencies.

To do this I need three things:

1. **Where the contract is.** A file path, a repo to clone, or the text pasted here. Tell me too if it lives somewhere else, like an OpenAPI file, a schema, or code comments and tests.
2. **The change itself.** The old condition and the new one, ideally side by side. For example: "the service guaranteed responses within 500 ms at p99; it is now 2 s at p99, with no guarantee during maintenance windows."
3. **Who approved it and the effective date.** I'll record these in the revision. That way the change has a source and an effective point, not just a new date stamp.

If you have them, these help too:
- **What might rely on the old condition:** consumer services, client code, other specs, runbooks, monitors or alerts, SLAs passed on to your own customers. I'll search for these either way, but pointing me at them avoids missing anything outside this directory.
- **Why you're revising:** to discuss the change, to start implementing it, or to tell the teams who integrate with the service.

Once I have the contract and the change, I'll:
- revise the specification in place, keeping the existing identifiers
- check whether the change is compatible in four respects: meaning, behaviour, authority and evidence
- search the code and records for anything that relies on the old condition, and list each one with its location and what breaks
- give you the open questions and any connection between two components that needs its own compatibility check
