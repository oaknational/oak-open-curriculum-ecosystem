# Council support application: value, needs, journey and story model

**What this is based on:** the three backlog items and one observed fact: the prototype accepts uploads, but staff retype what's in them. No resident research has been done, so every resident need below is an **assumption**. I haven't made up any eligibility rules, evidence lists, deadlines or service levels. Where the model depends on one, it is marked **[policy input needed]**.

## 1. What's wrong with the current items

| Item | What it actually is | Problem |
|---|---|---|
| **A** "residents need a dashboard" | A proposed solution written as a need | It picks the channel before we know the need. The likely need behind it is "know where my application stands and what I must do next," and that's unconfirmed. |
| **B** "upload evidence so my application is approved" | A real resident activity tied to an outcome the service can't promise | Approval depends on eligibility, so uploading can't guarantee it. The prototype also stops working where the caseworker takes over (retyping), so the value doesn't reach the end of the process. |
| **C** "caseworker wants fewer calls so processing is faster" | An organisational target standing in for a staff need | Calls may be how some residents get help. Cutting calls directly could exclude people. The real staff need is complete, usable information without collecting it twice. |

## 2. Needs

| ID | Need | Who | Status | Source | What would change it |
|---|---|---|---|---|---|
| **N1** | Know which evidence I must provide, so I can submit everything the first time | Resident applicant | Assumption | Inferred from B | Research showing residents already know, or get stuck somewhere else |
| **N2** | Provide my evidence in a way I can manage, and know it arrived, so I don't have to resend it or chase it | Resident, including those without a device or with paper documents | Assumption | B | Research on how residents actually hold and send evidence |
| **N3** | Know where my application stands and what's still needed from me, so I can act or plan while I wait | Resident | Assumption | A, with the dashboard removed | Research showing status isn't what worries people, or that it's met some other way |
| **N4** | Use evidence content directly, without retyping, so I can assess the case accurately and without duplicate work | Caseworker | **Observed problem** (retyping happens). The benefit is assumed. | Prototype operation, C | Finding out which fields get retyped and why |
| **N5** | Have complete information when assessing, so I don't need to contact the resident to fill gaps | Caseworker | Assumption | C | Finding out why residents call and why staff call out |

**Untested link between the items:** some resident calls (C) may come from status uncertainty (N3) or unclear evidence requirements (N1). Calls may also come from people who need human help, which a better digital service shouldn't remove.

**Bounded value proposition (proposed):** residents can learn what evidence is needed, send it by a route they can use, get a receipt, and see what's outstanding. Caseworkers can use what was submitted without retyping it.
- **What the service controls:** clear information, a receipt, evidence reaching the case in usable form, and visible status.
- **What it can only influence:** fewer avoidable calls, faster processing.
- **What it does not control:** the decision itself.
- **Costs to watch:** effort and digital exclusion for residents, data protection for uploaded documents, and a rise in staff checking work if extraction is unreliable.

## 3. Journey (proposed, not observed)

Two lanes, resident and caseworker, sharing one structure:

| Stage | Resident | Caseworker | Needs | Status / open questions |
|---|---|---|---|---|
| 1. Trigger | Realises they may need support | – | – | How do people find the service? Who helps them (family, advisers)? |
| 2. Find out what's required | Learns eligibility and the evidence list | – | N1 | **[policy input needed]:** the evidence requirements |
| 3. Apply and gather | Gathers documents (paper or digital) | – | N1, N2 | Some people stop here. That's an unsuccessful ending and should be designed for. |
| 4. Submit evidence | Uploads, or uses another route | Receives | N2 | Upload exists in the prototype. Non-digital route: unknown. |
| 5. Process the evidence | – | **Retypes the contents (observed)** | N4 | This is where the prototype stops delivering value |
| 6. Wait, or get asked for more | Waits, may call | Contacts the resident about gaps | N3, N5 | Call reasons: unknown |
| 7. Decision | Gets the outcome | Decides | – | **[policy input needed]:** criteria, notification, timescales |
| 8. After | Gets support, or understands the refusal and any next steps | – | – | **[policy input needed]:** whether there are review or appeal routes |

