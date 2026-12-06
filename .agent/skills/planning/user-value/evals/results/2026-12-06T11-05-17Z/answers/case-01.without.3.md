# Reworked backlog: council support application

## 1. What's wrong with A, B and C as written

| Item | Problem | What it becomes |
|---|---|---|
| **A**: "Residents need a dashboard" | This is a solution, not a need. Nothing says what a dashboard would help a resident know or do. | A need to **know where my application stands and what, if anything, I must do next**. A dashboard is one possible answer. |
| **B**: "Upload evidence so my application is approved" | The "so that" promises a decision the resident doesn't control. Writing it as a goal would quietly turn uploading into approval, which is policy. | A need to **provide what's asked for once, correctly, and know it was received**. The value is a complete application assessed without avoidable delay, not approval. |
| **C**: "Fewer calls so processing is faster" | "Fewer calls" is a proxy. It assumes calls are the bottleneck. The one thing we have actually observed is staff retyping uploaded content. | Two needs: **less avoidable contact** (calls that only happen because residents lack information) and **no re-keying** of information residents already gave us. |

## 2. How much we actually know

| Level | What it covers |
|---|---|
| **Observed** | The prototype accepts uploads. Staff then retype the contents by hand. This is the only first-hand fact we have. |
| **Stated by team** | Caseworkers want fewer calls. Someone thinks residents want a dashboard. |
| **Hypothesis** | Everything about what residents need, why they call, and what they find hard. No resident research has been done. |

Every resident need below is a hypothesis until there's evidence for it. This model doesn't decide how that evidence gets collected.

## 3. Value model

| Who | Value (outcome, not feature) | Source |
|---|---|---|
| Resident | Knows what's needed, gives it once, and isn't left wondering what's happening | Hypothesis (A, B) |
| Resident | Gets a decision without delays caused by the process itself | Hypothesis (B) |
| Caseworker | Spends time assessing, not transcribing | **Observed** (B, C) |
| Caseworker | Fewer calls whose only purpose is to ask about progress or what's needed | Stated (C) |
| Council service | Less failure demand and rework; decision time is spent on decisions | Follows from the rows above (C) |

**Not part of the value model:** approval rates, eligibility, required evidence types and service-level timescales. These belong to existing policy, and the model refers to them as `[per policy]` without defining them.

## 4. Needs

**Resident (hypotheses):**
- **N1.** Understand what evidence is required for my situation `[per policy]` before I start. *(B)*
- **N2.** Submit evidence once, and be confident it was received and is usable. *(B)*
- **N3.** Know my application's current stage and whether I need to act. *(A, C)*
- **N4.** Find out quickly and clearly if something is missing or unusable, and what to do about it. *(A, B, C)*

**Caseworker:**
- **N5.** Have the information a resident provided available in the case record without retyping it. *(B, C; observed)*
- **N6.** Spend less time on contact that exists only because the resident lacks status or requirements information. *(C; stated)*
- **N7.** See whether a submission is complete before starting assessment. *(B, C; hypothesis)*

## 5. Journey (front stage and back stage)

| Stage | Resident does / feels (hypothesis) | Staff do (back stage) | Likely pain | Needs | Trace |
|---|---|---|---|---|---|
| 1. Learn what's required | Works out what evidence applies to them | Answers enquiries | Unclear requirements lead to calls and wrong uploads | N1, N6 | B, C |
| 2. Gather and submit | Uploads documents | Receives files | Uncertain whether the upload "worked" | N2 | B |
| 3. Intake | Waits | **Retypes contents into the case record** *(observed)* | Re-keying effort, transcription errors, delay | N5, N7 | B, C |
| 4. In progress | Wonders what's happening, calls | Handles status calls | Failure demand | N3, N6 | A, C |
| 5. Further info needed | Gets a request, may re-upload | Chases, re-checks | Repeat loops, more calls | N4, N7 | A, B, C |
| 6. Decision | Receives the outcome `[per policy]` | Records the decision | Out of scope for this rework | — | — |

The only observed pain in the journey is at stage 3. All other pain points are hypotheses about why calls happen.

## 6. Stories

**S1 (from B).** As a resident applying for support, I want to know which evidence applies to me before I upload, so that I provide the right thing first time.
- Requirements shown are taken from existing policy `[per policy]`. Nothing new is defined here.
- The resident can see the list before starting an upload.

**S2 (from B).** As a resident, I want confirmation of what I submitted, so that I know it was received.
- After submitting, the resident sees which items were received.
- The confirmation doesn't suggest anything about eligibility or the outcome.

**S3 (from B and C, observed).** As a caseworker, I want information residents provide to reach the case record without me retyping it, so that I spend my time assessing rather than transcribing.
- Information the resident has already given doesn't have to be re-entered by staff.
- The caseworker can still see the original evidence alongside any captured data.
- This story doesn't say *how*. Structured capture at submission, extraction, or something else are all options to evaluate.

**S4 (from A and C).** As a resident, I want to see my application's current stage and whether I need to act, so that I don't need to call to find out.
- Stages shown match the real back-stage process, not invented ones.
- "Action needed" appears only when the council actually needs something from the resident.
- A dashboard is allowed but not required. A message or a status page could satisfy this.

**S5 (from A, B and C).** As a resident, I want to be told specifically what's missing or unusable, so that I can fix it without calling.
- The request names the item and the reason.
- The resident can respond inside the same application.

**S6 (from C).** As a caseworker, I want to know which incoming contacts are about status or requirements, so that we can tell whether S1, S4 and S5 reduce avoidable contact.
- Contact reasons can be categorised.
- A baseline exists before S4 and S5 are released.
- This is measurement of the service, not a research activity.

## 7. Traceability

| Original | Needs | Journey stages | Stories |
|---|---|---|---|
| **A** (dashboard) | N3, N4 | 4, 5 | S4, S5 |
| **B** (upload evidence) | N1, N2, N4, N5, N7 | 1, 2, 3, 5 | S1, S2, S3, S5 |
| **C** (fewer calls) | N3, N4, N5, N6, N7 | 1, 3, 4, 5 | S3, S4, S5, S6 |

No original item has been dropped. A has been reframed from a feature into a need. B has lost its implied promise of approval. C has been split into avoidable contact (S4, S5, S6) and re-keying (S3).

## 8. Open assumptions and decisions needed

These are recorded for the people who own them. They are not commitments to do research.

**Assumptions to validate before relying on them:**
- Residents call mainly about status or requirements.
- Residents find the requirements unclear.
- Residents want to check status themselves.

**For policy owners (I haven't answered these):**
- Which evidence applies to which circumstances?
- What are the official process stages?
- Which messages to residents are permitted?

**For the delivery team:**
- **S3 has the strongest evidence and is the clearest place to start.** Retyping is observed, internal, and gets rid of work that adds no value whatever the resident research later finds.
- S4 and S5 should be treated as bets, judged against the S6 baseline.
