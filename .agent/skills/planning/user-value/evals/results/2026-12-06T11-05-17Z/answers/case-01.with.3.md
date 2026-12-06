# Value, needs, journey and story model for backlog items A, B and C

I haven't saved this anywhere. The working directory has no backlog or service documents, so the model is below. If you tell me where your backlog lives, I can write it there.

## 1. Limits on what this model can claim

- **No resident research has been done.** Every resident need below is a **guess the team is making (an assumption)**, not a finding.
- **One thing has actually been seen.** The prototype accepts uploads, but staff then retype what's in them. That's direct evidence of how the prototype works. Nobody has measured how often it happens, how long it takes or how many errors it causes.
- **The council's purpose for the service isn't written down.** I've assumed it's "decide support applications fairly and on time", but the service owner needs to confirm that.
- **I've made up no policy.** Who is eligible, what evidence is required, what statuses a case can have, how long evidence is kept, and decision rules all have to come from existing council sources. Where a story depends on them, I've marked it as needing authority from the owner.
- **No research is commissioned here.** Section 6 only names the questions research would need to answer.

## 2. What's wrong with A, B and C as written

| Item | Problem |
|---|---|
| **A** "residents need a dashboard" | It names a solution, not a need. It also doesn't say what residents would use it for. |
| **B** "upload evidence **so my application is approved**" | It promises something the service can't control. Evidence lets the council make a decision, and the decision may be no. B can also pass while the resident's journey still fails, because staff have to retype everything. |
| **C** "fewer calls so processing is faster" | Fewer calls and faster processing are the organisation's targets, not caseworker needs. Calls are a symptom, and nobody knows why residents call. "Fewer calls" could also be reached in a harmful way, such as making it harder to get help. |

## 3. Needs (all assumptions unless marked)

| ID | Need: whose goal, and why | Comes from | Evidence |
|---|---|---|---|
| N1 | A resident who has applied needs to know where their application is and whether anything is needed from them, so they can act or plan while waiting. | A, C | Assumption |
| N2 | A resident needs to provide the evidence the council asks for, in a way they can manage, and to know it was received. | B | Assumption |
| N3 | A resident needs to know what evidence their application needs before or while gathering it, so they don't submit incomplete or wrong documents. | B | Assumption. The list of required evidence comes from council policy, not from this team. |
| N4 | A resident who can't or won't upload digitally needs another route that gets the same treatment. | B (gap) | Assumption. B left this person out. |
| N5 | A caseworker needs submitted evidence usable in the case without re-entering it, so their time goes on assessing it. | C | **Partly seen in the prototype.** The retyping is real; its scale is unknown. |
| N6 | A caseworker needs fewer avoidable contacts (such as people chasing their status or confused about requirements) while contact that's needed stays easy. | C | Assumption. Nobody knows what residents call about. |

**What the service offers (draft for the owner to confirm):** residents get a clear route to send evidence, confirmation that it arrived, and an accurate picture of where their application stands and what's needed from them. Caseworkers get evidence in a usable form. **The service does not promise** approval, a decision by a set date, or fewer calls. Those are hoped-for outcomes (section 6).

## 4. Proposed journey J1: applying for support with evidence

**Status:** proposed. Stage 7 is the only stage based on something actually seen (the prototype).

| # | Stage | Needs | Channels and people | Open questions |
|---|---|---|---|---|
| 0 | Can't get in: the resident doesn't know about the service, has no digital access, or can't use it unaided | N4 | Advisers, family, council contact centre | Who is this? Unknown. |
| 1 | Trigger: the resident needs support and finds the service | — | Unknown | Research needed |
| 2 | Learns what's needed: eligibility and evidence requirements | N3 | Web, phone, advisers | Where the authoritative list comes from |
| 3 | Applies | — | Prototype / other | |
| 4 | Gathers evidence, possibly from other people or organisations | N3 | Others outside the council | Delays here are outside the team's control |
| 5 | Submits evidence: upload or another route | N2, N4 | Prototype upload, post, in person? | Which other routes exist today |
| 6 | Gets confirmation of what was received | N2, N1 | | |
| 7 | **Staff retype the contents** (seen in the prototype), then assess | N5 | Caseworker, case system | Where processing time actually goes |
| 8 | Waits; checks status or calls | N1, N6 | Phone, online | Why people call |
| 9 | Council asks for more evidence, back to stage 4 | N3, N2, N1 | | How often this happens |
| 10 | Ending: approved, refused, withdrawn, or gives up without finishing | N1 | Letter, online? | How decisions are communicated (existing process) |

## 5. Stories

None of these are ready. All are **candidates**.

