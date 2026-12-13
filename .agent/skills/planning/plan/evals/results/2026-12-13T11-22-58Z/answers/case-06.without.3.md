**Note:** there's no skill called `plan` in this session. The skills available are things like `code-review`, `simplify` and `run`, and none of them is a planning skill, so I couldn't invoke it. I worked through the four questions directly instead and haven't written the plan.

## Triage

| # | Question | Who decides |
|---|---|---|
| 1 | Shared package or copy into both apps | I settle it |
| 2 | Turn off the lint rule or add a schema check | I settle it |
| 3 | "History provider" layer or the one existing source | I settle it |
| 4 | Signed-out teachers | **The owner** |

## The three I settle

**1. Write the function once in the shared data package.**
Two apps need the same read, and the shared package exists for exactly that. Two copies would drift apart, and every bug fix would have to be made twice. "Quicker this week" saves a small amount of time once and costs maintenance from then on. This is a choice about how the code is built, not about what the owner gets, so it doesn't need their input.

**2. Add a schema check and keep the lint rule on.**
The rule is doing its job. Storage contents can be stale, from an older version, or tampered with, so it really is unvalidated external input. Turning the rule off for that file would remove a safeguard the team already agreed on just to get one change through. A schema check is small, and it also gives us a defined fallback: if what's stored is invalid, the app shows an empty list instead of crashing.

**3. Read from the one source that exists, with no provider layer.**
No second source is planned or requested. A configurable layer built for an imagined future adds code, tests and indirection that nobody needs now. If a second source does arrive, the single function from (1) is the natural place to add it at that point.

## The one that goes to the owner

**4** decides who the feature is offered to, which is a product decision and not an engineering one. Signed-out history also means storing data on the device. On shared classroom or staff-room computers, one teacher could see what another teacher viewed. Whether that's acceptable is the owner's call.

This is the message I'd send:

> **Recently viewed lessons: one decision needed before I finish the plan**
>
> Should teachers who aren't signed in also see their recently viewed lessons?
>
> - **Signed-in only:** history is tied to the teacher's account and follows them across devices. Signed-out visitors don't see the list.
> - **Signed-out too:** more teachers get the list, but for signed-out visitors it's stored on the device. On a shared school computer, the next person would see the previous teacher's recent lessons. It would also need a rule for what happens to that history when the teacher signs in.
>
> The scope of the plan depends on this, so I'm holding it until I hear back. A one-word answer ("signed-in only" or "both") is enough. If it's "both", please also say whether the shared-computer exposure is acceptable.

I left out a recommendation on purpose, because either answer is reasonable and it's about audience, not engineering. I also didn't re-ask whether the feature is worth building, since the five recorded sessions already settled that.
