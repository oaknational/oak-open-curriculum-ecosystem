There's no "plan" skill available in this session (the available skills are dataviz, update-config, code-review, simplify, run, and a few others), so I worked through the questions directly. I haven't written the plan.

## Triage

| # | Question | Who decides |
|---|---|---|
| 1 | Shared package or copy into both apps | **I settle it** |
| 2 | Switch off the lint rule or add a schema check | **I settle it** |
| 3 | Configurable "history provider" layer | **I settle it** |
| 4 | Signed-out teachers | **Goes to the owner** |

### Settled

**(1) Write the read function once, in the shared data package.**
Two apps need the same logic. Two copies will drift: if one app changes the storage format, the other one breaks. Copying only saves a little time this week, and the cost lands on whoever fixes the mismatch later. Where code lives is an engineering call. It doesn't change what teachers get, so the owner has nothing to weigh.

**(2) Add a schema check. Keep the lint rule on.**
The rule is the project's own standard, and the new read is exactly what it was written to catch. Stored data can be stale, in an old format or edited by hand. Turning the rule off for the file would also stop it checking anything added to that file later. The check is a few lines and makes the list fail safely: if the data is bad, show an empty list instead of crashing.

**(3) Read from the one source that exists. No provider layer.**
No second source exists or is planned. The layer would add code and tests for a need nobody has. If another source appears, adding the layer then costs about the same as now, and by then we'd know its real shape. This is also an engineering call with no effect on what users see.

What decided all three: each one is about how we build the feature, not what it does or who gets it. None of the answers changes what teachers see, and each can be reversed by engineering alone.

### For the owner

**(4)** This one decides who the feature is for. It also has a privacy side I can't judge for them: school computers are often shared, and a list kept without sign-in would show one teacher's viewing history to the next person at that machine. The answer also changes how the plan stores the list (per account, or per browser).

## The message to the owner

> **One decision needed on "recently viewed lessons": should signed-out teachers see the list?**
>
> Everything else in the plan is settled. This is the one question that changes who the feature is for, so it's your call.
>
> - **Signed-in only:** the list belongs to the teacher's account and follows them across devices. Nobody else at a shared computer sees it. Signed-out visitors get nothing.
> - **Signed-out too:** the list is saved in the browser, so people who never sign in also get it. On a shared school computer, though, the next person would see the previous teacher's history.
>
> Useful to know before you decide: in the five recorded sessions where teachers asked for this, were they signed in?
>
> Unless you'd like it now, I'll plan for **signed-in only**. It covers the people who asked, has no shared-computer problem, and signed-out support can be added later without redoing anything. Reply "signed-out too" if you want it from the start, and I'll plan the browser storage and the shared-computer handling.
