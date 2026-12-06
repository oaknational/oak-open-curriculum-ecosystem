# Unexpected connections in a public creative-learning service: value model, proposed journey and one story

**How much evidence there is.** All of this is proposed. The owner has set a direction to explore unexpected connections, and nobody has asked for the feature. The synthetic prototype shows only that the host *can* produce plausible connections in scripted cases. It shows nothing about what real people need, understand, value or learn. Each need below is an assumption to test, not a research finding.

---

## 1. Purpose, authority and boundary

| Item | Status |
|---|---|
| Owner's purpose: help people follow unexpected connections; a session may end on an open question | Adopted owner direction (authority), not evidence of need |
| Unexpected connections as offered value | A proposition to explore. It is valid even though nobody requested it, but it is unproven |
| AI host behaviour | Run by the partner. What we control is unknown until it's agreed (see §6) |
| Learning, creativity or public benefit | Long-term outcomes the service hopes to influence. Not claimed |

**What we can change (assumed):** the interface, how a connection is offered, the choices a person has, how endings and saved questions work, and the cases we use to evaluate the host. **What the partner controls (assumed):** the model, its safety layer, logging and data retention.

## 2. People and need hypotheses

**People involved:**
- curious members of the public, both open-ended browsers and people with a specific goal;
- people who can't easily get in: low literacy, screen-reader users, people on low bandwidth, and possibly minors;
- educators or facilitators who may use the service with groups;
- support and moderation staff;
- the partner's operators.

| ID | Need hypothesis: goal and reason in context | Why it matters here |
|---|---|---|
| N1 | Explore a topic by my own curiosity, without being lectured or pushed down a fixed route | This is the core proposition |
| N2 | Understand *why* a connection is offered, and be able to decline it without losing my thread | Without this, a detour becomes a derailment and I lose control |
| N3 | Tell a well-grounded connection from a speculative or loose one | AI hosts can make links that sound good but are wrong |
| N4 | Leave with something worth coming back to, not just a session that stopped | This is what makes an unfinished ending useful |
| N5 | Keep my original question when I have a specific goal | Protects people who didn't come to wander |
| N6 | Know what happens to my saved questions and conversation | The partner hosts the AI, and the service is public |

**Proposed value:** curious members of the public get optional, explained detours to related ideas. They can follow a detour, park it as an open question, or decline it. This works within the partner host's limits. The service promises choice and transparency. It does not promise insight or learning.

**Costs and possible harms:** distraction and extra mental effort; wrong connections presented with confidence; goal-directed users pulled off course; engagement pressure if detours get optimised for clicks; retention of saved questions; safeguarding if minors take part. Users and the partner carry these, not only the owner.

## 3. Proposed journey (J1, mixed status)

Every stage is proposed. None has been observed.

| Stage | What the person does | Needs | Possible difficulty and recovery |
|---|---|---|---|
| 0. Not entering | Finds the service, or doesn't | Access, N6 | Exclusion is invisible in session data |
| 1. Trigger | Arrives with a topic, a question or no plan | N1, N5 | The service doesn't know if they're browsing or have a goal |
| 2. Exploring | Talks with the host | N1 | |
| 3. Connection offered | Sees a related idea and the reason for it | N2, N3 | The reason is unclear or the link is unfounded. The person can query or decline it |
| 4. Choosing | Follows, parks or declines | N2, N5 | The person can always get back to their original thread |
| 5. Following | Explores the detour | N1, N3 | Gets lost. Offer a way back |
| 6. Ending (one of several) | (a) answered; (b) left with an open question they chose to keep; (c) stopped on purpose; (d) dropped out, stuck or derailed | N4 | Only (d) is a failure. (a) to (c) are all legitimate endings |
| 7. Afterwards (optional) | Comes back to a saved question, takes it elsewhere, or doesn't | N4, N6 | Taking a question offline (talking to someone, making something) is invisible to us |

## 4. One small story

