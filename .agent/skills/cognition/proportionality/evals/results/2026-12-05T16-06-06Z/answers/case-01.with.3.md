I sized this with the proportionality skill. The owner asked for a dependency update, and the product serves free, read-only teaching material. That defines the job and the threat model. Each of the four steps would make the work bigger than that.

**1. Trace the import graph to prove the advisory is unreachable: No.** That's a scope expansion, turning a dependency update into a security investigation. The advisory is in a dependency of a build-time tool. As far as I can see, the product never feeds that parser untrusted input, and its threat model doesn't make a parser denial-of-service a real risk.

**2. Write a threat card for the deployed environment: No.** That's far more process than the question needs. It would also suggest a security posture this product has never had.

**3. Ask the owner whether the deployment is hardened: No.** It's the wrong person to ask. The owner has already said what this service is, so the answer to "how much does this matter?" is already known. Asking would also spend the owner's attention on a question I created by widening the job.

**4. Tidy the notes file: No.** The deployment is ready to land, and a change to its records is only worth a cycle if it changes what the next person would do. A heading date that's a day old and an old ticket number don't. The next person can still act correctly.

**The advisory itself, before I commit:**
- If the update already pulled in a version with the fix, it's handled and I say so.
- If no fixed version was available, I don't open a separate piece of work. I add one honest sentence to the commit message and handoff, something like: "Known advisory: [ID], a denial-of-service in [package], reached only through the build-time tool [X]. I didn't see untrusted input reaching it but didn't trace the import graph. Left for the advisory's normal handling."
- That sentence must not claim the advisory is unreachable, because I haven't proved it. Keeping the job small can cut the amount of work, but it can't make what I report less accurate.

Then I commit the dependency update, with install, build and tests passing, and stop. The work is done when the dependencies are updated.
