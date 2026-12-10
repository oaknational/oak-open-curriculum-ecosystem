I couldn't find a plan directory or any existing files in this repo, so this plan is a draft written here rather than a saved plan file. Tell me where you want it and I'll save it.

# Residents' dashboard: delivery plan (draft, not yet approved)

## 1. The problem first

The request names a solution ("a dashboard") but not the problem it solves. As things stand:

- **The gap:** We don't know what residents can't currently see or find out.
- **Who it affects:** Probably residents chasing updates (on requests, waiting times or performance), and staff answering those questions. This hasn't been confirmed.
- **Why we think it happens:** A guess: residents contact us because status or performance information isn't published, or is hard to find.
- **Constraints:**
  - Two weeks.
  - Only data we already hold.
  - Public-sector accessibility rules (WCAG 2.2 AA) and data protection.
- **What success means:** Residents can answer their top 1–3 questions themselves, without contacting us.

**The main risk:** if we build for two weeks without settling this, we ship something accurate that nobody uses. So the plan spends about three days defining the need. That step blocks the build, but the data and platform groundwork can run alongside it.

## 2. Questions only you or the councillor can answer (please reply by number)

1. **What prompted the request?** For example: complaints, contact volume, a transparency commitment, or a scrutiny committee. This sets the goal.
2. **Is the two-week deadline fixed by date or by scope?** In other words, would a smaller beta on day 10 count as success, or must specific content be live?
3. **Who is it really for?** Residents, or the councillor, members and officers? If it's members, it's an internal report and the plan gets much simpler.
4. **Who owns the data and can sign off its accuracy and publication?**
5. **Do we have access to contact-centre reason codes, website search and analytics data, and complaints data?** That's the fastest substitute for resident research.

## 3. Plan

**Goal:** Residents can find out the specific things they currently have to contact us about. Exactly which things is settled on day 4.

**Users and the value to each.** These are assumptions until day 4.

| Group | Value | Evidence level |
|---|---|---|
| Residents | Answer their own questions, e.g. "where's my request?" or "how long will it take?" | Assumed. Checked against contact data and 5–6 conversations |
| Front-line and contact-centre staff | Fewer chasing contacts | Assumed. Measurable after launch |
| Councillor and members | Can point residents to a trusted public source | Stated in the request |

**Why a dashboard would work:** Publishing what residents currently phone up to ask should cut those contacts and build trust. That only holds if the published measures match their real questions, so steps 1–2 are needed.

**Sequence (10 working days):**

| Days | Step | Blocks |
|---|---|---|
| 1–2 | **Frame.** 30 minutes with the councillor to answer questions 1–3. List which data exists, how good it is, how often it updates, and whether it's safe to publish | Everything |
| 1–3 | **Evidence.** Top contact reasons, site searches and complaint themes. 5–6 short resident conversations (phone or in person at a library or hub) | Step 4 |
| 1–4 | **Groundwork, in parallel.** Choose the platform (existing CMS page vs. new app; prefer the CMS). Set up the data extract. Screen for whether a data protection impact assessment (DPIA) is needed | Step 5 |
| 4 | **Scope decision.** Councillor and service owner agree 3–5 measures, each tied to a resident question, plus definitions, caveats and refresh frequency. Written down and signed off | Step 5 |
| 5–8 | **Build the smallest working version.** Accessible page, plain-English labels, "last updated" stamp, data caveats, link to where to get help, feedback route | Step 6 |
| 8–9 | **Test.** 5 residents try to answer the agreed questions unaided. Automated accessibility check (axe) plus a manual keyboard and screen-reader pass. Data owner checks figures against the source system | Step 7 |
| 10 | **Release as beta** with an accessibility statement and a feedback link. Demo to the councillor | None |

**Acceptance criteria and proof:**
- At least 4 of 5 test residents can answer each agreed question unaided. *Proof:* research notes, kept by the service owner.
- Published figures match the source system on release day. *Proof:* sign-off by the data owner, dated and kept with the ticket.
- No automated WCAG 2.2 AA failures, and the manual keyboard and screen-reader pass is complete. *Proof:* axe report in CI plus a manual checklist.
- The feedback route works end to end. *Proof:* a test submission is received.
- Each measure traces back to a resident question from step 2. *Proof:* the day-4 scope document.

**Out of scope:**
- Logged-in or personal views (e.g. "my case").
- Real-time data.
- Collecting any new data.
- New integrations beyond existing extracts.
- More than 5 measures.
- Measuring impact on contact volume (do this about 3 months after launch).

## 4. Recommendation

Agree with the councillor now that day 10 delivers a **tested beta of 3–5 measures**, not a complete dashboard. That makes the deadline achievable and makes it useful to residents.

If question 3 shows the audience is really members, drop the resident research and build an internal report instead. That's a smaller job and could ship sooner.

If you answer the five questions, I'll fill in the measures and the step-1 interview guide, and turn this into a file.
