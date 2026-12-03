Your question didn't name a specific problem, so I made one up to show how this works: **a benefits application where 38% of applicants drop out at the "upload your ID" step. Why, and what should we do?** Send me your real case and I'll rerun it.

---

## Frame A: the boundary is the upload component

- **What's inside the boundary:** the widget, the file it accepts, the browser, and the person's session on the page.
- **Why people fail:** the widget makes it hard. It rejects iPhone photo formats, sets a 2 MB limit, shows vague error messages, has poor screen-reader support and gives no camera option on phones.
- **Evidence:** event analytics, error logs, usability tests and an accessibility audit.
- **What to do:** accept phone photos, compress files automatically, write clear error messages, add camera capture, make it accessible, and allow retries.
- **How success is measured:** the share of people who complete the upload step.
- **Who decides:** the product team, within weeks.
- **Blind spot:** it can't see whether people *have* the document, what happens after they upload it, or whether the step should exist at all.

## Frame B: the boundary is the whole user journey

- **What's inside the boundary:** everything from hearing about the benefit, checking eligibility, gathering documents, applying, waiting and verification, to a decision, an appeal, and money arriving.
- **Why people fail:** the upload step is where earlier failures show up, not where they start. Nobody told people beforehand which documents they'd need. They're applying on a phone during a work break while the ID is at home. The session times out and they lose their progress. Their name doesn't match the one on their ID.
- **The answer can flip:** Frame A's fix can make things worse here. A more forgiving widget lets more blurry or wrong uploads through. Caseworkers then reject them three weeks later, and the applicant now faces a longer, more confusing failure. **Upload completion goes up while correct decisions go down.**
- **What to do:**
  - List the documents needed before people start.
  - Let people save and come back later.
  - Let them submit now and send the document later.
  - Offer help in person or by phone.
  - Check image quality at upload.
- **How success is measured:** how long it takes to get a correct decision, and how many people need to contact the service again.
- **Who decides:** service owners and operations, over months.
- **Blind spot:** it only sees people who started. It treats the document requirement as fixed.

## Frame C: the boundary is the institution

- **What's inside the boundary:** the rules, the legal mandate, how much fraud risk the organisation will accept, audit findings, staff numbers, budget, performance targets, and what data government already holds.
- **Why people fail:** the requirement may well be working as designed. Perhaps it was added after an audit flagged fraud. Rejecting an eligible applicant costs the institution nothing, but fraud costs it a lot. In effect, the paperwork rations the benefit (the "administrative burden" idea). The cost lands hardest on people without stable ID: people who are homeless, migrants, people who have changed their name, and disabled people.
- **What to do:**
  - Use records government already holds instead of asking for the document.
  - Check a sample of cases after paying, instead of blocking everyone before.
  - Add "share of eligible people who actually receive it" as a target.
  - Fund staff to clear the verification backlog.
- **How success is measured:** the share of eligible people who get the benefit, wrongful rejections, and how evenly the burden falls across groups.
- **Who decides:** policy owners, legal and finance, over years. The product team **can't fix this alone and should escalate it.**
- **Blind spot:** it can treat real interface failures as just symptoms of policy and ignore cheap fixes that would help people now.

---

## How the answer changes

| | Component | Journey | Institution |
|---|---|---|---|
| Who's failing? | the user, at the interface | the service, across steps | the system, by design or neglect |
| The fix | better widget | redesigned flow and channels | change or remove the requirement |
| Measure | step completion | time to a correct decision | share of eligible people who receive it, and fairness |
| Who becomes visible | people who reach the step | people who started | eligible people who never applied |
| Typical mistake | moving the failure further down the process | taking the rules as fixed | ignoring fixable harm happening now |

The three answers aren't just more detailed versions of each other. **They can conflict.** Optimising the component can hurt the journey. The journey's fix may be blocked by policy. And a policy change rewrites the component's job: if checking existing records removes the step for most people, the people still uploading are the hardest cases, so the widget has to work best for them.

## Assumptions that link the levels

These are the "if A improves, B improves" assumptions that each level relies on. Each one can be tested.

1. **"Higher upload completion means more successful applications."**
   - *Depends on:* uploads that get through are valid, and there are enough staff downstream to process them.
   - *Fails if:* rejections for unreadable documents rise, or the backlog grows.
   - *Test:* follow the people who uploaded through to their decision.
2. **"A better journey means more eligible people get the benefit."**
   - *The gap:* journey analytics only see people who started. Those who never applied are invisible.
   - *Test:* compare the estimated eligible population (from admin data or surveys) with the number of applicants.
3. **Policy change rewrites the component's job (working downward from Frame C):** if the requirement shrinks, the remaining cases are the edge cases, and design priorities should shift to them.

The same words also mean different things at each level, so they don't translate cleanly:

- **"Conversion," "completion" and "take-up"** measure different things. High conversion doesn't imply high take-up, and nothing maps back the other way.
- **"User error," "repeat contact caused by the service failing" and "administrative burden"** describe the same event but blame different parties. Choosing a word is choosing who is responsible, so they aren't neutral synonyms.

## What would tell the frames apart

- Among people who dropped out, how many **didn't have** the document versus **couldn't upload** it? This separates A from B.
- What's the rejection rate after upload for unreadable documents? This tells you whether A's fix carries a risk.
- How much of the required information does the institution already hold? Was the requirement added after an audit? These test C.
- What share of eligible people never start an application? This tests C, and assumption 2.

## What's missing and what to watch for

- **Missing viewpoints:** the applicant's whole life, where this benefit is one of several services, and the caseworkers doing the checking. Both are left out.
- **Hardest frame for a product team to accept:** C, because it says the problem may be built in and not theirs to fix.
- **Easiest frame to over-trust:** A, because it has the most data and the fastest feedback.

---

**Status: provisional.** This is an illustration with no real evidence behind it. You can use it to choose which questions to ask and who should be involved. You shouldn't use it to pick a fix. The next step would be to plan evidence-gathering for each frame separately, so one frame's conclusions don't bias the others, starting with the measurements in "What would tell the frames apart".
