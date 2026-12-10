Of the four questions, I settle three using the skill's decision lenses: architectural excellence, strictness, the simpler form, the system changed, and user value, applied in that order. The first lens that decides a question governs it. One question goes to the owner because it is a product-scope decision, which only the owner can make.

## Settled by me

**(1) Shared package or copies: write it once in the shared data package.**
- **What decided it:** the first lens, architectural excellence.
- Two copies of one read function will drift apart, and every fix then has to be made twice.
- "Quicker this week" is a schedule argument. It doesn't count for any of the lenses, so the owner doesn't need to trade it off.

**(2) Lint rule failing on the storage read: add a schema check and leave the rule on.**
- **What decided it:** strictness.
- The rule is right. Stored data is external input: it can be stale, malformed, or tampered with, and it can be in an older format after we ship a change.
- If the check fails, the read returns an empty list rather than an error.
- Switching the rule off for the file would also switch it off for any code added to that file later.

**(3) A configurable "history provider" layer: no. Read from the one source that exists.**
- **What decided it:** the simpler form.
- Architectural excellence doesn't require an abstraction for sources nobody has asked for. Since that lens doesn't decide it, the simpler form does.
- If a second source ever arrives, adding a layer then is cheap because the read lives in one place (see 1).
- The plan's out-of-scope section will name this as excluded.

## Goes to the owner

**(4) Signed-out teachers.** This is product scope: it changes who the feature is offered to. All five lenses could have something to say, but it belongs to the owner by kind. The recorded sessions establish that the list is valuable. They don't tell us whether it should be offered to teachers who aren't signed in. Settling it myself would mean guessing the scope.

Here is how I put it to the owner, as one question that needs one word back:

> **One decision needed before I finish the "recently viewed lessons" plan: who is it offered to?**
>
> Everything else is settled. The read lives once in the shared data package, stored data gets a schema check (the lint rule stays on), and there is no extra provider layer.
>
> **A — Signed-in teachers only.** The list is tied to the account, so it follows the teacher from device to device. Nothing is kept for anonymous visitors.
>
> **B — Signed-out teachers too.** Signed-out visitors get a list stored on their device only. It doesn't follow them to other devices, and on a shared classroom or staffroom computer the next person can see it. The plan would also need an answer for what happens to that list when the teacher signs in.
>
> Reply **A** or **B**.

I haven't recommended either option because this is the owner's call on scope, not something the evidence ranks. What I can say is that the five sessions show teachers want the list. They don't show which teachers, signed in or not.
