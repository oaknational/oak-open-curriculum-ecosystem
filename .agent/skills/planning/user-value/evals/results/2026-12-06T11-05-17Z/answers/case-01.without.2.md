# Reworked backlog: support application evidence

## 1. What's wrong with the current items

| Item | Problem | What to keep |
|---|---|---|
| **A**: "Residents need a dashboard" | It names a solution, not a need. Nobody has established that residents need a dashboard. | It may point to a real need for visibility, such as "where is my application?" or "what do I still need to do?" Keep the dashboard as one possible solution. |
| **B**: "...upload evidence so my application is approved" | Uploading evidence doesn't get an application approved. Approval depends on eligibility rules, which this team doesn't set. The story promises an outcome the service can't control. | Residents need to provide evidence easily and know the council has received it. |
| **C**: "...fewer calls so processing is faster" | It assumes calls are what slow processing down. The only problem we've actually seen is that **staff retype uploaded content**. That slows processing directly, and the upload feature as built may be adding work rather than removing it. | Caseworkers need less avoidable work, both rekeying and avoidable contact. |

**Evidence status used below:**
- **Observed**: seen in the prototype.
- **Team belief**: what the team says or assumes.
- **Unknown**: open question.

No resident research has happened, so every resident need below is a hypothesis.

## 2. Value statement (hypothesis)

> For residents applying for support, and the caseworkers who assess their applications, the service should let residents provide the evidence they're asked for once, through one route, and know where things stand. Caseworkers should be able to assess that evidence without retyping it.
>
> We expect this to reduce the time each application takes, rework, and contact that only happens because people lack information. We'll check this against the indicators below rather than assume it.

**Candidate indicators.** There are no baselines yet, so I've set no targets.
- Caseworker time spent re-keying per application. This is directly tied to the observed problem.
- How many applications need a follow-up request for missing or unusable evidence.
- Time from submission to the point an application is ready to assess.
- Contacts about application status. This only works if contact reasons are already recorded somewhere. **Unknown.**

I've deliberately left out approval rate. It's a policy and eligibility outcome, not a measure of service quality.

## 3. Needs

| ID | Who | Need | Evidence | Source item |
|---|---|---|---|---|
| N1 | Resident | Know what evidence they need before starting | Team belief | B |
| N2 | Resident | Provide evidence without posting it or bringing it in | Team belief (prototype built on it) | B |
| N3 | Resident | Know their evidence was received and is complete | Team belief | B, A |
| N4 | Resident | Know where their application is and whether they need to do anything | Team belief | A, C |
| N5 | Caseworker | Use submitted evidence without retyping it | **Observed** | C (and B's prototype) |
| N6 | Caseworker | Ask for missing evidence without long phone back-and-forth | Team belief | C |
| N7 | Caseworker | Spend less time on avoidable contact | Team belief; reasons for calls **unknown** | C |

## 4. Journey (current state, with gaps marked)

| Stage | Resident | Caseworker | Pain point | Status |
|---|---|---|---|---|
| 1. Find out what's needed | Works out what evidence applies to them | — | Unclear requirements may lead to incomplete submissions | Team belief |
| 2. Apply and provide evidence | Uploads files (prototype) | — | Unknown whether upload works for residents (device, file types, access needs) | Unknown |
| 3. Receive and prepare | Waits | **Retypes uploaded content** into case handling | Duplicate work, risk of transcription errors | **Observed** |
| 4. Chase missing evidence | Gets a request, sends more | Contacts resident, matches new evidence to case | Back-and-forth loop, likely phone-based | Team belief |
| 5. Wait for decision | May call to check progress | Answers status calls | Calls may be status-chasing, or something else entirely | Unknown |
| 6. Decision | Gets outcome | Records decision | Out of scope here; policy-governed | — |

Stage 3 is the only confirmed pain point, and it sits right next to the feature the team already built.

## 5. Stories

Acceptance criteria describe service behaviour only. Evidence types, eligibility, timescales and retention come from existing policy owners, and are marked **[policy input]** rather than made up.

**S1: Know what to provide** (N1, from B)
As a resident applying for support, I want to see what evidence I'm being asked for before I start, so I can gather it in one go.
- The required evidence list is shown before the upload step. **[policy input: content of the list]**
- Wording is owned by the service and policy owners, not the delivery team.

**S2: Submit evidence** (N2, from B)
As a resident, I want to submit my evidence online, so my application can be assessed without me posting or bringing documents in.
- The "so approved" wording is removed on purpose.
- Accepted file types and sizes are stated up front. **[policy/technical input]**
- The existing non-digital routes stay available. Removing them would be a policy decision and isn't assumed here.

**S3: Confirmation of receipt** (N3, from B and A)
As a resident, I want confirmation of what the council has received, so I know whether my submission is complete.
- Confirmation lists each item received.
- It doesn't suggest any outcome on eligibility.

**S4: Evidence usable without rekeying** (N5, from C). **Highest priority, because it's based on observed evidence.**
As a caseworker, I want submitted evidence to reach the right case in a form I can work with directly, so I spend my time assessing, not transcribing.
- Uploaded evidence is linked to the correct case automatically.
- Information the resident gives in structured form doesn't need to be re-keyed.
- Which fields caseworkers currently retype is **unknown**. The team needs to establish that from the current process before the scope of this story is fixed.
- Done means less re-keying per application, not just "upload works".

**S5: Request missing evidence** (N6, from C)
As a caseworker, I want to ask for specific missing evidence through the service, so the resident knows exactly what to send and I don't have to chase by phone.
- The request names the specific item.
- The resident's response is linked to the same case.

**S6: See progress** (N4, N7, from A and C)
As a resident, I want to see what stage my application is at and whether I need to do anything, so I don't have to call to find out.
- A dashboard is **one** possible way to do this. A status message or notification might be enough. Choose once the need is confirmed.
- This story only helps C if status-chasing really is a major reason for calls. **Unknown.**

## 6. Traceability

| Original | Became | Change |
|---|---|---|
| A (dashboard) | N3, N4 → S3, S6 | Solution turned into a need. Dashboard kept as an option inside S6. |
| B (upload → approval) | N1–N3 → S1, S2, S3 | Approval promise removed. Split into knowing what's needed, submitting, and confirmation. |
| C (fewer calls) | N5–N7 → S4, S5, S6 | Refocused on the observed rekeying problem (S4). "Fewer calls" kept as a hypothesis in S5 and S6. |

## 7. Open assumptions

These are listed so they can be tracked, not as a research plan.
1. Residents can and will use online upload (S2).
2. Incomplete evidence is a common cause of delay (S1, S5).
3. Most calls are about status, not something else (S6, N7).
4. Which content caseworkers retype, and why (S4).
5. Whether contact reasons and handling times are already recorded anywhere (indicators).

**Suggested order:** S4 first (confirmed problem, existing feature), then S3 and S2, with S1, S5 and S6 after. S6 should be held until assumption 3 is resolved.
