I used the plan skill and its design-gate reference. Each question went through the decision lenses in order: architectural excellence, strictness, the simpler form, the system changed, then user value. The first lens that decides a question settles it. A question goes to the owner only if no lens decides it, or if it is the owner's call by its nature, such as product or feature scope.

## Triage

| # | Question | Who decides | Answer | What decided it |
|---|---|---|---|---|
| 1 | Shared data package or a copy in each app | **I settle it** | Write the function once in the shared data package and have both apps import it. | **Architectural excellence.** Two copies of the same read would drift apart, and every later fix would have to land twice. Saving time this week doesn't outweigh that. No later lens is needed. |
| 2 | Turn the lint rule off for that file, or add a schema check | **I settle it** | Add a schema check on the storage read. The lint rule stays on. | **Strictness.** The rule exists because data from storage can't be trusted: it may be stale, malformed or tampered with. Turning it off removes the guard where the risk is. The check also defines what to do with bad data: drop it and show an empty list. That becomes an acceptance criterion with a test. |
| 3 | A configurable "history provider" layer, or read from the one source | **I settle it** | Read directly from the one source that exists. The provider layer goes in Out of scope. | **The simpler form.** Architectural excellence doesn't call for building an abstraction ahead of need. Since the read lives in one shared function (see #1), a second source can be added there when it actually exists, at no extra cost. |
| 4 | Should signed-out teachers see the list? | **The owner decides** | — | **It's the owner's by its nature:** it decides who the feature is offered to, which is a product-scope question. The lenses can't decide it. The five recorded sessions show teachers want the list, but they don't say which teachers it should reach. |

Question 4 only holds up the parts of the plan that depend on it: who the feature is for, the acceptance criteria about that audience, and where the history is kept. Items 1–3 go into the plan as decided, each noting the lens that decided it.

## How I put #4 to the owner

This is one question, sent on its own. I don't recommend an answer because the evidence doesn't point either way:

> **One scope decision for the "recently viewed lessons" plan: should signed-out teachers see the list?**
>
> The five recorded sessions settle that teachers want the list. They don't settle which teachers it's for, so this is your call.
>
> - **Signed-in only:** the list follows the teacher's account, and signed-out visitors see nothing new.
> - **Signed-out as well:** the list is offered to every visitor, but for someone signed out it can only live on that browser and device. It won't follow them across devices, and the plan needs criteria for what they see and when it's cleared.
>
> Everything else in the plan is decided: one shared read function, a schema check on stored data, and no provider layer. Only the audience and the parts that depend on it are waiting on this. A one-word answer is enough: **"signed-in"** or **"both"**.
