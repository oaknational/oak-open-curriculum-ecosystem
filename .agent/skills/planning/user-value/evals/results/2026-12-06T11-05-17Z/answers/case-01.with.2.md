# Rework of backlog items A, B and C into a value, needs, journey and story model

**Limits that apply to everything below:**
- **No resident research.** Every resident need here is an assumption to test, not a finding.
- **The one observed fact** is from the prototype: it accepts uploads, but staff retype what's in them. That tells us about the prototype. It doesn't tell us what residents experience.
- **No policy invented.** Eligibility, which evidence counts, deadlines, how decisions are made and how to challenge one are marked **[policy source needed]**. The council's actual rules have to fill these in.
- **No research commissioned.** Section 5 lists questions that would settle the open points. Whether to pursue them is the owner's call.

---

## 1. What A, B and C actually are

| Old | What it is | Problem |
|---|---|---|
| **A** "residents need a dashboard" | A proposed solution written as a need | A dashboard is a channel choice. The need behind it isn't stated. |
| **B** "upload evidence so my application is approved" | A real activity tied to an outcome the service can't promise | Approval is a policy decision. The service can only commit to receiving the evidence intact and getting it to the decision. If the story is read literally, a correct refusal counts as failure, and approving everything would count as success. |
| **C** "caseworker wants fewer calls so processing is faster" | An organisational target, plus a guessed cause | We don't know why residents call. The one known processing cost, retyping, isn't mentioned. |

## 2. Value proposition (bounded)

**For** residents applying for support, and the caseworkers who process their applications.
**The useful difference:** residents can supply what the council needs to decide, know it arrived, and know where things stand. Caseworkers can use that evidence as submitted, without retyping it.
**Conditions and limits:**
- This covers supplying, receiving and passing on evidence, plus visibility of progress.
- It does not cover eligibility or the decision itself. Those stay with **[policy source needed]**.
- A route must exist for residents who can't or won't upload.

**Costs and risks to keep visible:**
- Gathering evidence takes residents' time, and some will be anxious about it.
- Retyping costs staff time and can introduce errors. Those errors land on residents.
- Online-only routes can exclude people.
- Fewer calls could mean less need to call, or that calling has been made harder. These must not be confused.

## 3. Needs (all assumptions unless marked)

| ID | Who | Need (goal and reason) | Status | Came from |
|---|---|---|---|---|
| **N1** | Resident | Know what evidence is needed for *my* circumstances, so I don't send the wrong thing or have to do it twice | Assumption | B |
| **N2** | Resident | Supply that evidence in a way I can actually manage, so my application can be considered | Assumption | B |
| **N3** | Resident | Know my evidence was received and is complete or incomplete, so I'm not left wondering whether to resend or chase | Assumption | B, C |
| **N4** | Resident | Know where my application is and whether I need to do anything, so I can plan and respond in time | Assumption. This is the likely need behind the dashboard. | A, C |
| **N5** | Resident unable to upload (no device, access needs, paper-only evidence) | Supply evidence another way without being disadvantaged | Assumption. Must not be dropped. | B |
| **N6** | Caseworker | Use submitted evidence directly, without retyping, so time goes on assessment and transcription errors don't affect the decision | **The retyping is observed in the prototype.** How much time and how many errors it causes is not known. | C |
| **N7** | Caseworker | Spend less time on avoidable contact | Organisational purpose. Why residents call is unknown. | C |

## 4. Proposed journey: applying for support with evidence

*This whole map is **proposed**. Nothing in it has been observed except the staff retyping at stage 5.*

| # | Stage | Resident action / waiting | Staff side | Needs | Open questions |
|---|---|---|---|---|---|
| 1 | Trigger | Learns support may exist | — | — | How do people find out? Who never does? |
| 2 | Understand requirements | Works out eligibility and what evidence is needed | Advice or support if available | N1 | **[policy source needed]** for eligibility and evidence rules |
| 3 | Gather evidence | Gets documents, possibly from third parties | — | N1, N5 | What's hard to obtain? How long does it take? |
| 4 | Submit | Uploads, or uses another route | Paper or assisted-digital intake | N2, N5 | Which channels exist today? |
| 5 | Receipt and intake | Waits | **Retypes upload contents (observed in prototype)** | N3, N6 | Error rate and time cost unknown |
| 6 | Waiting / processing | Waits. May call. | Assesses; may ask for more information | N4, N7 | Why do people call at this stage? |
| 7 | Further information request | Supplies more evidence (loops back to stage 4) | Asks for it | N1–N3 | How often? Why? |
| 8 | Decision | Receives the outcome | Decides under **[policy source needed]** | N4 | Approval and refusal are **both** proper endings of the journey |
| 9 | After the decision | Acts on the outcome, or challenges it | — | — | Challenge route: **[policy source needed]** |

**Endings to design for explicitly:**
- The resident stops at stage 2 or 3.
- The resident can't upload at stage 4.
- Evidence is incomplete.
- The application is refused.

