# Reworked model for backlog items A, B and C

## 1. What's wrong with the current items

| Item | Problem | What can be kept |
|---|---|---|
| **A**: "residents need a dashboard" | It names a solution, not a need. Nobody has said what residents would do with a dashboard. | It hints that residents may need to know where their application has got to. That's an assumption for now. |
| **B**: "upload evidence so my application is approved" | Uploading doesn't get an application approved. A council decision does, under rules this backlog doesn't define. The "so that" promises something the service can't deliver. The prototype covers the upload, but the value stops there because staff retype the contents. | The resident has to provide evidence, and the council has to be able to use it. |
| **C**: "fewer calls so processing is faster" | "Fewer calls" is a measure, not a need. The item also assumes calls are what slow processing down, and nobody has checked that. | Caseworkers need their time to go on assessing applications. Avoidable contact may take that time away. |

**The only observed fact in this backlog:** staff retype the contents of uploaded files. Everything else is an assumption, and is labelled that way below.

---

## 2. Value model

| For | Value hypothesis | Evidence status | Links to |
|---|---|---|---|
| Resident | They can provide what's needed once, be confident it was received, and know what happens next. | Assumed | A, B |
| Caseworker | They can assess an application using what the resident sent, without re-keying it or chasing it. | **Partly observed** (retyping) | B, C |
| Service / council | Applications move from submitted to decided with less rework and less avoidable contact. | Assumed | B, C |

**What doesn't count as value:** a file sitting in storage that still has to be typed out by hand. The prototype shows upload *capability*. It doesn't show upload *value*.

---

## 3. Needs

Confidence: **O** = observed, **A** = assumed (no resident research yet)

| ID | Need | Who | Conf. | Source item |
|---|---|---|---|---|
| N1 | Know what evidence I need to provide | Resident | A | B |
| N2 | Provide evidence in a way I can manage | Resident | A | B |
| N3 | Know the council has received my evidence | Resident | A | A, B |
| N4 | Know where my application is and what happens next | Resident | A | A |
| N5 | Use the evidence the resident sent without re-keying it | Caseworker | **O** | B, C |
| N6 | Spend time on assessing, not on avoidable contact | Caseworker | A | C |
| N7 | Know whether an application has what's needed to be assessed | Caseworker | A | B, C |

**Policy dependencies.** Some of these needs can't be met until the policy owner supplies content. I've marked those **[policy owner]** rather than filling them in. They are:
- the evidence requirements (N1)
- the application stages, and what residents can be told about them (N4)
- whether re-keying is a verification step the rules require (N5)

---

## 4. Journey (current state, with gaps)

| Stage | Resident | Caseworker | Pain point | Status | Items |
|---|---|---|---|---|---|
| 1. Find out what's needed | Works out what evidence to send | n/a | Requirements may be unclear | Assumed; content **[policy owner]** | B |
| 2. Provide evidence | Uploads files (prototype supports this) | n/a | Unknown | Untested with residents | B |
| 3. Receipt | Waits | Receives files | Resident may not know it arrived | Assumed | A, B |
| 4. Make evidence usable | n/a | **Retypes the contents** | Duplicate effort, delay, risk of transcription errors | **Observed** | B, C |
| 5. Assess | Waits | Assesses against the rules **[policy owner]** | Possibly interrupted by calls | Assumed | C |
| 6. Waiting / contact | May call to ask about status, requirements or receipt | Takes calls | Why residents call is unknown | Assumed | A, C |
| 7. Outcome | Gets the decision | Records the decision | Out of scope here | n/a | n/a |

The one evidenced bottleneck is **stage 4**. A and C both point at **stage 6**, but nobody knows why residents call. A dashboard only helps if they call about status.

---

## 5. Reworked stories

### From B (evidence)

**B1**: As a resident applying for support, I want to know what evidence is needed before I start, so that I can gather the right things once.
- The evidence requirements shown are exactly those supplied by **[policy owner]**. The team doesn't write them.
- *Assumption:* residents don't already know the requirements.

**B2**: As a resident, I want to send my evidence and get confirmation that it was received, so that I know my application can move forward.
- The resident sees confirmation listing each item received.
- The wording doesn't suggest that sending evidence means approval.
- *Builds on the existing prototype upload.*

**B3**: As a caseworker, I want uploaded evidence to reach me in a form I can use without re-keying, so that I can start assessing sooner and with fewer transcription errors.
- *Grounded in the observed retyping.*
- Acceptance criteria set the outcome and leave the technique open: the data caseworkers currently retype is available to them without manual re-entry.
- Before committing to this, confirm with **[policy owner]** whether re-keying exists for verification reasons.

### From A (dashboard)

**A1**: As a resident who has applied, I want to know the current stage of my application and what happens next, so that I don't have to chase the council.
- The stage names and descriptions come from **[policy owner] / the service owner**.
- A dashboard is *one possible* way to deliver this, not the requirement.
- *Assumption:* residents want this, and not knowing the status is a real problem for them. A1 is lower confidence than B2 or B3.

### From C (calls)

**C1**: As a caseworker, I want to spend less time on avoidable contact, so that more of my time goes on assessing applications.
- **Measure:** volume of avoidable contact, broken down by reason, before and after. "Fewer calls" moves here, as a measure.
- *Assumption:* contact takes up a meaningful share of caseworker time, and it's avoidable.
- C1 depends on why residents call. If they call about status, A1 addresses it. If they ask what to send, B1 does. If they're checking their upload arrived, B2 does. If the reason is something else, none of these stories address it.

**C2** (follows from B3): As a caseworker, I want to see whether an application has what's needed to be assessed, so that I don't start work I'll have to pause.
- What counts as "complete" is defined by **[policy owner]**.

---

## 6. Traceability

| Original | Needs | Journey stages | New stories | Confidence |
|---|---|---|---|---|
| A | N3, N4 | 3, 6 | A1 (also served partly by B2) | Low (assumed) |
| B | N1, N2, N3, N5, N7 | 1–4 | B1, B2, B3 | B3 evidenced; B1 and B2 assumed |
| C | N5, N6, N7 | 4, 5, 6 | C1, C2 (and benefits from B3) | Assumed, except the re-keying part |

**Suggested order, based on evidence rather than preference:**
1. B3: the only observed pain point, and it builds on work already done.
2. B2: small, and makes the existing upload trustworthy.
3. Hold B1, A1, C1 and C2 until their assumptions are tested and the policy content has been supplied.

---

## 7. Assumptions and open questions

These are stated so the team can decide what to do about them. I haven't planned or commissioned any research.

| # | Assumption / question | Affects | If it turns out false |
|---|---|---|---|
| Q1 | Why do residents contact the service? | A1, C1 | A1 or C1 may target the wrong cause |
| Q2 | Do residents struggle to know what evidence to provide? | B1 | B1 drops in priority |
| Q3 | Can residents upload evidence in the way the prototype assumes (device, file types, access needs)? | B2 | The upload route needs rethinking or an alternative |
| Q4 | Is re-keying required for verification or audit? | B3 | B3 becomes a policy conversation rather than a build item |
| Q5 | Does contact actually slow processing? | C1 | Item C's "faster processing" claim falls away |
| Q6 | Evidence requirements, application stages and the "complete" definition | B1, A1, C2 | Can't be built until **[policy owner]** supplies them |

**Out of scope:** eligibility rules, decision criteria, timescales or service standards. None of these were given, so none have been invented.
