# Value model for following unexpected connections

## 1. Who decided this and what we know

| Item | Status |
|---|---|
| "People should be able to follow unexpected connections" | **Owner direction.** This is a decision the owner has made. No user research shows that people need it. |
| "A session may end with an interesting unfinished question" | **Owner direction.** It is a design choice that people have not asked for. |
| The AI host | **Run by the partner.** We can specify how it should behave and test that, but we don't control the model, its updates or its data handling. |
| Synthetic prototype demo | **Proves only that the flow can be shown.** It tells us nothing about real learners: whether they understand it, value it, learn from it, or how many would want it. |

Nobody has asked for this feature. That makes it **a proposition to explore**, not a gap in the evidence. We shouldn't invent a need to justify it, and we shouldn't drop it because no one asked.

## 2. Assumed needs and what we offer

Every item below is an **assumption**. None comes from participant research.

| ID | Person and context | Assumed need (goal and reason) | Would be revised if |
|---|---|---|---|
| N1 | A curious learner exploring a topic | Notice a link they wouldn't have found alone, so their interest can widen or deepen | Learners find the links trivial or irrelevant |
| N2 | The same learner | Choose whether to follow a link, save it or ignore it, so the session stays theirs | Learners feel steered or distracted |
| N3 | A learner whose time runs out | Leave with something worth coming back to, without feeling they failed | Open endings read as "unfinished" in a bad sense |
| N4 | Any learner | Tell whether a connection is well established or speculative, so they don't learn something false | Hard to label reliably, or the labels are ignored |
| N5 | A focused learner, or someone for whom detours are costly (attention, disability, a deadline) | Get a direct path with no detours | Comes from inclusion research rather than assumption |
| N6 | Educators and facilitators who use the public service | Understand and steer what the host proposes to the people they support | We learn whether facilitators actually use it this way |
| N7 | The partner who operates the host | A clear behaviour specification and test cases, so they can meet it | Partner capacity or contract terms change |

**What we offer, with limits.** For curious learners in an open-ended session, the service *may* surface connections that the learner can choose to follow or save. It may close the session with an honest, specific open question that the learner owns. We commit to:
- clear choice
- signalling uncertainty
- an ending that respects the learner

We do **not** promise better learning, more creativity or long-term engagement.

**Costs and risks that must stay visible:**
- distraction and extra mental load
- confident but false connections from the host
- pressure to keep going, if open questions are designed like cliffhangers
- storing a learner's open questions with the partner (privacy, and minors if the public includes them)
- extra work for facilitators

## 3. Proposed journey (J1, all stages proposed)

| Stage | What happens | Needs | Failures and recovery |
|---|---|---|---|
| 0. Before entry | Learner finds the service | N5 | Exclusion: cannot access it, or doesn't want detours. A focused mode should be available. |
| 1. Start | Learner states a topic or interest | N2 | Host misreads the intent. Learner rephrases. |
| 2. Explore | Learner and host explore the topic | N1 | — |
| 3. Connection offered | Host suggests a link, with a label for how well established it is and why | N1, N4 | Link is irrelevant or false. Learner can flag it, and the host corrects or withdraws it. |
| 4. Choice | Learner follows, saves for later, or declines | N2 | Declining must cost nothing and must not trigger repeated nudges. |
| 5. Follow | Learner explores the new thread and can always return to the original topic | N1, N2 | Learner gets lost. A visible way back to the original topic. |
| 6. Ending | One of several valid endings (see §5) | N3 | Host fails mid-session (partner outage). Progress is kept and the learner gets an honest message. |
| 7. After | Learner may return to a saved question, or never return | N3 | No return is a neutral outcome. Saved questions can be deleted. |

People outside the map: facilitators (N6) at stages 1, 3 and 7, and the partner's operations team at stage 6 failures.

## 4. One small story

```text
ID / lifecycle: S1 — candidate (not ready)
Actor and situation: A learner ending an open-ended session, whether by choice or because time ran out.
Bounded change and purpose: The host offers one open question drawn from the session. The learner can keep it, edit it or decline it. The learner leaves with a starting point they own and nothing pushes them to continue.
Needs / stages / commitments: Addresses N3, N2 and N4 (expression). Changes J1 stage 6 (realisation).
Evidence basis and unknowns: Synthetic demo only. Unknown whether learners value it, understand it, or feel it as pressure.
Acceptance outcomes:
  A1 The question relates to something actually discussed, and the host can say what.
  A2 The question is open, not a quiz item, and not a cliffhanger built to make people come back.
  A3 Declining takes one action and creates no follow-up prompt.
  A4 Any factual premise in the question carries the same uncertainty label used in stage 3.
  A5 A saved question can be seen and deleted by the learner.
Observation methods: A1–A4 are checked against a defined set of synthetic and adversarial cases, judged with a written rubric by more than one reviewer, and rerun after partner model changes. One good output proves nothing. Whether learners understand and value it needs moderated sessions with real learners. A5 is a functional test.
Failure / recovery: If the host can't produce a grounded question, the session ends normally with no question. That is not counted as a failure for the learner.
Dependencies / authority: Partner commitment on host behaviour and retention of saved questions. Data protection review if minors may use the service.
Readiness questions: Who owns the rubric? Where are saved questions stored, and for how long? Who is the target public?
Next action: Draft the case set and rubric, and agree the behaviour specification with the partner.
```

## 5. Assessing success without a completion score

**Classify endings; don't score them.** Record which kind of ending each session had. Judge each kind by its own standard, and don't roll them up into one percentage.

| Ending | What good looks like |
|---|---|
| Answered: learner got what they came for | The answer is accurate and the learner says it was enough |
| Saved an open question | The question is grounded, specific and owned by the learner (they kept or edited it) |
| Chose to stop | Stopping was easy and they weren't nagged |
| Blocked (host failure, or nothing useful to offer) | An honest message, and their work was kept |
| Gave up frustrated | Always a learning signal, never "neutral" |

**Keep different claims separate. Each needs its own evidence:**
1. **Host behaviour matches the specification.** Evidence: case set plus rubric, run by us and the partner.
2. **Usable.** Evidence: moderated sessions. Can people find, understand and decline connections?
3. **Experienced value.** Evidence: interviews, or a light check-back a while later: "Did you think about that question again?" Optional, and treated as a weak signal.
4. **Learning or creative benefit.** Evidence: a separately designed study, routed to experiment design. We make no claim here yet.
5. **Public impact.** Not claimed.

**Counter-signals to watch:**
- detours the learner flagged as unwanted
- learners leaving soon after a detour
- connections flagged as false
- declines followed by repeated nudges
- use of the focused mode, read as a demand signal, not a failure

**Avoid:**
- treating time on site, depth of detours or return rate as value. Optimising for them would reward cliffhangers.
- setting targets before research exists.

**Next research that would change the design.** A small set of qualitative sessions with real learners, plus facilitators. Questions:
- Do people want to be offered connections at all?
- Does an open ending feel like a gift or like failing?
- Can they tell established links from speculative ones?

## 6. Review and limits

I reviewed this myself, in the same conversation, using the skill's review questions. It has not had an independent challenge.

Known gaps:
- the intended public (age, setting) is undefined
- the partner contract is unknown
- N5 and N6 rest on assumption alone

Reopen this model if:
- research contradicts N1–N3
- the partner changes model or data terms
- the audience turns out to include minors

I've given this to you here and haven't written any files. Tell me where the project keeps its service documents and I'll save it there.