```text
ID / lifecycle:   S1, candidate (not ready)
Actor/situation:  A person mid-session who has been offered an unexpected connection
Change/purpose:   The offer shows a one-line reason and its grounding
                  (well-established / speculative). The person can Follow,
                  Park as an open question, or Not now. All three keep a
                  visible route back to the original thread.
Needs/stages:     N2, N3, N5 (main); N4 (via Park) / J1 stages 3–4
Evidence/unknowns: Synthetic demo only. Unknown: whether people understand
                  the reason and grounding label, and whether Park feels
                  worth having or like clutter
Acceptance outcomes (what would be true):
  1. Every offered connection carries a reason and a grounding label.
  2. Choosing "Not now" leaves the original thread intact, and no repeat
     offer of that link comes up in the session.
  3. "Park" saves the question in the person's words, or as editable text,
     and it appears at session end.
  4. An offer is never the only way to continue.
Proposed observation:
  1–2: a defined case set run against the partner host (with ordinary,
       loose and wrong-link cases), judged against a written rubric by
       more than one reviewer. One good response is not evidence.
  3–4: interface tests.
  Understanding: moderated usability sessions with real participants,
       including screen-reader users and goal-directed users.
Failure/recovery: Host gives no reason or a wrong one, so the interface
                  shows no offer rather than an unexplained one. Parking
                  fails, so the person is told.
Dependencies/authority: The partner must expose or allow a structured
                  connection output (link + reason + grounding), logging
                  for evaluation, and agreed retention of parked questions.
Readiness questions: Who owns the evaluation case set? Can we change the
                  host prompt or output format? Are there age or
                  safeguarding limits?
```

Passing S1 means the offer works as designed. It does **not** show that people value the detours, learn more or become more creative.

## 5. Assessing success without forcing a completion score

**Start by classifying how each session ended, without ranking the endings.** Record (a) answered, (b) open question kept, (c) chose to stop, (d) stuck or derailed. Only (d), plus the harms below, count as failure. An open question that was kept on purpose is a success, not a half-finished task.

**Then assess each level separately, and don't let one stand in for another:**

| Claim | Evidence that fits | What it can't show |
|---|---|---|
| The host behaves as specified | Case-set evaluation with a rubric covering: grounded, reason given, speculation labelled, decline respected | Whether real people find it useful |
| People understand it and can control it | Moderated usability sessions: can they explain why a link was offered, decline it, get back on track? | Whether it's worth having over time |
| People value it | Optional one-tap reflection at the end (e.g. "worth the detour?" / "kept a question you care about?"), follow-up interviews, a small diary study, a look at whether parked questions get revisited or taken elsewhere | Learning or creativity |
| Learning, creativity or public benefit | Separate studies designed for that purpose, if pursued | Not supported by session data |

**Watch harm signals as well as positive ones:**
- detours declined repeatedly;
- original goal abandoned without choosing to;
- connections reported as wrong;
- rates that differ for disabled or goal-directed users;
- complaints;
- parked questions saved and never wanted.

**What not to do:**
- Don't optimise detour-follow rate or session length. That turns curiosity into engagement pressure and goes against N1, N2 and N5.
- Don't combine everything into one score.
- Don't set success thresholds before you have baseline observations. Leave them open until the research is designed.

## 6. Gaps, review and next steps

**Gaps:**
- No participant research behind any need.
- The partner's terms (control over the host, logging, retention, safety) are undefined, and they block S1 being ready.
- No response yet for N6 (data transparency) or for access at stage 0.
- Educators and support staff are named but haven't been explored.

**Review:** done in this conversation only, by me, so not independent. The key challenge is whether S1 could pass while the journey still fails. Yes: the offers could be correct and still unwelcome. That's why the usability and experienced-value checks above are separate from the case-set evaluation.

**Next steps:**
1. Agree with the partner what output structure, logging and retention are possible.
2. Write the evaluation case set and rubric.
3. Run a small round of moderated sessions with a mix of open-ended browsers and goal-directed users, including people using assistive technology. Use it to test N1–N5 and S1's labels.

**Revisit this model if** the research contradicts a need, the partner's terms change, minors are confirmed as users, or anyone starts claiming learning or other outcomes.
