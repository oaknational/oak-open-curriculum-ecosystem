# Residents' dashboard: two-week delivery plan (draft)

My recommendation is not to commit to building "a dashboard" yet. Commit to releasing the smallest useful thing by day 10, and let evidence gathered in days 1–4 decide what goes in it. Right now the request names a solution, but nobody has said what problem it solves. If you build first, you risk a well-made dashboard that residents don't use.

## The problem, as far as we know it

- **Gap:** The councillor thinks residents can't see something they need. We don't yet know what that is.
- **Who it affects:** Unknown. It might be residents, or it might be the councillor's caseworkers dealing with repeat queries.
- **Working assumption:** Residents contact the council, or get frustrated, because they can't see some piece of information. If we make it visible, those contacts and that frustration should go down.
- **Constraints:** Two weeks. Public-sector accessibility rules (WCAG 2.2 AA plus an accessibility statement). Data protection, if any personal or location data is involved. Whatever data the council already holds.
- **Success:** Residents can answer their most common question unaided, and fewer people contact the council about it.

## Plan (10 working days)

| Days | Work | What it produces |
|---|---|---|
| **1** | **Talk to the councillor (45 min):** what prompted the request (complaints, casework, a meeting)? Which service is it for? What should change for residents? What does "done" look like on day 14? **Gather existing evidence:** contact-centre call reasons, complaints, FOI requests, website search terms and analytics, casework themes. | A clear statement of the problem. A first list of what residents are asking. |
| **2–4** | **Quick research:** 5–8 short resident conversations, recruited through callbacks, a resident panel or front desks, plus 2–3 frontline staff. **Data audit:** for each candidate question, does the data exist, who owns it, how often it updates, how good it is, and whether it's personal. | A ranked list of resident questions, each with its evidence and whether data is available. |
| **4** | **Scope decision** with the councillor and the service owner: pick 1–3 needs that are both evidenced and backed by data. Also decide the format. It may turn out to be a status page or a notification, not a dashboard. | Agreed scope for the build. |
| **5–8** | Build a thin version against real data. On day 7 or 8, test it with 3–5 residents, including at least one who uses assistive technology. | A working version, with test findings. |
| **9** | Fix what testing found. Run an accessibility check, review the content, finish data-protection screening, and publish an accessibility statement. | Ready to release. |
| **10** | Release (as a limited beta if confidence is low). Record a starting baseline (e.g. weekly calls on the topic). Demo to the councillor. | Live service, plus a way to measure it. |

**Running alongside from day 1:** hosting and deployment route, data access agreements, data-protection screening. These usually take longer than the build.

## How we'll know it worked

1. Every item in the release traces back to evidence from days 1–4, not to assumption.
2. In testing, at least 4 of 5 residents answer the top question without help.
3. It meets WCAG 2.2 AA, checked by an audit and an assistive-technology test, and the accessibility statement is published.
4. The data shown matches the source system and updates as often as stated.
5. A baseline is recorded so the effect can be measured after launch. Who reviews it, and when, is decided on day 10.

## Out of scope for this two weeks

- A dashboard that tries to cover everything.
- Resident logins or personalised views, unless the research clearly calls for them.
- Data that doesn't already exist or can't be refreshed reliably.

## Main risks and fallbacks

- **Not enough residents recruited in time:** lean on contact-centre and search data. They're often the best stand-in for what residents need.
- **The data isn't available:** narrow to the needs that do have data. Report the rest as a finding rather than faking it.
- **The councillor expects something different:** the day-1 and day-4 checkpoints exist to catch this early.

## Three questions only you can answer

1. **What happens at the deadline?** Is it a committee date, a public promise or a demo? That tells us whether a limited beta of 1–3 needs is acceptable.
2. **Which service is this for?** And who is the service owner who can make the day-4 scope decision?
3. **Is there an existing way to reach residents for research** (a panel, contact-centre callbacks)? Or do we start recruiting today?

This is a draft until you approve it. There's no planning folder in this repo, so I haven't saved it as a file. Answer those three questions and I'll finalise it.
