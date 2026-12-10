I didn't find a plan estate in this workspace (the working directory is empty), so I've written the plan here rather than as a file. If you want it as a plan file in a repo, tell me where.

# Delivery plan: residents' dashboard (status: sketch, not yet approved)

## My recommendation first

"We need a residents' dashboard" describes a solution before anyone has named the problem. With no research and no definition of what residents need, the biggest risk isn't failing to ship in two weeks. It's shipping something on time that no resident uses. So I wouldn't spend the two weeks building "a dashboard". I'd spend them on **three days of fast discovery, one decision point with the councillor, then building and releasing the smallest useful thing.** That might be a dashboard, or it might be one status page. The deadline then means a working, tested release of the right thing, rather than a guess with charts on it.

## Problem framing (to confirm in discovery)

- **Gap:** residents can't easily see something they care about. We don't yet know what.
- **Who it harms:** residents who currently phone, email or complain to find it out, and the staff and councillors who field those contacts.
- **Working guess at the cause:** these are mostly "where's my…?" or "when is…?" questions (bin collections, reported faults, applications, roadworks, council tax). They create avoidable contact because the information exists but isn't visible to residents.
- **Constraints:** two weeks, data we can actually publish, and the public-sector accessibility rules (WCAG 2.2 AA).
- **Success looks like:** residents can answer their top question without contacting the council, and contacts on that topic go down.

## Who it's for

| Group | Value (a guess until discovery confirms it) |
|---|---|
| Residents | Answer their own question quickly, on a phone, without calling |
| Contact centre and service staff | Fewer repeat "status" contacts |
| The councillor | A visible response to what they're hearing from constituents, backed by evidence |

These are guesses until days 1–3 produce evidence.

## Sequence

**Days 1–3: Discovery (timeboxed, runs in parallel)**
1. **30 minutes with the councillor:** what prompted the request? Which residents, which complaints, which examples?
2. **Contact data:** top 10 contact reasons from the contact centre, complaints, FOI requests, website search terms and top pages. This is the cheapest evidence available and probably the strongest.
3. **Pop-up research:** 5–8 residents (library, reception, phone callbacks) plus 2–3 contact-centre staff. Ask "what do you contact us to find out?"
4. **Data check:** for each likely topic, is the data available, current, publishable and free of personal data? **This is the main risk to the deadline.**

**Day 4: Decision point with the councillor and service owner**
- Pick **one** need, the one most common in the evidence that also has data ready.
- Agree a one-line definition of what a resident needs to see, plus the acceptance criteria below.

**Days 5–9: Build the thinnest slice**
- One page or view for that one need. Mobile first and accessible from the start, not checked at the end.
- Test it with 3–5 residents by day 7 and change it based on what they say.

**Day 10: Release and measure**
- Release as a beta with a feedback link.
- Write a short note for the councillor: what we found, what we built, what's next and why.

## Acceptance criteria and how each is proven

1. **A resident can find the answer to the chosen question in under a minute, without help.** Proven by moderated tests with at least 5 residents, recorded in the research log. The service owner verifies this.
2. **It meets WCAG 2.2 AA.** Proven by automated checks in CI plus a manual keyboard and screen-reader pass.
3. **The data is accurate and current.** Proven by an automated freshness check plus a spot-check against the source system, signed off by the service owner.
4. **No personal data is exposed.** Proven by a data protection sign-off before release.
5. **We can see whether it worked.** A baseline of contacts on the chosen topic is recorded on day 3 and compared 4–6 weeks after release. This is measured after the two weeks end, but the baseline has to be taken within them.

## Out of scope

- Logins or personalised account views, unless discovery shows they're essential (if so, they won't fit in two weeks).
- Covering more than one need or service.
- New data pipelines or integrations that don't exist today.
- Analytics-style charts nobody asked for.

## Risks

- **The data isn't ready or can't be published.** Found on day 1 rather than day 9. If it fails, choose the next need on the list.
- **Pressure to build the original idea regardless of the evidence.** The day 4 decision point exists to handle this openly.
- **No access to residents in week one.** Use contact-centre staff and contact data as a stand-in, and say clearly in the plan what that evidence can and can't show.

## Questions only you can answer

1. **What does the two-week deadline actually bind?** A public launch, a committee meeting, or something to show the councillor? This changes how much "release" is needed on day 10.
2. **Who is the product owner** who can make the day 4 decision? Is the councillor content to have the decision come from evidence rather than their original wording?
3. **Can we get contact-centre data and talk to residents this week?** Who do I need to ask?
4. **Which service systems** do we own data from and are allowed to publish?

Once those are answered, I can tighten the plan and do a proper pass on resident needs to turn the discovery questions into specific needs to test.