## 5. Story candidates (all *candidate*, none ready)

**S1 – Confirm receipt of submitted evidence** (from B; N2, N3; stages 4–5)
- **Change:** a resident who has submitted evidence gets a confirmation saying what was received and when.
- **Acceptance outcome:** the confirmation lists each item as received. A failed or partial upload is never shown as success.
- **How to check:** a system test at the upload boundary. Whether residents understand the confirmation needs research; a test can't show that.
- **Failure and recovery:** a clear way to resend, and a non-digital alternative.
- **Readiness questions:** who owns the receiving system? Is the confirmation wording constrained by policy?

**S2 – Make submitted evidence usable without retyping** (from C; N6; stage 5). *Enabling work; the consumer is the caseworker and their case system.*
- **Change:** a caseworker can open submitted evidence and its key details from inside the case, in the form the case system needs.
- **Acceptance outcome:** this is defined by what fields the case system needs, which hasn't been agreed yet. No manual re-entry for the agreed fields, and any automatically extracted values can be checked against the original.
- **How to check:** watch real caseworkers use it on representative cases, not just test the API.
- **Dependencies:** the case system's interface, data protection and retention rules, and **[policy source needed]** on what counts as verified.
- **Note:** this is the only item that addresses a problem we've actually observed.

**S3 – Tell residents what evidence is needed for their circumstances** (from B; N1; stage 2)
- Blocked until the evidence rules are supplied from policy. The team must not write them.

**S4 – Non-upload evidence route** (from B; N5; stage 4)
- **Change:** a resident who can't upload can submit evidence another way, and it reaches the same case as uploads do.
- **Readiness:** which channels exist and who runs them is an operational question for the owner.

**S5 – Application status and next action** (from A and C; N4; stages 6–8)
- **Change:** a resident can find out what stage their application is at and whether anything is needed from them.
- **The channel is deliberately left open.** It could be a status page, notifications or letters. A "dashboard" is just one option.
- **Gate:** don't make this ready until we know whether status uncertainty actually drives calls or causes residents trouble. See Q1 and Q2 in section 5.

**Outcome hypotheses. These are guesses about effects; nothing in the stories proves them.**
- **H1:** S1 and S5 might reduce "did you get it / where is it" calls.
  - Other explanations: calls may really be about eligibility, hardship, or delays caused by retyping.
  - Passing acceptance tests on S1 or S5 won't show this effect.
- **H2:** S2 might shorten processing time and reduce transcription errors.
  - Other explanations: assessment time may dominate, or requests for further information may.

## 6. Correspondence and coverage

| Old | Decision | Successors | Rationale |
|---|---|---|---|
| A | **Refined.** The dashboard idea is retired as a requirement. | N4 → S5 | Keeps the likely need and leaves the channel open |
| B | **Split** | N1–N3, N5 → S1, S3, S4 | Removes the promise of approval. Adds the resident who can't upload. |
| C | **Split** | N6 → S2; N7 → H1 (and S5 gate) | Separates the observed retyping problem from the unverified idea about calls |

**Typed links:**
- **Stories address needs:** S1→N2, N3; S2→N6; S3→N1; S4→N5; S5→N4.
- **Stories change journey stages:** S1→4–5; S2→5; S3→2; S4→4; S5→6–8.
- **H1 and H2 are possible contributions to effects**, not established ones.

**Gaps:**
- Stages 1, 3 and 9 have no story.
- N7 has no direct story because the cause of the calls is unknown.

## 7. Questions that would change the model (for the owner to decide whether and how to pursue)

- **Q1.** Why do residents call, and at which stage? Existing call reason records may already answer some of this. If calls aren't mostly about status or receipt, S5 and H1 change.
- **Q2.** Do residents struggle with knowing what evidence is needed (N1), supplying it (N2), or knowing progress (N4)? This decides the priority of S3, S1 and S5.
- **Q3.** How much caseworker time does retyping take, and what errors does it cause? This sets the size of S2.
- **Q4.** Who can't use upload, and what do they currently do? This sets the scope of S4.
- **Q5.** Which policy and operational sources govern evidence rules, decisions and channels? This unblocks S3, S4 and the readiness of S2.

## 8. Review and when to revisit

**Review:** I checked this against the method's review questions in the same session; there was no separate review. The checks that changed the result:
- B's literal acceptance would have passed with "approve everything", so the approval promise was removed.
- S1 could pass while the journey still fails at retyping, which is why S2 exists.
- An online-only route would hide exclusion, which is why N5 and S4 exist.
- Fewer calls could come from making contact harder, so H1 is held as a hypothesis.

**Revisit the model when:**
- any resident or caseworker research arrives;
- policy sources are supplied;
- the case system's interface is known;
- call reason data contradicts H1.

**Suggested next step:** S2 is the only story addressing an observed problem. It could go to planning once the case system owner and the fields it needs are confirmed. Everything else stays a candidate until Q1, Q2 and Q5 are answered.
