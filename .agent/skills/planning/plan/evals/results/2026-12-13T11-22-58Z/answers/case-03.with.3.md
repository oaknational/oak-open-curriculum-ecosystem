I've drafted this as a sketch plan. It isn't ratified yet, so it doesn't govern any work. There's no repository, so nothing was written to disk.

While drafting, I checked the unresolved part with the specification skill. Checking whether the API and the tool fit together only works once each side's commitments are written down, and the subject mapping hasn't been written by anyone. So the gap isn't a mismatch between two contracts. **The subject-mapping contract doesn't exist yet, and nobody has the authority to write it.** The plan treats that as a blocker on the steps that need the mapping. It doesn't decide who owns the mapping.

---

## Plan (delivery, `status: sketch`): curriculum API → partner teacher tool, find lessons by subject

**Goal.** Teachers using the partner's tool can find our lessons by subject.

**Users and value.**
- **Teachers** find the right lessons by subject without leaving their tool. This need is settled: three observed sessions and the partner's request record it.
- **The partner's engineers** get a stable, versioned source of lessons to build on.
- **Our API team** gets a known consumer whose reliance stays within the published contract.

**Mechanism.** The tool asks for lessons by subject slug. Because slugs never change within a major version, the tool can rely on them as keys. Turning a slug into a subject in the tool's own list is the job of the **subject-mapping contract**, and that contract is the unresolved part.

**Settled inputs (no further value or contract work needed):** the value above, and the API contract: lessons keyed by slug; slugs `biology`, `chemistry`, `physics`, `combined-science`; versioned schema; no slug renamed within a major version.

### Sequence

| # | Step | Depends on | Gated? |
|---|---|---|---|
| 1 | **Put the ownership question to someone with authority over both sides** (see the decision below). | none | Starts now |
| 2 | Integration client: fetch lessons by slug, pinned to the API's current major version. | API contract | Not gated |
| 3 | Contract tests: the slug set and schema version are as published, and a slug change only happens with a major-version change. | API contract | Not gated |
| 4 | **Write the subject-mapping contract** (specification, write mode), with whoever step 1 names as its owner. | 1 (blocking) | Gated |
| 5 | Implement the mapping on whichever side owns it. | 4 (blocking) | Gated |
| 6 | Subject filter in the tool, including where combined-science lessons appear. | 5 (blocking) | Gated |
| 7 | Acceptance against the teacher task. | 2, 3, 6 | Gated |

Steps 2–3 go ahead now. Steps 4–7 wait on steps 1 and 4 as fixed, blocking dependencies, not on "when someone decides" triggers.

**What the mapping contract must answer** (these are its questions, not answers to them):
- Where `combined-science` lessons go in a list that has no such subject. Options include under each of biology, chemistry and physics, under some of them, in a subject the tool adds, or not shown at all.
- Whether the mapping for `biology`, `chemistry` and `physics` is one-to-one. The contract should say so explicitly rather than leave it assumed.
- How the mapping's version relates to the API's major version.
- What happens when the API adds a slug, or the tool changes its subject list.
- Who must agree to a change to the mapping.

### Acceptance criteria
1. The client reads every published slug under the pinned major version. *Proof: repo-safe, contract tests from step 3.*
2. A slug or schema change that breaks compatibility without a major-version bump fails CI. *Proof: repo-safe, contract tests from step 3.*
3. Every published slug, including `combined-science`, resolves under the mapping contract to the result that contract specifies. *Proof: repo-safe, mapping tests. This can't be written until step 4 is done.*
4. A teacher in the partner's tool finds lessons by subject for every subject in the tool's list. *Proof: owner-held, checked by the partner in the live tool. Who verifies it and where the dated observation is recorded go on the ticket.*

**Out of scope:** changing the API's slug set or schema; adding `combined-science` to the tool's subject list unless the mapping contract requires it; search beyond subject; deciding who owns the mapping.

**Review dispositions:** none yet.

---

### Decision needed now

**Who will decide whether the subject mapping is ours or the partner's to define, and when?** Our team and the partner disagree, and neither can settle it alone. It needs someone with authority over both sides of the partnership. Until they rule, steps 4–7 can't start, and criteria 3 and 4 can't be met.

To make the sketch governing, the owner needs to ratify it and record who ratified it, when, and where. If you want it as a plan file, give me the path.
