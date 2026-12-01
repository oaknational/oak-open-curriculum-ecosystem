I can't write this specification yet because I don't know which component you mean. The working directory (`<workspace>`) is empty. The rest of the repo has only a `.gitconfig` and git metadata, and there are no commits. There's no code, schema, test or notes for me to start from.

If I picked a component myself, the specification would describe my guess instead of your component, so I'll stop here. To continue I need:

1. **Which component, and what kind it is**, for example "the rate-limiter middleware in our API gateway", "a CSV import service" or "the session-expiry logic in the web app".
2. **Where its source material lives**: a path or repo, an interface or schema file, existing tests, or a short prose description if nothing is written yet.
3. **What the specification is for**: discussion, building it, integrating it with something else, or running it in production. This decides how much detail it needs.
4. **Whether you're starting fresh or changing something**: a new specification, a fix to an existing one (send it), or an update after something changed (tell me what changed).
5. **Who decides**: who can approve the commitments and settle open questions. This can just be you.

With a path, I'll read what exists first. With a few sentences of description, I'll start from one concrete success case and its failure cases, then write:

- **What it must do and preserve**: each commitment with the conditions it applies under and what happens on failure.
- **What it's free to vary**: anything no other part of the system may rely on.
- **Open questions**: each one gets a treatment (it blocks the work, it gets a time-boxed investigation, or the decision-maker accepts it as a known gap).
- **How each commitment will be checked**.
