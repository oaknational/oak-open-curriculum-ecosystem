# Delivery plan: residents' dashboard (2 weeks)

## What this two weeks can deliver

Right now we don't know what residents need, so we can't build a full dashboard yet. The biggest risk is shipping something on time that nobody uses. A councillor's request tells us there is a problem. It doesn't tell us what to build.

**My recommendation:** don't promise "the dashboard in two weeks." Promise this:

> **By day 10, a tested, accessible first version that answers the 2–3 questions residents ask most, plus evidence of what should come next.**

That still meets the deadline, and it gives the councillor something real to show. It also protects the team if the original idea turns out to be wrong.

## Before day 1: one conversation with the councillor (30 min)

Agree these points in writing:
1. **What problem are we solving?** Ask what prompted the request: complaints, a ward issue, or a manifesto commitment. Their answer is the first hypothesis we test.
2. **Who is it for?** All residents, or a specific group such as tenants, council tax payers or people reporting issues?
3. **What does success look like at two weeks?** Is it live to the public, a private beta, or a demo?
4. **What's fixed and what's flexible?** If the date is fixed, the scope has to be flexible. Get agreement on that now.
5. **Who signs off?** Name one decision-maker, and agree they'll respond within 24 hours.

## Week 1: find out what's needed, then decide

| Day | Activity | Output |
|---|---|---|
| **1** | **Use evidence the council already has.** Look at contact centre call reasons, top website searches and pages, complaint themes, FOI requests and councillor casework. This is the fastest stand-in for resident research. | Top 10 resident questions, ranked by volume |
| **1** | **Audit the data.** For each candidate item, check whether the data exists, who owns it, how fresh it is, whether there's an API or export, and whether it includes personal data. | Data feasibility matrix |
| **2–3** | **Quick resident research.** Do 5–8 short sessions: library or customer service centre visits, phone calls via the contact centre, or existing resident panels. Include people with access needs and low digital confidence. | Validated needs, written as user needs ("As a resident I need to… so that…") |
| **3** | **Check whether a dashboard is the right format.** Residents often need answers to specific tasks, like "when's my bin day?" or "what's happening with my report?", more than general stats. | Format decision |
| **4** | **Prioritise.** Plot each need by value to residents against how feasible the data is. Pick 2–3 for the first version. | Agreed scope for version 1 |
| **4** | **Governance triage.** If personal or account data is involved, start a DPIA screening. Check hosting and security requirements, and agree accessibility standards (WCAG 2.2 AA is a legal requirement for public sector sites). | Go/no-go on data use |
| **5** | **Prototype and playback.** Build a clickable or paper prototype and test it with 3–5 residents. Show it to the councillor. | **Decision gate:** build the agreed scope, adjust it, or pivot |

## Week 2: build a small first version

| Day | Activity |
|---|---|
| **6–8** | Build the 2–3 agreed items. Use the existing CMS and design system (e.g. GOV.UK Frontend or the council's own) rather than bespoke tooling. Use static or daily-refreshed data where possible, because real-time integrations are where timelines slip. |
| **8** | Accessibility check: automated tools plus a manual keyboard and screen reader pass. Plain-English content review. |
| **9** | Usability test with 3–5 residents, then fix the top issues. Add a simple feedback mechanism ("Was this useful?") and analytics. |
| **10** | Release as a beta, labelled as such, with an accessibility statement. Show it to the councillor with: what we built, what we learned, what's next. |

## Who you need

- **Product owner or service owner:** one person who can make scope decisions every day.
- **User researcher:** can be borrowed part-time, but needs to be dedicated for days 2–5.
- **Designer / content designer**
- **1–2 developers**
- **Data owners** from the relevant services, booked on day 1 because their availability is the hidden critical path.
- **Information governance contact:** on call, not just consulted at the end.

## Main risks and how to handle them

| Risk | Mitigation |
|---|---|
| The data isn't available or is poor quality | Feasibility audit on day 1. Choose items based on the data that actually exists. |
| Scope grows ("can it also show…") | Keep a written backlog for version 2. The day 5 gate is the only point where scope changes. |
| Personal data adds DPIA and security delays | Use only aggregated, non-personal data in version 1. Put account-level features in version 2. |
| Research shows a dashboard is the wrong answer | Treat that as a success. Two weeks spent learning it is cheaper than a year of maintaining an unused product. Present the alternative at the day 5 gate. |
| No resident access in time | Use contact centre staff as proxies, and add on-the-spot "intercept" questions on high-traffic web pages. |
| The accessibility check is left to the end | Use design system components from day 6 and test as you build. |

## After the two weeks

- Review usage and feedback after 4–6 weeks.
- Agree an owner for keeping the data accurate. Dashboards with stale data lose residents' trust fast.
- Plan the next increment from the backlog, prioritised by evidence.

If it would help, I can draft the councillor briefing note, a research discussion guide for days 2–3, or the data feasibility matrix template.
