# Delivery plan: residents' dashboard (2 weeks)

## The core problem

We have a solution (a "dashboard") but no defined problem. If we spend two weeks building one without knowing what residents need, we'll ship something hard to change, nobody will use it, and it will have to be maintained anyway. The plan below uses the deadline to **find out what residents need and ship a small first version that works**, not to build a full dashboard from guesses.

I'd agree one thing with the councillor on day 1. On day 14 they get a **live or ready-to-launch first version covering 1–3 resident needs, backed by evidence**, plus a roadmap. They do not get a full dashboard.

---

## Week 1: Find out the need, then decide

**Day 1: Meet the councillor (1 hour)**
- What prompted the request? Complaints, casework, a committee question, another council's example?
- Which residents is it for, and what should they be able to *do* after seeing it?
- What counts as success for the councillor? Fewer calls, transparency, political visibility?
- Is the two-week date fixed (a committee meeting, an announcement) or just a wish?
- Write down the answers as **assumptions to test**, not requirements.

**Days 1–3: Look at the evidence we already have (no recruitment needed)**
- Contact centre call reasons and volumes. What do residents ring up to ask about?
- Complaints, councillor casework, FOI requests.
- Website analytics and site search terms.
- Service teams. Ask frontline staff "what do residents keep asking you?"
- The data that actually exists. What can we show reliably, and how often does it update? (Bin collections, planning applications, repair requests, council tax, roadworks, service performance.)

**Days 2–5: Quick research with residents**
- 5–8 short interviews or guerrilla sessions (library, customer service centre, phone callbacks to recent contacts).
- Include people with access needs and people who rarely go online.
- Ask what they're trying to find out or get done. Don't ask "would you like a dashboard?"

**Day 5: Decide**
- Pick the **1–3 needs** with the strongest evidence *and* reliable data behind them.
- Write them as user needs: *"As a resident, I need to know [X] so that [Y]."*
- Agree the scope with the councillor and the service owner, including what's out of scope.
- **Check: should this be a dashboard at all?** The answer might be a better content page, a notification, or a fix to an existing service. Be ready to say so.

## Week 2: Build, test, ship

**Days 6–9: Build the smallest useful version**
- Build on the council's existing website and design system (or the GOV.UK Design System) instead of a bespoke dashboard tool.
- Use existing data feeds only. No new integrations in this window.
- Use plain language and show the date each piece of data was last updated.
- Build to accessibility requirements (WCAG 2.2 AA) from the start. It's a legal requirement and costly to retrofit.

**Days 8–10: Test with residents**
- Two rounds of usability testing with 5 people each, including assistive technology users if possible.
- Fix between rounds.

**Days 10–12: Get ready to go live**
- Accessibility check and accessibility statement.
- Data protection review (DPIA screening) if any personal or location data is involved.
- Content sign-off from the service owner.
- Decide who owns the data and the page after launch. Without an owner, it goes stale.

**Days 13–14: Launch and hand over**
- Soft launch (beta label and feedback link) rather than a big announcement.
- Set up basic measures: use, feedback, and whether calls about those topics go down.
- Show the councillor what launched, the evidence behind it, and a prioritised backlog for what comes next.

---

## Risks and how to handle them

| Risk | Mitigation |
|---|---|
| Councillor expects a full dashboard on day 14 | Agree the outcome on day 1 and give short written updates twice a week |
| Data is poor, stale or locked in systems | Audit data in days 1–3; only include data that's reliable |
| Can't recruit residents quickly | Use contact centre staff, customer service drop-ins, people who recently contacted the council |
| Scope grows ("can it also show…") | Keep a visible backlog: "yes, next iteration" |
| No one owns it after launch | Name a service owner before go-live, or don't launch |
| Political sensitivity of performance data | Agree with comms and the service lead which figures are shown and how they're explained |

## Minimum team
- Delivery or product lead (part-time is fine): owns scope and the councillor relationship
- User researcher, or someone who can run interviews, even borrowed for week 1
- Content designer
- Developer with access to the website or CMS and the data sources
- Service owner or subject expert: a few hours a week for decisions

## Decisions needed this week
1. Is the deadline fixed, and what's driving it?
2. Will the councillor accept "evidence-based first version plus roadmap" as the day-14 outcome?
3. Who is the service owner after launch?
4. Can we get contact centre data and 2–3 days of a researcher's time?

If you tell me which services the councillor has in mind, or what data sources you have, I can turn this into a day-by-day plan, a discovery interview guide, or a one-page brief to agree with the councillor.
