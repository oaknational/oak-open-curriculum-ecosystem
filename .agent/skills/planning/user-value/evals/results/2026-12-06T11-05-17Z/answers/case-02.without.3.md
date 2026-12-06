# Following Unexpected Connections: Needs, Journey, Story and How to Measure It

## 1. What we actually know

| Evidence | Status |
|---|---|
| Owner wants people to follow unexpected connections | **Stated intent.** This comes from the owner. No user has asked for it. |
| Users want this | **Unknown.** We have no participant research. |
| The synthetic prototype demo | **Shows the idea can be built.** It doesn't show that anyone wants it. AI-generated "users" will happily follow tangents, so they mostly confirm what we already think. |
| A partner runs the AI host | **Fixed constraint.** It affects data, safety, tone, availability and who is accountable. |

Everything below is a hypothesis to test. Treat it as a starting point, not a requirements document.

## 2. Needs and value (hypotheses)

**Learners (members of the public, possibly including young people)**
- **N1: Permission to wander.** Some people want to explore without a set task and without being judged on whether they "finished". *Wrong if:* people mostly arrive with a specific goal and find detours irritating.
- **N2: Connections that make sense to them.** A surprising link is only useful if the person can see why it exists. Random jumps feel like noise. *Wrong if:* people often can't explain a connection in their own words.
- **N3: Control.** People need to be able to turn down a tangent, go back, or stay on their own thread without feeling steered.
- **N4: Something to take away when they stop.** An unfinished question is a good ending only if they can keep it, share it or return to it. Otherwise it is just an interruption.
- **N5: Trust.** People need to know what the AI is, that it is run by a partner, what happens to their data, and that the AI might be wrong.

**Owner / service**
- Show the service's purpose (curiosity and creative learning) without turning it into a quiz platform.
- Learn whether "unexpected connections" is a real need or just the owner's preference.

**Partner (AI host)**
- Clear content and safety boundaries, an agreed data-handling arrangement, and a defined way to escalate incidents. These are dependencies we must agree with the partner. They are not features we can build ourselves.

**Value claim to test:** *For people who come to explore, an optional, explained tangent leads more often to an idea they care about and would return to, without making the experience worse for people who came for something specific.*

## 3. Proposed journey

1. **Arrive.** The person starts with their own topic or chooses from a small set of open prompts. An honest notice says an AI hosted by [partner] is involved, what is stored, and that it can be wrong.
2. **Explore.** A normal back-and-forth on their topic. Nothing unexpected is pushed yet.
3. **Offer a connection.** Occasionally the host suggests one link, e.g. "This connects to X because Y. Want to look?" The person can take it, skip it, or say "not now". The service never jumps to a tangent without asking.
4. **Follow or stay.** If they follow it, a visible trail shows where they came from and lets them go back with one tap.
5. **End in their own way.** Possible endings:
   - *Resolved:* they found what they wanted.
   - *Open question:* "Here is the question you were circling. Keep it?"
   - *Made something:* a note, sketch or idea.
   - *Just stopped:* this is a valid ending with no guilt prompt.
6. **Keep the open question (optional).** Save it in their own words, possibly with the trail. No account is needed for a minimal version, e.g. it can be copied out or emailed to themselves.
7. **Return (optional).** Later they can pick up a saved question. There are no streaks and no nagging.

**Guardrails at every step:** age-appropriate content limits agreed with the partner, a clear way to report bad output, and no tangents into sensitive areas such as health, self-harm or politics unless the person started there.

## 4. One small story

> **As** someone exploring a topic with no fixed goal,
> **I want** to keep the unfinished question I ended up with, in my own words,
> **so that** stopping feels like leaving a bookmark, not like failing.

**Acceptance criteria**
- When a session ends, the person is offered "Keep a question?" They can decline in one action and are never asked again in that session.
- The host suggests a draft question based on the conversation. The person can edit or replace it before keeping it.
- The kept question shows the trail of connections that led to it (topic → link → link).
- Without an account, the person can copy or download it. Nothing is stored server-side unless they choose to.
- The question and trail are not shared with the partner beyond what the agreed data terms allow. This must be confirmed with the partner before release.
- Declining is not recorded as a failure, and there is no "incomplete" badge.

This story is deliberately small. It tests N4 directly and touches N3 and N5. It doesn't need the connection-offering logic to be finished.

## 5. Measuring success without a completion score

**Principle:** don't reduce sessions to one "completed: yes/no" number. Record *how* each session ended and judge success differently for each kind of ending.

**a) Label the ending, don't score it.**

| Ending | Signs it went well |
|---|---|
| Resolved | Person confirms they got what they came for |
| Open question | Question was kept, edited into their own words, or returned to later |
| Made something | Artefact saved or exported |
| Just stopped | No signal of frustration (no repeated rejections or reports just before leaving) |

What matters is how these endings are spread across sessions and how that spread changes over time. No single ending is the "correct" one.

**b) Signals specific to connections**
- **Uptake rate:** how often offered connections are accepted. If it is very low, the links are unwanted. If it is very high, the person may simply be going along with the AI.
- **Return-to-origin rate:** how often people go back after a tangent. A healthy service keeps this possible and easy. A rate near zero may mean people are getting lost.
- **Can they explain the link?** In research sessions, ask: "In your own words, why did those connect?" This is the best test of N2.

**c) Signals that build up over time (weeks, not sessions)**
- How many saved questions are reopened.
- Whether people come back on their own, without being prompted.
- How many saved questions are edited before saving. Editing suggests people are taking ownership rather than accepting the AI's wording.

**d) Qualitative evidence (needed because we have no research yet)**
- 6–10 moderated sessions with real people who match the audience, including people who arrive with a specific goal.
- A short diary follow-up a week later: "Did you think about your question again?"
- Feedback like "this interrupted me" counts as real evidence against the feature.

**e) Counter-metrics (signs of harm)**
- Connections rejected several times in a row.
- Reports of irrelevant, wrong or inappropriate tangents (track per partner model version).
- People with a specific goal taking longer to get there than without the feature.
- Users who think they were steered rather than invited.

**What not to optimise:** session length, number of tangents per session, or how many questions get saved. Each of these is easy to push up in ways that make the experience worse.

## 6. Open risks and next steps
1. **Check the need is real first.** Run a small study with real participants before investing beyond the story above. The synthetic demo should only be used to prepare questions for that study.
2. **Agree terms with the partner:** data retention, which model versions are used, content limits, incident response, and whether the service can log the session events needed for the measures in section 5.
3. **Public service obligations:** accessibility, an appropriate approach to minors, and plain-language disclosure of the AI and the partner.
4. **Decision point:** if the research shows people don't value tangents, keep the "keep a question" story (it is useful on its own) and make connection offers opt-in, or remove them.
