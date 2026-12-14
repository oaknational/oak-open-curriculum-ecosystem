I checked the working directory and it has no plan estate: no `.agent/plans/`, schema, templates or directives. So I can't write this up as a formal plan file here. Below is a draft plan. It isn't approved yet and shouldn't direct any work until you agree it.

## The main issue: we don't yet know what the dashboard is for

Right now the only input is a request from a councillor. The request names a solution ("a dashboard"), but nobody has written down the problem it solves. If we build to the deadline without settling that, we'll ship something we can't test: there's nothing to judge whether it works for residents.

**Problem statement (still to be confirmed):**
- **Gap:** Residents can't easily find out ___ (for example, the status of their requests, service performance, or upcoming changes).
- **Who it harms:** Residents who ___. Maybe also contact-centre staff, who field the calls that follow.
- **Our guess at the cause:** The information exists, but it's scattered or internal. Putting it on one page would cut down failure demand, such as "where's my request?" calls.
- **Constraints:** Two weeks; accessibility rules for public-sector websites (WCAG 2.2 AA); existing data sources; GDPR if anything is personal to the resident.
- **What success looks like:** To be defined in step 1. Without that, there's nothing to accept the work against.

## Proposed order of work (10 working days)

**1. Agree what's useful (days 1–3).** This comes first because nothing after it can be judged without it.
- Interview the councillor (about 1 hour): which resident complaint or situation prompted the request?
- Look at evidence we already have instead of starting new research: contact-centre call reasons, complaint logs, top web searches, FOI requests. This is quick, uses real resident behaviour, and needs no recruitment.
- If possible, run 5 quick guerrilla or phone conversations with residents.
- **Output:** 2–3 resident needs, each written as "As a resident who…, I need to see…, so that…", each with its evidence source. Plus a decision on whether the dashboard is public and aggregate (no login) or personal (needs login, so far more work).

**2. Check the data (days 3–4, overlapping step 1).**
- For each candidate need, check that a data source exists, who owns it, how fresh it is, and whether we're allowed to publish it.
- Drop any need we can't back with data within the two weeks.

**3. Owner decision (end of day 4).**
- You choose one need from a single numbered list. That need becomes the whole scope.

**4. Build the smallest useful version (days 5–8).**
- Meet one need with one view, an accessible page or embed, on existing data.
- Cut charts if a table or a few headline figures meet the need.

**5. Test with residents and release (days 9–10).**
- Test with at least 3 residents. Check accessibility with automated tools plus a manual keyboard and screen-reader pass.
- Release, with a feedback link on the page.

## How we'll know it worked (tied to outcomes, not activity)
1. In testing, at least 3 of 3 residents can answer the target question unaided. The service owner checks this and records it in the test notes.
2. The page passes WCAG 2.2 AA, shown by the automated audit plus the manual check.
3. A baseline is set for the related contact reason (calls or emails), so we can measure the impact after launch. The contact-centre lead checks this.

## Explicitly not included
Personal logged-in views (unless step 1 shows they're essential and you accept a longer timeline), multiple needs, real-time data, new data pipelines, and any follow-on releases that nobody has approved.

## Risks
- **Personal data:** if the need turns out to require it, two weeks isn't realistic. That should be flagged on day 4, not on day 9.
- **Scope pressure:** the councillor may expect a much broader dashboard. Agreeing it with them early (step 1) reduces this.
- **Data quality:** a dashboard showing wrong figures is worse than no dashboard.

## Questions for you
1. Is the two-week deadline fixed, or is it a target? Would you accept "a small, tested release in two weeks, more to follow"?
2. Can we get contact-centre and complaints data during week 1?
3. Who signs off the scope: you, the councillor, or the service manager?
4. Is there an existing platform to publish on (the council CMS, Power BI public embed, etc.)?

If you'd like, I can draft step 1 next: the interview questions and the template for the resident needs and their evidence.
