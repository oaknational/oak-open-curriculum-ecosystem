I can't write this yet because I can't tell which component you mean. The working directory (`<workspace>`) is empty. The repository around it holds only a `.gitconfig` and has no commits, so there's no code, schema, design note or earlier spec for me to work from.

I don't want to make up a component, because a spec built on guesses would state obligations nobody agreed to. Could you tell me:

1. **What the component is** and what kind it is, for example an API, service, library module, UI component, data pipeline or agent behaviour. Give its name if it has one.
2. **Where it lives or will live.** A path, a repo, or pasted code, an interface definition or notes are all fine.
3. **What the spec is for**: discussion, implementation, integrating with other systems, or running it in production. This decides how detailed it needs to be.
4. **What it depends on or talks to**, such as other services, data stores or people who approve things. Each of those needs its own section in the spec.
5. **Anything already decided**, such as requirements, limits, deadlines or performance targets, and anything still open.

Even a rough paragraph is enough to start. I'll write one concrete example of it working, then the ways it can fail, and build the requirements from those. Open questions will be marked as either blocking, needing investigation, or accepted risks rather than left blank.
