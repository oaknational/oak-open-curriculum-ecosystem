# Residents' dashboard: two-week delivery plan

## What I recommend

Two weeks isn't enough to research residents properly, decide what they need and build a polished dashboard. If you try to do all three, the likely result is a dashboard built around the councillor's assumptions that residents don't use.

Use the two weeks to **ship a small, tested first version**: one or two things residents need to see, checked with real residents, live or ready to go live by day 10. Present it as release one of an ongoing service, not the finished product.

Agree this with the councillor on day 1. It's the decision everything else depends on.

---

## Day 1: Turn the request into a problem statement

Spend an hour with the councillor and ask:
- **What prompted this?** For example, complaints, a scrutiny question, a manifesto commitment or comparison with another council.
- **Who is it for?** All residents, people waiting on a service such as repairs or planning, or people who want to see how the council is performing?
- **What should happen differently once it exists?** For example, fewer "where's my request?" calls, more trust, or better transparency.
- **What counts as success in two weeks, and in three months?**

**Output:** a one-page brief with the problem, users, success measures, what's out of scope, and the assumptions you're testing.

Who it's for changes everything. A "track my case" tool and a "council performance" page are very different products with different data, privacy and security needs.

## Days 2–4: Fast discovery using evidence you already have

You have no research, but you probably do have evidence. Look at:
- **Contact centre data:** the most common call and email reasons, especially "chasing" and "status" calls.
- **Complaints, member enquiries and FOI requests:** what are people asking to see?
- **Web analytics and site search terms.**
- **Frontline staff:** short interviews with 3–5 call handlers or caseworkers. They know what residents ask.
- **Quick resident research:** 5–8 short conversations at a library, customer service point, community group or by phone. Include people with access needs and people who don't use digital services much.
- **Data audit:** which data you can actually show, where it lives, how often it updates, how reliable it is, and whether it includes personal data.

**Output:** the top 3–5 resident needs, ranked by evidence, set against the data you have.

## Day 5: Decide the scope

Choose **1–2 needs** where there's strong evidence and the data is available and reliable. Write user stories and acceptance criteria. Get the councillor's sign-off on what's in, what's out and what comes later.

## Days 6–9: Build and test as you go

- Build the simplest version that could work. Consider whether an accessible web page on the council site would do the job before building a custom dashboard.
- Use your design system (GOV.UK Frontend or the council's own) so you're accessible by default.
- Prototype on day 6 and test it with 3–5 residents on days 7–8. Change it based on what you learn.
- Run the checks in parallel:
  - **Accessibility:** WCAG 2.2 AA is a legal duty under the public sector accessibility regulations, so you'll need an accessibility statement.
  - **Data protection:** talk to your DPO early. If you show case-level or personal data, you'll need a DPIA, and that can take longer than two weeks.
  - **Security and IT sign-off** if you're connecting to back-office systems.
  - **Welsh language**, if that applies to you.
  - **Content:** plain English, and say when the data was last updated.

## Day 10: Release and show the work

- Release as a public beta with a feedback link, or as a private beta if sign-off isn't finished.
- Show the councillor what you learned, not just the screens.
- Set up measurement against the day 1 success measures.

---

## Main risks and how to handle them

| Risk | How to handle it |
|---|---|
| The councillor expects a full dashboard | Agree the scope in writing on day 1 and show progress twice a week |
| Data is poor or unavailable | The data audit on days 2–4 decides the scope. Don't promise numbers you can't produce |
| Personal data means a DPIA is needed | Start with aggregate or non-personal data and add case-level data later |
| It only works for digitally confident residents | Include people with low digital confidence in research and keep offline routes available |
| It's left unmaintained after launch | Name an owner and decide how the data gets refreshed before go-live |

## What you need from the councillor this week

1. Agreement to a "first release in two weeks" approach.
2. An hour on day 1 for the brief, and 30 minutes on day 5 to sign off the scope.
3. Help reaching residents, such as ward contacts or community groups.

If you tell me which service area this is for (for example housing repairs, waste, planning or council tax) and what data you have, I can make this more specific. That includes likely resident needs, a draft brief and a research discussion guide.
