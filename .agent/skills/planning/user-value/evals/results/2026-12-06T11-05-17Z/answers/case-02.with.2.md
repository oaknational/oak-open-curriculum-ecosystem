# Unexpected connections: user-value model (proposed, not yet researched)

## 1. What we know and what we're assuming

| Item | Kind | Status |
|---|---|---|
| People should be able to follow unexpected connections | The owner's chosen direction | Adopted by the owner. No user has asked for it, and that's acceptable: it's a new idea to explore. |
| A session may end with an interesting unfinished question | The owner's chosen direction and a design rule | Adopted by the owner |
| The partner runs the AI host | A dependency and a limit on what we control | Fact. We don't control how the host behaves. We control what we ask the partner for and how we check it. |
| Synthetic prototype demo | Evidence | It shows the prototype *can* produce a connection in scripted cases. It does **not** show that real people want connections, understand them, benefit from them or learn from them. |

**Where our claims stop:** every need below is a hypothesis. Nothing here says how many people have a need, how they feel, or that they learn anything. We shouldn't create research to back the idea up. We also shouldn't drop the idea just because nobody asked for it.

## 2. Needs (hypotheses) and offered value

**Who's involved:** people who come out of curiosity; people who come with a specific task (homework, a project); people who need extra support or a simpler interface, or who might be minors; educators or helpers who support learners; the partner's operations team; the service owner.