Outcomes the journey must handle as well as approval:
- the resident can't upload
- the resident submits the wrong evidence
- the resident abandons the application
- the application is refused

## 4. Story candidates

All of these are **candidates**. None is ready.

**S1 – Resident sees the required evidence before submitting** (N1, stage 2)
- **Accepted when:** the resident can find the evidence list for their situation before starting to submit.
- **How we'd check:** usability observation.
- **Blocker:** the evidence list is policy content the team must get from its owner. It can't be written by the team.

**S2 – Resident gets a receipt listing what was received** (N2, stage 4)
- **Accepted when:** after uploading, the resident is shown each item received and can keep a record of it.
- **What must not happen:** a failed upload looking like a success.
- **Builds on:** the existing upload feature.

**S3 – Evidence route for people who can't upload** (N2, stages 3–4)
- **Readiness question:** does a non-digital route already exist? If it does, S3 is about linking it to the same case. If not, it needs an owner decision.

**S4 – Caseworker uses uploaded evidence on the case without retyping** (N4, stage 5). **Closest to ready, because it's based on an observed problem.**
- **Accepted when:** uploaded evidence is attached to the right case, and the agreed fields reach the case record without manual re-entry.
- **Approach is open:** structured input at submission, extraction with review, or another option.
- **Failure handling:** a wrong or failed extraction is visible and can be corrected. It can't silently enter the record.
- **Before it's ready:** which fields are retyped, which case system receives them, who can authorise the data handling, and how accuracy will be checked.

**S5 – Resident can see current status and outstanding items** (N3, stage 6)
- A dashboard is one possible way to do this. A notification or message may be enough.
- **Depends on:** S4, because there's no reliable status without data on the case.
- **Before it's ready:** confirm N3 is a real need.

**S6 – Caseworker records a request for missing evidence, and the resident sees it** (N5 and N3, stage 6)
- **Accepted when:** the request reaches the resident through their route and the response is linked back to the case.

## 5. How A, B and C map to the new model

| Old | Decision | Becomes | Why |
|---|---|---|---|
| **A** | **Refined.** "Dashboard" is kept only as a design option. | N3 → S5 (and S6) | The solution was confused with the need. The need is an assumption. |
| **B** | **Split** | N1, N2 → S1, S2, S3, plus the caseworker side via S4 | The approval promise is removed because it's beyond the service's control. The non-digital case was missing. |
| **C** | **Refined and split** | N4, N5 → S4, S6. "Fewer calls" becomes an outcome hypothesis (H1). | A target isn't a need. Cutting calls must not cut access. |

**Unmet needs:**
- N1 depends on policy content (S1 is blocked).
- N2 for people who can't upload depends on S3, which is undecided.
- Stage 8 (after the decision) has no story yet.

## 6. Outcome hypotheses (not claims)

- **H1:** S1, S2 and S5 reduce avoidable status and evidence calls. Other explanations for any change: seasonal volume, staffing, policy changes. Delivering and accepting the stories won't prove H1.
- **H2:** S4 reduces processing effort and errors. Risk: extraction errors could move the work into checking instead of removing it.

## 7. Questions for research

These are for whoever owns research to plan. I'm not proposing how to run it.

1. Why do residents call, and do the reasons match N1, N3, or a need for human help?
2. How do residents hold their evidence and send it today, and who gets stuck?
3. Which fields do caseworkers retype, how often, and how often with errors?
4. Is status visibility something residents need, or did the team assume it?

## 8. Review and next step

- **Review:** I checked the model against the journey/story review questions in one pass (same-context, not independent). The main things it changed: the approval promise was removed from B, the "fewer calls" target was separated from the staff need in C, and S3 was added for people who can't upload.
- **Limits:** every resident need is an assumption. The journey is proposed, not observed. Policy content is out of scope.
- **Revisit the model when:** research findings arrive, the evidence policy is supplied, or the case-system integration constraints become known.
- **Next step:** take S4 to readiness (find out which fields are retyped and which case system receives them, and get data-handling authority). Also ask the policy owner for the evidence requirements, which unblocks S1.
