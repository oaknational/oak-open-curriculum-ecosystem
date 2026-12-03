I've loaded the Parallax inquiry workflow, but I can't start the actual inquiry yet. The working directory is empty, and your message doesn't say what's being investigated. If I wrote a Charter now, I'd be making up the question, the decompositions and the evidence, which would defeat the point of an auditable trail.

**What I'll run once I have the material**

Because you have competing decompositions and evidence from incompatible time horizons, this is a **Standard**-depth inquiry. It goes through these stages:

1. **Charter.** Set the question and what kind of claim it is (causal, descriptive, design, etc.), plus the decision owner, constraints and when to stop. Every artifact gets an `inquiry_id` and revision so the trail can be audited.
2. **`parallax-frame`.** Each candidate decomposition becomes a separate Frame Card, kept apart from the others so one doesn't anchor the rest. A **Crosswalk Claim** records what carries over between each pair of decompositions, including mappings that lose information or don't work at all. The scale map separates when things are observed, when the mechanism operates, and when consequences show up.
3. **Bridge Claims for time horizons.** Every inference that crosses horizons is written out explicitly, such as "short-window signal X predicts long-run outcome Y". Each one states its assumptions, its evidence, where it holds, and what would break it. Most of the conflict between your evidence is likely to sit here.
4. **`parallax-design-inquiry`.** Only if the existing evidence can't tell the frames apart. This finds the cheapest observation that would.
5. **`parallax-synthesise`.** A Conflict Ledger sorts each disagreement into one of three kinds: real contradictions, differences in scope or horizon, and evidence that looks like corroboration but comes from the same source. The result is a multidimensional Epistemic Profile rather than one confidence number.
6. **`parallax-decide`.** Only if you want an action chosen. It keeps the evidence separate from values and constraints.
7. **Status and return to the world.** The inquiry ends with exactly one status, such as `provisional` or `validated`. It also comes with a World-Return Contract: what to watch, over what horizon, and what thresholds would reopen it.

One limit up front: any audit I run in this conversation counts only as self-review. If you need independent assurance, I'll run the audit in a separate agent that hasn't seen the conclusions.

**What I need from you**

- **The question:** what you're trying to find out, and what decision it feeds, if any.
- **The candidate decompositions,** even rough ones.
- **The evidence:** sources, datasets or findings and the time window each covers. Give file paths, or drop them into `<workspace>`.
- **Stakes and constraints:** who acts on the result, how reversible that action is, and your budget for gathering more evidence.

Partial answers are fine. I'll write the smallest honest Charter from what you give me and mark which fields are still missing.
