I've drafted this as a sketch. It doesn't govern any work until you approve it. This repo has no plan files, schema or templates, so I haven't saved a file. Nothing in this plan depends on a file format; tell me where you want it kept.

# Residents' dashboard: delivery plan (draft)

## The problem, not the solution

At the moment we have a solution ("a dashboard") with no problem attached to it. Here is the gap:

- **What's missing:** a councillor has asked for something to be built, but nobody knows what residents need to see.
- **Who it could harm:**
  - **Residents**, if we build the wrong thing. They still can't find out what they need, and they keep phoning or emailing.
  - **The councillor**, if the dashboard launches and nobody uses it.
  - **The service team**, who would have to maintain it.
- **Our guess at the cause:** the request is probably standing in for a real complaint, such as "residents keep asking where their case or service request has got to" or "people say the council isn't open about how it performs". The fix depends on which complaint it is. It might be a status page, a performance summary, or not a dashboard at all.
- **Fixed constraints:** two weeks, no research, and a public-sector duty to meet the accessibility regulations.
- **What success looks like:** after go-live, residents can answer one specific question they couldn't answer before, and we can see that happen.

## The main risk

If we spend all two weeks building, we ship a guess. If we spend them all on research, we ship nothing. So the plan **sets a fixed time limit on finding out what residents need, then builds the smallest useful version.**

## Sequence

| Days | Step | Output | What it unblocks |
|---|---|---|---|
| 1 | **Meet the councillor (60 min).** Ask what prompted the request, which residents raised it, and what they asked about. | The real problem in one sentence, plus who has it | Every later step |
| 1–3 | **Use the evidence we already have.** Contact centre call reasons, complaint themes, FOI requests, web search terms and analytics, and casework notes. | The 3–5 questions residents ask most | Choosing the scope |
| 2–4 | **Quick resident check.** 5–8 short conversations or street interviews, plus frontline staff who take the calls. | Evidence for the top questions, or evidence against them | Choosing the scope |
| 4 | **Scope decision (owner + councillor).** Pick **one** resident question to answer. Confirm we hold reliable data for it. | Approved scope and acceptance criteria | Building |
| 5–9 | **Build the thinnest slice.** One page that answers that one question from existing data. Accessible from the start. No logins and no personal data, unless the scope decision explicitly requires them. | Working page in a test environment | Testing |
| 8–9 | **Test with 3–5 residents**, including at least one who uses assistive technology. | Findings, with fixes applied | Release |
| 10 | **Release as a beta** with a feedback route, and brief the councillor. | Live page, labelled beta | Measuring |

Day 4 is the critical gate. If the data behind the chosen question is unreliable or unavailable, we pick the next question on the list. We don't fill the page with numbers just because we have them.

## Acceptance criteria (each with a way to prove it)

1. Residents in testing can answer the chosen question unaided in under a minute, without contacting us. **Proof:** usability notes from the day 8–9 sessions, held by the service owner.
2. The page passes WCAG 2.2 AA. **Proof:** automated checks plus a manual screen-reader pass, recorded in the release notes.
3. The figures shown match the source system on release day. **Proof:** a data reconciliation check, signed off by the data owner.
4. After release, contacts about the chosen question can be tracked against the pre-launch baseline. **Proof:** contact-centre reporting, reviewed by the service owner. This only works if we record a baseline in days 1–3.

## Out of scope for these two weeks

- More than one resident question
- Personalised or logged-in views
- New data collection or new integrations
- Ward-by-ward breakdowns, unless the scope decision makes them the one question
- Measuring long-term impact beyond the baseline comparison

Any of these can be planned later if the beta shows a need. I'm not promising a "phase 2".

## Decisions only you can make

1. **Can the first ~4 days go on finding out what residents need?** This plan depends on that. If the answer is "build from day 1", the risk of shipping the wrong thing becomes high, and I'd want that accepted explicitly.
2. **Who has the final say on scope on day 4:** you, the councillor, or the service manager?
3. **Is "beta, one question" an acceptable thing to launch on the deadline?** Or did the councillor commit to something specific in public?
4. **Who owns the data** for the likely topics, and can they give an hour in week 1?

Once you've answered these, I can turn days 1–4 into a short guide for the discovery work (interview questions and an evidence template). After the day-4 decision I can write the slice-by-slice build tasks.
