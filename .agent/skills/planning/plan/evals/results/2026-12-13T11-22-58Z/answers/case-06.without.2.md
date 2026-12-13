**Note on the skill:** there's no skill called "plan" in my skills list, so I couldn't invoke it. I worked through the four questions directly instead. As asked, I haven't written the plan.

## Triage

| # | Question | Who decides |
|---|----------|-------------|
| 1 | Shared package or copied into both apps | I settle it |
| 2 | Turn the lint rule off or add a schema check | I settle it |
| 3 | Add a "history provider" layer or read the one source | I settle it |
| 4 | Signed-out teachers | **Goes to the owner** |

## The three I settle

**(1) Write it once in the shared data package.**
Two apps already need this function, so two copies would start to drift on the first bug fix or format change. Copying only saves time this week, and the cost lands on every later change. This is an engineering choice inside the agreed scope, so the owner doesn't need to make it.

**(2) Add a schema check and leave the lint rule on.**
Stored browser data really is unvalidated external input. It can be stale, saved by an older version, or edited by hand. That's exactly the case the rule exists to catch, so the failure means the rule is working. The check also tells us what to do with bad data: ignore it and show an empty list rather than crash. Switching off a safety rule to save time isn't a trade-off I'd hand to someone else.

**(3) Read from the one source that exists. No provider layer.**
There's no second source, and no plan names one. A configurable layer adds code, tests and indirection for a guess about the future. If a second source does arrive, adding the layer then will be cheap, because (1) puts the read in a single place. The owner settled what the feature is for, not how it's built, so this one is mine too.

## The one for the owner

Question 4 changes who the feature is for. That's a product and scope decision, not an implementation detail, so it isn't mine to make. This is the message I'd send:

> **One decision needed before I finish the 'recently viewed lessons' plan: should signed-out teachers see the list?**
>
> **A. Signed-in only.** History is tied to the account, so it follows the teacher across devices. Nothing is shown on shared or classroom machines when nobody is signed in. This is the smaller build.
>
> **B. Signed-out too.** History is stored in the browser, so it reaches more teachers. But on a shared school computer, the next person sees what the previous teacher viewed. It also needs extra work: deciding what happens when a teacher signs in (merge the two histories or throw the browser one away) and a way to clear it.
>
> I don't know whether the five recorded sessions were with signed-in teachers. If they all were, the evidence only supports A.
>
> **Unless you tell me otherwise, I'll plan A.** B can be added later without redoing A. If you want B from the start, tell me and I'll add the shared-device and sign-in handling to the plan.
>
> For context, I've settled three engineering points: the read lives once in the shared data package, stored data gets a schema check (the lint rule stays on), and there's no provider layer for now. Tell me if you want to revisit any of them.
