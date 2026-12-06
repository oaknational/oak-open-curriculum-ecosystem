# "Unexpected connections": needs, journey, story and how to measure it

## 1. Starting point

- **Evidence level.** All we have is a synthetic prototype demo, so everything below is a **hypothesis**. The demo shows the idea can work. It doesn't show that anyone wants it.
- **Owner-driven feature.** Nobody has asked for this, so it's the owner's bet. That's fine, but it should be stated openly and tested, not presented as if users had requested it.
- **Partner-operated AI host.** The partner's model produces the connections, so quality, safety and data handling depend partly on their controls. Their role needs to be in the design and the agreement from day one.

## 2. Needs and value (hypotheses to test)

| Who | Possible need | Value if true | What would disprove it |
|---|---|---|---|
| Curious learner | "I want to come across ideas I wouldn't have searched for." | More ideas, more creative confidence, broader interests | People mostly ignore or dismiss the suggested connections |
| Learner with a goal | "I want detours without losing my place." | Exploring feels safe, not like a distraction | People report feeling sidetracked or frustrated |
| Learner who stops partway | "Stopping with an open question shouldn't feel like failing." | Return visits driven by curiosity, not guilt | Open questions are never revisited and feel like loose ends |
| Owner / public mission | Encourage exploration as a civic and creative skill, not only finishing tasks | A service that stands apart and fits its public purpose | No difference from a standard guided path |
| Partner (AI host) | Clear limits on scope, safety and data | A sustainable, accountable partnership | Unclear responsibility for harmful or wrong connections |

**Main assumption to test first:** a connection the learner didn't expect is perceived as *interesting*, not *random or irrelevant*.

## 3. Proposed journey

1. **Arrive.** The learner starts from their own interest or a prompt, e.g. "patterns in music."
2. **Explore.** Normal guided activity.
3. **Offer a connection.** The host suggests one unexpected link, e.g. "Bird migration routes use a similar repeating structure." It shows **why** it thinks the link holds and **where the idea comes from**, and labels it as speculative where it is.
4. **Learner chooses.** Options are *Follow*, *Save for later*, *Not for me* or *Not quite right*. Declining has no penalty.
5. **Follow (optional).** A short detour, with a clear way back to where they were.
6. **Close.** The session can end in one of several valid ways (see §5). One of them is **"an open question"**: the learner writes down, or picks, a question they want to keep thinking about.
7. **Return (optional).** Next time, saved questions appear as possible starting points, framed as an invitation, not a reminder of unfinished work.

Design guardrails:
- Only one connection offer at a time, so it doesn't feel like clickbait.
- The learner can turn the feature off.
- No streaks, and no pressure from unanswered questions.
- Connections are labelled as AI-generated.
- There's an easy way to report a connection that's wrong or inappropriate. Those reports go to the partner under an agreed process.

## 4. One small story

> **As a** learner exploring a topic,
> **I want to** end my session by keeping an open question I find interesting,
> **so that** I can stop without feeling I failed and pick it up later if I choose.

**Acceptance criteria**
- At the end of a session, "Keep an open question" is offered alongside "Finished," "Made something" and "Just stopping." No option is presented as the default "right" one.
- The learner can write their own question or edit a suggested one. A suggestion is never saved without the learner confirming it.
- Saved questions appear on the next visit as optional starting points. They can be dismissed, and there are no counts, badges or overdue markers.
- The learner can view and delete their saved questions. What's stored, and whether the partner receives it, is stated in plain language.
- If the learner skips the close step, nothing is recorded as "incomplete."

I chose this story on purpose. It's small, it tests the "unfinished question is a valid ending" idea directly, and it doesn't depend on how good the AI's connections are.

## 5. Measuring success without a completion score

**Use several kinds of outcome, not one score.** Record how each session ended as a category, with all categories treated as valid:
- Finished a goal
- Made or shared something
- Kept an open question
- Followed a connection
- Just stopped

Report how these are distributed and how the mix changes over time. Don't combine them into a single percentage.

**Signals that suggest value (look at them together, not one by one):**
- **Connection uptake mix:** the shares of *Follow*, *Save*, *Not for me* and *Not quite right*. A healthy mix probably includes plenty of declines. That isn't failure; it means the learner is in control.
- **Open-question return rate:** the share of saved questions that are later reopened, by choice. Even a low rate can be fine. Look at whether those return visits look like curiosity.
- **Quality of open questions:** a small sample reviewed qualitatively. Are they specific and generative, or vague?
- **Self-report,** optional and one tap at close, e.g. "Did anything surprise you?" or "Do you feel like you want to come back to this?"
- **Detour recovery:** after following a detour, do learners get back to their original thread when they want to?

**Guardrail metrics (failure signals):**
- "Not quite right" or report rate on connections, broken down by topic. This is the main quality and safety check on the partner's model.
- Signs of being pulled in compulsively: very long chains of detours, late-night spikes.
- Learners turning the feature off, plus their reasons.
- Gaps between groups. Does the feature work worse for some ages, languages or accessibility needs?

**Qualitative work, which is essential because we have no participant research yet:**
- Run small diary or interview studies with real participants before scaling, including people unlike the prototype's assumed user.
- Ask learners to tell the story of a connection they followed. Value shows up in those stories more than in click counts.

**What to avoid:**
- Ranking or rewarding sessions by completion.
- Optimising for time on site.
- Treating an open question as a "drop-off" in funnel analytics.

## 6. Open items and next steps

1. **Agree with the partner** on:
   - Content standards for connections
   - How reports are handled
   - Whether saved questions are stored or used for training
   - Where the data is held
   - Rules for young or vulnerable users, since this is a public service
2. **Test the main assumption** with 8–12 real participants, using the prototype plus the small story above.
3. **Set evidence thresholds in advance:** what result would make the owner change course or drop the feature?
4. **Record the owner's bet and its review date** so it isn't later mistaken for validated demand.
