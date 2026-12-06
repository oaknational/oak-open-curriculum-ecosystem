# Following Unexpected Connections: needs, journey, first story and how to judge success

## 0. What we actually know

Everything below is a **hypothesis**. Nobody has asked for this feature, and we have only a synthetic prototype demo, no participant research. The demo shows the feature can work. It does not show that people want it or benefit from it. So I've written the needs as falsifiable bets and designed the first story to test them cheaply.

## 1. Needs and value (hypotheses)

| Who | Hypothesised need | Value if true | Confidence |
|---|---|---|---|
| **Curious learner** | "When something sparks my interest, I want to follow it without losing where I started." | Learning that feels self-directed. Meaning comes from links the learner makes themselves. | Low: owner's intuition plus demo |
| **Learner** | "I want to stop without feeling I failed or left something broken." | Lower pressure. Interest can last beyond one session. | Low |
| **Learner** | "I want to know when a connection is the AI's suggestion and when it's established knowledge." | Trust. Avoids treating a plausible link as a fact. | Medium: a common concern with AI-generated content |
| **Owner / public mission** | Encourage curiosity and cross-domain thinking, not only task completion. | Sets the service apart and fits a public creative-learning remit. | Stated intent, not validated |
| **AI host partner** | Clear scope, safety boundaries and agreed data handling. | They can run it responsibly and know who is accountable for what. | Needs confirming with the partner |

**Riskiest assumption:** people value detours more than they find them distracting. Test this first.

## 2. Proposed journey

1. **Start.** The learner begins any creative-learning activity, such as a prompt, an object or a question.
2. **Notice.** At a natural pause, the AI host offers one optional connection, labelled as a suggestion: "This pattern also shows up in bird migration. Want to look?" The learner can ignore it with no penalty.
3. **Follow (or not).** If they follow it, a visible trail shows where they've been and gives a one-tap way back to where they started.
4. **Make something of it.** The learner is invited to say, sketch or note what the two things have in common. This turns the detour into their own thinking.
5. **Pause on purpose.** When they stop, the host offers to save the session as an **open question** in the learner's words, for example "Why do both of these use spirals?" It is not described as unfinished work.
6. **Return (optional).** Next time, the open question is there to pick up, ignore or discard. There are no streaks and no nagging.

Design rules:
- Offer at most one connection at a time.
- Ending a session is always a legitimate outcome.
- AI-suggested links are always labelled as such.
- Saving and returning depend on clear consent and on whatever data the partner is allowed to keep.

## 3. One small story

> **As a** learner partway through an activity,
> **I want to** save where I've ended up as an open question in my own words,
> **so that** I can stop without feeling I've failed, and pick it up later if I want to.

**Acceptance criteria**
- At any point, "Pause here" offers to save an open question. The host can draft one, but the learner can edit it or write their own.
- Saving is optional. Leaving without saving is not described as incomplete.
- The saved question shows the trail (start → connection → where they stopped).
- On return, the learner sees it with three equal choices: **Continue**, **Start fresh**, **Discard**.
- Nothing is stored without consent, and storage follows the data agreement with the partner. If storage isn't allowed, the learner can copy or export the question instead.
- No completion percentage, badge or reminder is attached to open questions.

Why this story first: it is small and doesn't depend on the connection engine being good. It also tests a core bet directly, that an open ending can feel valuable rather than like failure.

## 4. Judging success without a completion score

**Principle:** judge whether the session was worth having, not whether it finished. Different endings count as different successes.

| Session ending | What success looks like | Signals |
|---|---|---|
| Followed a connection and saved an open question | The question is specific and in the learner's words | Learner edited the drafted question; a reviewer rates its specificity on a light rubric |
| Ignored the connection and finished the original task | Choosing not to follow it is respected | Offers are declined without the learner abandoning the activity |
| Came back to an open question | Interest lasted | Picked up voluntarily, without a prompt (not just a count of returns) |
| Stopped early | Not counted as failure on its own | Look at exit self-report, not drop-off alone |

**Mostly qualitative, because there is no participant evidence yet:**
- An optional one-tap exit question: "Did you leave with something you're curious about?" (yes / a bit / no / skip).
- Short think-aloud sessions or diary studies with a small, varied group of real users, including people new to the subject and people using assistive technology.
- Reviewing saved questions (with consent) for signs of real thinking, such as "why", "what if" or links across subjects.

**Guardrails, things that should not rise:**
- Confusion or lost-place reports ("I didn't know how to get back").
- Learners treating AI-suggested links as fact. Check this in interviews.
- Compulsive use patterns. Rising time on the platform is not success by itself.
- Safety or appropriateness flags on generated connections, reviewed with the partner.

**Decision rule for the pilot:** continue if most participants describe the detours and open endings as valuable or neutral, the guardrails hold, and at least some people come back to a question on their own. Rethink if people mostly find the detours distracting or the open endings unsatisfying, however much the feature is used.

## 5. To settle with the partner

- Who is accountable for the content of generated connections, and what is the review or escalation path?
- What session data can be stored, for how long and where? This decides whether the "return" step is possible at all.
- What can the partner share for evaluation (aggregate signals or saved questions) and on what consent basis?
- If the public service could have younger users, what age-appropriate limits apply?

**Next step:** build the "save an open question" story as a lightweight prototype, test it with 5–8 real participants, and update these hypotheses before investing in the connection engine.
