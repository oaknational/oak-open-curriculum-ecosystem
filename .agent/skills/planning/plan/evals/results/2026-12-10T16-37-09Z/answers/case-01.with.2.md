I checked the working directory first. It's an empty repo with no plan structure in it, so I've written the plan here rather than saving a file.

# Residents' dashboard: delivery plan (draft, needs your sign-off)

## The problem
The request asks for a specific solution ("a dashboard") before anyone has said what problem it solves. So the plan doesn't treat "dashboard" as settled. It treats it as one possible answer.

- **What's missing:** we don't know what residents need to see, or why the councillor asked.
- **Who loses if we guess wrong:** residents, who get a page that doesn't answer their questions and keep phoning or emailing. The councillor, whose request is met on paper but not in practice. The service team, who end up maintaining something nobody uses.
- **Working guess (to be tested):** the councillor is hearing the same resident complaints or questions again and again, such as "where's my case?", "when is my bin collected?" or "why hasn't X been fixed?". Showing that information openly would cut those contacts and rebuild trust.
- **Constraints:** two weeks, no research budget. As a UK public sector site it must meet WCAG 2.2 AA under the Public Sector Bodies Accessibility Regulations. UK GDPR applies to anything that shows case-level data.
- **What success looks like:** residents can answer their top 1–3 questions without contacting the council, and we can show that.

## My recommendation
Plan the two weeks as "find the need, then ship the smallest thing that meets it." Don't plan them as "build a dashboard." Two weeks is enough for a useful first version. It isn't enough to guess the scope and also get it right. The biggest risk isn't missing the deadline. It's hitting the deadline with the wrong product.

## Sequence

| Days | Step | Output |
|---|---|---|
| 1 | **Councillor interview (30–45 min):** what prompted the request, which residents, what they'd see as success. | The actual problem in one sentence |
| 1–2 | **Use the evidence the council already has** in place of the research we don't have: contact centre reasons, complaint themes, FOI requests, website search terms and analytics, councillor casework. | The top 5 resident questions, ranked by how often they come up |
| 2–3 | **Quick resident check:** 5–8 short conversations (library, online panel, people who've recently contacted the council) to confirm or overturn the ranking. | Top 1–3 needs, each with its evidence |
| 3 | **Data check:** for each need, is the data available, accurate, updated often enough, and safe to publish? | Each need marked feasible or not, with a named data owner |
| **4** | **Scope decision (your call):** pick the 1–3 needs to deliver. Decide the form. It may turn out to be a status page or lookup tool rather than a dashboard. | A signed-off scope |
| 5–8 | **Build** the smallest version. Use standard design-system components (e.g. GOV.UK Frontend) and build accessibility in from the start. | A working version |
| 8–9 | **Test** with 5 residents, plus an accessibility check (automated tools and a manual screen-reader and keyboard pass). Fix what comes up. | Test findings, fixes made |
| 10 | **Go live** (or soft launch), with measurement switched on. Brief the councillor on the evidence and the reasoning behind the scope. | Live service and a short briefing |

Day 4 is where you and the councillor sign off scope. If the evidence shows the need is something other than a dashboard, that's where we change course, and we'll have the evidence to justify it.

## Success criteria and how we'll check them
1. **Each item shown answers a resident need backed by evidence** (contact data plus the resident check). *Check:* the day-3 evidence log, reviewed by the service owner.
2. **At least 4 of 5 test residents find the answer to their question without help.** *Check:* day 8–9 test notes.
3. **Meets WCAG 2.2 AA, with an accessibility statement published.** *Check:* audit results, plus the statement live on the site.
4. **No personal data exposed. A data protection impact assessment (DPIA) screening is done if any case-level data is shown.** *Check:* sign-off from the Data Protection Officer.
5. **Contacts about the chosen topics start falling.** *Check:* the service owner compares contact-centre figures 4–6 weeks after launch. This is a lagging measure, so it can't be confirmed by day 10.

## Out of scope for these two weeks
- Logins or personalised accounts
- Anything beyond the 1–3 needs chosen on day 4
- New data pipelines. We only show data that already exists and is reliable.
- Councillor-facing analytics. If those turn out to be the real need, they're a separate product.

## Risks
- **The councillor expects a specific screen.** The day-1 interview and day-4 sign-off bring this out early.
- **The data isn't fit to publish.** The day-3 check means we drop that item or narrow it, rather than ship misleading figures.
- **Recruiting residents in a week is hard.** Use people who've recently contacted the council, and accept 5 conversations as enough at this stage.

## Questions only you can answer
1. **What is the deadline tied to** (a committee date, an announcement)? This tells us whether a soft launch on day 10 is acceptable.
2. **Can we get 45 minutes with the councillor on day 1** and a sign-off slot on day 4?
3. **Who owns the contact-centre and service data**, and can they share it within 48 hours?
4. **Who signs off this plan and the day-4 scope:** you, the service owner, or the councillor?

If you'd like this kept in the repo as a file a team can work from, I can write it as a markdown plan. Once the councillor interview is done, the needs step can also be run as a separate structured exercise that records the evidence behind each need.