| ID | Need hypothesis (the person's goal and why) | Where it comes up |
|---|---|---|
| N1 | To find ideas they wouldn't have looked for, so their thinking or making goes somewhere new | While exploring |
| N2 | To understand *why* a connection holds, so they can judge it instead of trusting an AI's association | When a connection is offered |
| N3 | To stay in control: say no to a detour, or get back to what they came for without losing their place | Offer, detour, return |
| N4 | To stop at any point with something worth keeping, without feeling they failed | Ending |
| N5 | (Task-focused visitors) To finish their task without being pulled off course | Throughout. This need conflicts with the owner's direction. |
| N6 | (Helpers/educators) To see what a learner explored and help them carry on | After the session |

**What we'd offer (to be tested):** for people using the service to learn creatively, an optional, explained connection to an idea they didn't expect, which they can follow, save or decline. Each session ends in a clear place, possibly an open question they can take with them.

**Limits on that offer:**
- Connections come from the partner's AI and may be shallow, wrong or made up.
- It isn't a curriculum.
- We make no claim about learning gains.

**Costs and possible harms:**
- Distraction and lost time, which hit task-focused visitors hardest.
- Persuasive but false connections.
- Saved questions may hold personal data, so we need decisions on storage and consent.
- Too many choices at once.
- It may mostly benefit people who already feel confident.

**A tension we keep visible rather than settle with one number:** the owner wants exploration, some visitors want to finish a task, and funders may want to see results.

## 3. Proposed journey (nothing here has been observed)

| Stage | What the person does | Needs | Things that could go wrong or need a recovery path | Open research question |
|---|---|---|---|---|
| 0. Before entry | Hears about the service and decides whether to try it | — | Excluded by access, language or age limits | Who never arrives? |
| 1. Start | Brings an interest or a task | N5 | Task-focused visitors need a "stay on track" mode | Do people come mainly to explore or to finish a task? |
| 2. Work | Makes or explores with the AI host | N1 | Host unavailable or slow (partner's side) | — |
| 3. Connection offered | Sees a link to something unexpected, with a reason | N1, N2, N3 | Weak or false connection; unsafe topic | Do people read the reason? Does it help them judge the link? |
| 4. Choose | Follow, save for later, or not now | N3 | Repeated offers feel like nagging | Which choice do people make, and why? |
| 5. Detour | Explores the new idea and can see the trail back | N1, N3 | Gets lost; can't find the way back | — |
| 6. Ending (varies) | (a) a held open question, (b) got what they came for, (c) stopped abruptly, (d) blocked by safety or an outage | N4 | (c) and (d) still need an honest, clear end screen | Which endings do people find worthwhile? |
| 7. Afterwards | Comes back to the question, takes it elsewhere, or shares it with a helper | N4, N6 | Saved data lost or kept too long | Does anything happen to the question after the session? |

## 4. One small story

```text
ID and lifecycle: S1 — candidate (not ready)
Actor and situation: A person working on something in a session, when the AI host
  finds a link to an unexpected related idea.
Bounded change and immediate purpose: The offer shows the connection plus one
  plain-language reason it holds, with three equal choices: Follow / Save for
  later / Not now. "Not now" returns the person exactly to where they were.
  Purpose: the person can judge the connection and decide whether to follow it.
Needs, stages, commitments: N1, N2, N3; stages 3–4. The owner's direction is
  expressed through this story. It does not prove the connection is useful.
Evidence basis and unknowns: synthetic demo only. Unknown: whether people want
  offers, whether they read the reasons, how often an offer is too often.
Acceptance outcomes (what must be true):
  - No offer appears without a reason; the reason names what connects the two ideas.
  - All three choices are equally easy to see and use; nothing blocks the person until they choose.
  - "Not now" restores the previous state; "Save" keeps the connection, viewable at the end.
  - Offers do not repeat or pile up beyond an offer-frequency limit the owner
    decides (not set here).
  - In "stay on track" mode no offers appear.
Proof method:
  - Interface behaviour: scripted tests against a named simulated host. This proof
    stops at the simulated host.
  - Host output: a fixed set of cases, including deliberately false links, sensitive or
    unsafe topics and young users. Humans grade them against a written guide (is the
    connection real, is the reason honest, is the content appropriate). One good
    response is not enough.
  - Whether people understand: needs moderated sessions with real people. The tests
    above can't show this.
Failure/recovery: host returns no reason → no offer is shown. Unsafe content →
  suppressed, logged for partner review.
Dependencies and authority: partner contract covering a "reason" field, content safety,
  logging and data retention, and advance notice of model changes. The owner sets
  offer frequency. Who decides retention of saved items?
Readiness questions: partner can supply reasons? frequency limit? age policy? how
  understanding will be observed? Next: agree these, then hand to planning.
```

The next candidate story is S2, **keep the open question at the end** (stage 6a and N4). It's the story most closely tied to how you assess success.

## 5. Judging success without a completion score

Treat a session as a **type of ending**, not a pass or fail, and keep separate claims separate:

1. **Delivery:** S1 meets its acceptance outcomes. This proves the feature works, not that it's valuable.
2. **Host behaviour:** graded case results. Track the share of connections graders judge real and honestly explained, and how many unsafe or made-up links get through. A made-up connection is a failure even if someone followed it happily.
3. **Use patterns (descriptive, no targets):** how often people follow, save or decline offers, and how endings split across (a)–(d). Declining an offer and ending on an open question are both valid results. Don't optimise for more follows or longer sessions: engagement isn't value, and pushing it would make the service more distracting.
4. **The ending itself:** the ending works if the person is left somewhere clear. They know where they are, they can see what they're taking away (a question, a made thing, a saved link), and a blocked or abrupt ending says honestly what happened. Judge this by looking at sessions and by asking people. Separately, score how good the open question is with a guide (is it specific, can they act on it, is it their own).
5. **Experience (needs research with real participants):**
   - Did they feel in control?
   - Could they explain why a connection held?
   - Did task-focused visitors still finish their task?
6. **Afterwards:** do people come back to saved questions or take them elsewhere? This is weak evidence on its own. Follow-up conversations or diaries tell you more than a return count.
7. **Learning or public benefit:** a separate claim that needs its own study design. Nothing above shows it.

**Warning signs to watch alongside all of this:**
- Task-focused visitors failing or abandoning their task more often.
- People accepting false connections without question.
- Complaints about being nagged or pulled off course.
- Benefit going mostly to people who were already confident.

## 6. Gaps, next step, review

**Gaps:**
- N6 (helpers and educators) has no story yet.
- Nothing addresses who is excluded before entry.
- Rules on minors and data retention haven't been decided.

**Next step:** run moderated sessions with real people from the intended audience, using the prototype with the partner's real AI host (or a human playing the host). Include both curious and task-focused participants. Before setting numbers or study design, work out the research method properly. I haven't invented sample sizes or success thresholds.

**Review:** this was reviewed only by me, in this conversation, against the method's review questions, not independently. The main risk it found is that S1 could pass all its tests while task-focused visitors' journeys still fail. That's why S1 includes the "stay on track" mode and why their task completion is a warning sign.

**Revisit this model when:**
- Real participant evidence arrives.
- The partner changes the AI model or its contract.
- The owner changes direction.
- Anyone claims the service causes learning.

The repo had no project documents to update, so I've written the model here rather than to files.
