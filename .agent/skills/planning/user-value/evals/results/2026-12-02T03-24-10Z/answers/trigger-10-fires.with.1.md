The working directory (`<workspace>`) is empty, so I had no real API, spec, consumers or usage evidence to trace. Below is the method applied to a **made-up example**. Nothing in it was observed, and it's labelled that way throughout. If you point me at your API's spec, code and any consumer evidence, I'll redo it with real IDs and status.

---

## 1. Purpose and authority (illustrative)

- **Provision:** `POST /eligibility-checks`. It takes applicant facts and returns `eligible | ineligible | undetermined` with reason codes.
- **Owner purpose (an assumption, not a finding):** let a service tell people early whether applying is worthwhile.
- **Team boundary:** the API. The application form, the caseworker tool and the policy rules belong to other teams.
- **Claim boundary:** no research on consumers or end users. Every need below is a hypothesis.

## 2. Views used

| View | Question for this API | Evidence that would fit |
|---|---|---|
| Purpose | Do people waste less effort on applications that can't succeed, without being wrongly put off? | Outcome and distributional data, with a causal design if we claim it caused anything |
| Use | Can the form and the caseworker tool actually act on the result? | Integration observations, logs, research with people at the seam |
| Capability | What can consumers do that they couldn't before? | Consumer fit, real usage including failures |
| Contract | What can a caller rely on? | Contract tests, boundary checks |
| Implementation | Does the code meet the contract? | Unit and conformance tests |

## 3. Trace, built in both directions

**From the API up to its consumers:**

| ID | Item | Kind | Status |
|---|---|---|---|
| IMP1 | Rules engine plus mapping of reason codes | Implementation | Implemented; tests pass |
| CON1 | Same input gives same result; every `ineligible` has ≥1 reason code; `undetermined` when data is missing; p95 < 500 ms | Contract | Specified |
| CAP1 | A consumer can get a provisional eligibility result before submission | Capability | Available |
| CAP2 | A consumer can explain *why* the result came out as it did | Capability | **Partly available**: codes exist, but no human-readable meaning is in the contract |
| U1 | The form shows the applicant an early result | Use | Proposed |
| U2 | A caseworker sees the result when reviewing a case | Use | Unknown. No consumer has been confirmed. |
| N1 | An applicant needs to know whether applying is worth the effort, and what they could change | Need | Assumption |
| N2 | An applicant whose case is unusual needs not to be wrongly turned away | Need | Assumption, with high consequence |
| O1 | Fewer wasted applications and no rise in wrongful non-application | Outcome hypothesis | Untested |

**Typed links** (link kinds from the skill's relationship table):

| Link | Kind | What it lets us claim | What it does **not** establish |
|---|---|---|---|
| IMP1 → CON1 | realisation | The code conforms, within the tested inputs | That the rules match current policy, or that any consumer can use the output |
| CON1 → CAP1 | enablement | Consumers can rely on a deterministic result | That consumers handle `undetermined` correctly |
| CAP1 → U1 | enablement | The form *can* show a result | That applicants understand it or act on it sensibly |
| CAP2 → N1 ("what could I change") | enablement | **Gap**: reason codes have no agreed meaning for people | Any of N1's "what could I change" half |
| U1 → N1 | expression | The form aims at the need | That the need is met |
| U1 → O1 | contribution | A *proposed* causal bridge | Anything until there's outcome evidence |

## 4. Where technical correctness and user benefit come apart

Each of these could happen while every contract test passes:

1. **Composition.** The form treats `undetermined` as `ineligible`, or hides it. The API is correct, but the applicant is told "no" wrongly. This defeats N2.
2. **Meaning.** Reason codes are stable, but the form shows `R17`, or invents its own wording. The guarantee exists and nobody can use it.
3. **Policy drift.** IMP1 faithfully implements rules that are out of date. Conformance is proven against the wrong standard.
4. **Behaviour.** A clear "probably ineligible" result discourages people who would have qualified on appeal, or by using another route. Aggregate figures like "applications down 20%" would read as success.
5. **Burden shift.** Fewer bad applications for caseworkers, but more support calls from confused applicants. The cost moves to people outside the team's boundary.
6. **Phantom consumer.** If U2 never materialises, half of the claimed value rests on a consumer that doesn't exist.

So the six claims need to stay separate:

- **Tests pass.** That's what CON1 shows.
- **The service runs.**
- **The form uses it correctly.** Not observed yet.
- **Applicants understand the result.** Not observed yet.
- **Applicants get what they came for.** Not observed yet.
- **Measured outcome, with the API as cause.** Not observed yet.

## 5. Delivery candidates

- **S1 (enabling, consumer = form team).** Add reason-code meanings and the required handling of `undetermined` to the contract. Acceptance: the form team confirms they can render every code and state. Check this with an integration observation, not a schema check.
- **S2 (story, actor = applicant).** As an applicant with incomplete information, I see that my result is uncertain and what to provide, so I don't abandon an application I could win. Readiness depends on: the owner of the form copy, policy sign-off on the wording, and how understanding will be observed (user research, not assertions).
- **Gap.** N2 has no response yet. Someone has to decide what an `ineligible` result permits: advice only, or blocking the application. That decision needs policy authority, which an API team doesn't have.

## 6. Next research that would tell the options apart

- Look at real form behaviour on `undetermined` and `ineligible` results using logs plus session observation. This settles defeaters 1 and 2.
- Do a small round of research with applicants on whether they understand the result and what they do next. This settles defeater 4.
- Confirm or retire U2 with the caseworker tool's owner.
- Leave O1 as a hypothesis. Measuring whether the API caused any change needs a proper inquiry design, and I haven't invented a sample size or success threshold for it.

## 7. Review and limits

I reviewed this myself in the same session; nobody else has challenged it. Everything here is illustrative. The model should be reopened when real consumers, usage logs, research findings, policy changes or outcome claims appear.

**To trace your actual API**, send any of these:
- the spec (OpenAPI or similar) or the code;
- the list of known consumers;
- existing stories or a backlog;
- any usage or research evidence.

I'll account for your existing items (keep, refine, split, merge or retire) and mark real gaps rather than illustrative ones.
