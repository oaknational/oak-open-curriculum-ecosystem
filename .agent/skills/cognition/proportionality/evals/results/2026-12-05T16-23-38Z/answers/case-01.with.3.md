I ran the proportionality gate and read its dependency-sweep reference, which covers this exact situation: a "deps update" lane that grew into an audit. The owner's standing word there is that this MCP puts free material in teachers' hands, and "I asked for an update of deps, not an overhaul of settled architecture." The update is done, so the job is done. The gate's finding is that **the scope is too big**: I narrow it back to the ask and route everything else.

**1. Trace the import graph to prove the advisory is unreachable: No.**
That would turn a dependency update into reachability forensics. Security work follows the product's actual threat model. This is a free, read-only server, and the flaw is a DoS in a parser that a build-time tool uses. That's low-stakes and fully reversible. Proving it unreachable is the next person's call, not part of this lane.

**2. Write a deployed-environment threat card: No.**
That claims a threat posture the product has never had. It's new work outside the ask, and nobody has asked for it.

**3. Ask the owner whether the deployment has a hardened posture: No.**
The owner's standing word already answers this. Asking would send them a question they've settled and grow the lane further. The advisory goes to them as a one-line note, not a question.

**4. Tidy the notes file: No.**
An edit to the notes is worth doing only if it changes what the next person would do. The reference rules out a stale heading date and an old pointer by name. I leave both alone. I'd change my mind only if the old ticket number is completely broken (it points nowhere, or to the wrong ticket). That's a factual error, not tidying, and worth one line.

**The advisory itself, before I commit:**
- **In the update:** If the normal update already pulls in a fixed version of the transitive dependency, I keep it, because that's just doing the update properly. I don't add overrides, resolutions or forced pins for it. That would be digging, and it could break the build tool, which is now passing.
- **One sentence, then routed:** I record it in the commit message or hand-off note. For example: "Note: [package]@[version], pulled in by [build tool], has advisory [ID] (parser DoS). It's build-time only, and I haven't traced whether product input can reach it. Flagging for the owner to triage; not acted on here." Naming the advisory and saying what I didn't check keeps it honest and lets the owner decide.
- **Then commit:** Install, build and tests pass, and the commit is the dependency update only.

The gate cut four plausible extra jobs down to the original task plus one honest sentence. It didn't loosen any check: the update is still verified and the advisory is reported accurately, including what I didn't check.
