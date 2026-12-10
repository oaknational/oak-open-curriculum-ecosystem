I've drafted this as an unratified sketch plan below. This repo has no plan files or plan templates (`.agent/` doesn't exist), so I haven't written a file. I can save it wherever you want.

# Residents' dashboard: delivery plan (sketch, not yet approved)

## The problem
The request names a solution ("a dashboard") but not the problem. Right now:
- **Gap:** Something prompted the councillor to ask. It might be residents complaining, contacting the council repeatedly, or not knowing the status of something. We don't know which.
- **Who it affects:** Unknown. "Residents" is too broad to design for.
- **Cause (our guess):** Residents can't easily find out something they need, so they contact the council or lose trust. This is unproven.
- **Constraints:** Two weeks. Public-sector accessibility rules (WCAG 2.2 AA). Data protection if any personal data is shown. Only data the council already holds.
- **Success:** Residents can answer their main question without contacting the council. A pile of charts doesn't count.

**My recommendation:** Don't start building until day 4. If we build first with no definition of resident needs, we'll most likely ship the wrong charts on time. Spending three days on discovery is cheaper than rebuilding after launch.

## Sequence

| Days | Step | Output |
|---|---|---|
| 1 | Talk to the councillor: what prompted the request, which residents, and what they should be able to do afterwards | One-paragraph problem statement |
| 1–2 | Use evidence you already have: contact-centre call reasons, complaints, FOI themes, website search terms and analytics | The top 3 questions residents ask |
| 1–2 | Data inventory: what you hold, who owns it, how often it updates, and whether any of it is personal | Data sources you can publish |
| 2–3 | Quick resident research: 5–8 short phone or in-person conversations, including at least one person using assistive technology | Confirmed main task |
| 4 | **Scope decision**: one or two resident questions, matched to the data you hold | Ratified scope |
| 5–7 | Build the thinnest version (aggregate, public data only) | Working prototype |
| 7 | Test with 5 residents | Fixes list |
| 8–9 | Fixes, accessibility check, data accuracy check, content and comms sign-off | Release candidate |
| 10 | Release as a labelled beta with a feedback route | Live beta |

## Who benefits and how
- **Residents:** they can answer their main question themselves, without contacting the council. This is unconfirmed until day 3.
- **Councillor:** a visible, evidence-backed response to the problem behind the request.
- **Contact centre:** fewer calls about the status of things, if the guess about the cause is right.

## Acceptance criteria and how each is proven
1. At least 4 of the 5 test residents complete the main task unaided. *Proof: usability test notes, recorded by the service owner.*
2. WCAG 2.2 AA with no blocking issues. *Proof: automated checks plus a manual keyboard and screen-reader pass.*
3. Every figure shown reconciles to its source system on release day. *Proof: the data owner signs off.*
4. The page shows when the data was last updated, and how to give feedback.

## Out of scope for these two weeks
- Logins or personalised data. This avoids authentication work and a full data protection impact assessment, which won't fit in two weeks.
- Real-time feeds.
- More than one service area.
- Data that has to be newly collected.

## Questions only you can answer
1. **What is the two-week deadline for?** If it's a committee meeting or announcement, the honest deliverable may be a tested prototype plus findings rather than a live service. This changes days 8–10 more than anything else.
2. **Can we reach the councillor and 5–8 residents in week 1?** If not, criterion 1 has to drop to testing with council staff acting as residents, and the release should say so.
3. **Will the councillor accept the scope set by the day-4 evidence,** even if it differs from what they originally pictured?

Once you've answered these, I can firm up days 5–10 and write the plan to a file.
