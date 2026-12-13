I've drafted a plan below, but it isn't a build plan yet, because nothing defines what residents need to see. This repo is also empty, with no plan estate, templates or directives in it. So I've written this as a sketch for you to approve or change, not a plan file in a repo.

## The problem as it stands

- **What we have:** a councillor's feature request ("a residents' dashboard"). That names a solution but not the problem it solves.
- **Who is affected:** not known. "Residents" could mean people chasing a service request, people checking bin days, or people looking at how well the council is performing. Each group needs a different product.
- **Why a dashboard would help:** not stated. We need to know what residents can't see or do now and why seeing it would change anything for them.
- **Constraints:** two weeks, no research, and council accessibility and publishing duties.
- **What success looks like:** undefined. That's the main risk: we could ship on time and still meet nobody's need.

## Recommended shape: answer the question first, then build a small first version (2 weeks)

**Days 1–3: find out what it's for (this has to happen first)**
1. Spend 30 minutes with the councillor. What prompted the request (complaints, casework, a meeting)? Who is it for? What would show it worked?
2. Mine data the council already has, so we don't need new research: contact-centre call reasons, complaint categories, FOI themes, councillor casework, and the most-searched pages on the website. The top 3–5 "where is my…/when will…" questions are the likely candidates.
3. Run a quick check with 5–6 residents (phone or in person through the contact centre or a library). Show them the candidate questions and confirm which ones matter to them.
4. **Exit:** a one-page statement of which residents it's for, what they need to see and why, and what we will measure. The councillor signs it off.

**Day 4: decide scope**
5. Choose one or two needs that we have data for and can publish (no personal data, available from existing systems).
6. Choose a format. Check whether a simple page or an improvement to an existing service page would meet the need better than a dashboard.

**Days 5–9: build the first version**
7. Connect the chosen data sources and agree who owns them and how often they refresh.
8. Build the page or dashboard with accessibility (WCAG 2.2 AA) in from the start.
9. Test it with residents again on day 8 or 9 and fix what they struggle with.

**Days 10–10: release and measure**
10. Accessibility check, publish (or soft-launch), and start measuring against the success definition from day 3.

## What it must achieve (each with a way to check it)

- Residents in the target group can answer their top question without contacting the council. **Check:** task test with five or more residents, plus a later drop in calls for that reason.
- The data is accurate and refreshes on the agreed schedule. **Check:** spot-check against the source system.
- The page passes a WCAG 2.2 AA audit. **Check:** the audit report.

## Out of scope for these two weeks

- Logins or personalised views
- Covering every service
- A full discovery or user research programme
- New data collection

## Decisions I need from you

1. **Can it be a smaller first release?** If day 3 shows the honest answer is "one service, one or two indicators", is that acceptable to the councillor? Or is the deadline fixed for a fuller dashboard?
2. **Who signs off what it's for:** the councillor, a service manager, or you?
3. **Who has access to the data:** which systems and analysts can we use in week 1?
4. **Fallback if day 3 finds no clear need:** pause, or ship something internal for councillors instead? I'd recommend agreeing this now.

Once you've answered these, I can turn this into a step-by-step plan with tickets, owners and dates. I can also help structure the day 1–3 work, such as the interview questions and how to sort the existing contact data.
