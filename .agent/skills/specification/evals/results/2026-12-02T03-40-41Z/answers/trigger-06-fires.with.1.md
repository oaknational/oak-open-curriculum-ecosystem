I can't start yet because I don't know which component you mean. The working directory is empty, and the repository has no commits and no code, schemas, interface definitions or notes describing it.

To write the specification I need:

1. **The component**: its name and what kind of thing it is (a service, library module, API, UI component, data pipeline, agent behaviour, and so on).
2. **What it's for**: the problem it solves and who or what calls it.
3. **What the spec will be used for**: discussion, guiding implementation, integrating with another system, or running it in production. This decides how detailed and strict the spec needs to be.
4. **Any existing material**: design notes, tickets, interface sketches, related code, or the paths to them. Paste them here or point me to them.
5. **What it depends on or connects to**, if you know: upstream and downstream systems, data stores, auth, outside services.

Even a short paragraph covering 1–3 is enough to start. I'll write a small spec with one example where it works and the ways it can fail, then the rules it must follow under each condition and what happens when it fails. I'll list what's still undecided, say how each requirement can be checked, and name the connections to other systems that need their own review.