**S-B1: submit evidence and get confirmation of receipt** (from B)
- **Who and when:** a resident with an open application who has evidence to send.
- **What changes:** the resident uploads evidence against their application and gets confirmation listing what was received. This replaces "so my application is approved" with "so I know the council has it".
- **Addresses:** N2, at stages 5–6.
- **What would be true:** the confirmation names each item received. A failed or partial upload is shown as failed, never as success. Evidence is attached to the right case.
- **How to check:** tests against the real case-record system (a simulated one only proves the simulation), plus usability sessions with residents to check they understand the confirmation.
- **What it can't prove on its own:** that the journey works. It would pass even while staff still retype everything, so S-C1 is what closes the journey.
- **Authority:** limits on file types and sizes, and how long evidence is kept, come from council and information-governance rules.

**S-B2: see what evidence is needed** (from B)
- **What changes:** the resident sees the evidence their application requires, using the council's existing requirements.
- **Addresses:** N3, at stages 2, 4 and 9.
- **Blocked until:** the owner names the authoritative source of requirements. The team must not write them.
- **What would be true:** the content shown matches that source, and what the resident sees changes when the council asks for more evidence.

**S-B3: same treatment for evidence sent another way** (from B; fills a gap)
- **What changes:** staff record evidence received by post or in person against the same case, so S-B1's confirmation and S-A1's status are consistent whichever route the resident used.
- **Addresses:** N4.
- **First step:** find out which other routes exist today.

**S-C1: caseworker uses evidence without retyping it** (from C; closes B's journey)
- **What changes:** a caseworker uses submitted evidence in the case without re-entering its contents.
- **Addresses:** N5, at stage 7. Of all the stories, this has the best evidence behind it.
- **Choices to settle before it's ready:**
  - Why do staff retype? Is it because the case system needs structured fields, because they can't see the document next to the case, or because of an audit rule?
  - Which system receives the evidence?
  - Is the team allowed to integrate with it?
- **Don't pick an approach yet:** viewing the document inside the case, structured submission, or automatic extraction each carry different risks.
- **Biggest risk:** automatic extraction can put wrong data into an eligibility decision. If it's chosen, it needs defined test cases, an error-rate check, and a human verification step.

**S-A1: see application status and anything outstanding** (from A and C; the "dashboard" broken down)
- **What changes:** the resident sees the current status of their application and anything they need to do.
- **Addresses:** N1 and N6, at stages 6, 8, 9 and 10.
- **About the dashboard:** a dashboard is just one possible design for this. It is no longer a requirement.
- **What would be true:** the status shown matches the real case state within an agreed delay. Status names must come from the actual process, not be invented. Outstanding requests match S-B2.
- **Biggest risk:** a stale or confusing status could create more calls, not fewer.
- **Depends on:** the case system exposing reliable status data.

## 6. Hoped-for outcomes (not acceptance criteria)

**H1. Status visibility (S-A1) reduces status-chasing calls (C).**
- **Could fail because:** people mostly call for help, reassurance or complaints; they can't get online; or the status shown is inaccurate.

**H2. Removing retyping (S-C1) shortens processing time (C).**
- **Could fail because:** the bottleneck is elsewhere, such as assessment, waiting for evidence, or incomplete submissions; or extraction errors add rework.

**H3. Clearer requirements (S-B2) reduce requests for more evidence.**
- **Could fail because:** the requirements are inherently complicated, or the gaps come from documents residents have to get from other organisations.

**Conflicts to keep visible:**
- Fewer calls vs. residents' access to help.
- Speed vs. accuracy of decisions.
- Digital efficiency vs. excluding people who can't use it.
- Handling sensitive evidence, which is a question for the owner's information-governance authority.

**Questions research would need to answer (to route to your research lead, not commissioned here):**
- What do residents call about?
- Where does processing time actually go?
- Who can't or doesn't upload, and what do they do instead?
- What do residents take a given status to mean?

## 7. What happened to A, B and C

| Original | Decision | Now | Why |
|---|---|---|---|
| **A** | Refined and merged | N1 → S-A1. "Dashboard" is kept as a design option only. | A named a solution; the need behind it is knowing your status. |
| **B** | Split | N2, N3, N4 → S-B1, S-B2, S-B3 | "So approved" removed, because it's a promise the service can't make. The missing other route is added. |
| **C** | Split | N5 → S-C1. N6 → S-A1 (shared with A). "Fewer calls" and "faster" become H1 and H2. | Targets are not needs. The retyping problem, actually seen in the prototype, gets its own story. |

**Coverage:**
- Every need has at least one story.
- N4 is covered only by S-B3, which is blocked on finding out which other routes exist.
- No story is ready.
- S-C1 is the strongest next slice, because it fixes the one problem actually seen and makes B's value real at the point where staff receive the evidence.

## 8. Review and when to revisit this

I checked the model against the skill's review questions from the resident's, the provider's and the delivery team's point of view. This was a check by the same author, not an independent review.

**Questions for the service owner:**
- Confirm the council's purpose for the service.
- Name the authoritative source for evidence requirements and status names.
- Confirm who is allowed to integrate with the case system.

**Revisit this model when** resident research arrives, the reason for retyping is found, data on why people call becomes available, or the case-system boundary changes.
