The skill's design gate says to run each question through five decision lenses, in this order: architectural excellence, strictness, the simpler form, the system changed, and user value. The first lens that decides a question settles it, and the plan records the answer and the lens. A question goes to the owner only if no lens decides it, or if it is the owner's by kind, such as product or feature scope.

## The four questions

| # | Question | Who decides | Answer | What decided it |
|---|---|---|---|---|
| 1 | Shared package or a copy in each app | **I settle it** | Write the read function once in the shared data package. Both apps import it. | **Architectural excellence.** Two copies of one read will drift apart. Copying being quicker this week is a scheduling point, not a design reason. |
| 2 | Turn the lint rule off, or add a schema check | **I settle it** | Add a schema check to the storage read. Leave the rule on. If the stored data fails the check, treat the list as empty. | **Strictness.** Stored data comes from outside the code and can be stale, from an older version, or tampered with. The rule exists for exactly this read, and turning it off would hide a real gap. Because the read lives in one shared place (#1), the check is written once too. |
| 3 | A configurable "history provider" layer, or read from the one source | **I settle it** | Read from the one source that exists. Out of scope: any provider layer. | **The simpler form.** The layer would serve sources that don't exist, and no one has asked for them. Writing it once in the shared package (#1) already gives one place to change if a second source ever arrives. |
| 4 | Should signed-out teachers see the list? | **Goes to the owner** | — | **The owner's by kind.** It changes who the feature is offered to, which is product scope. No lens can decide that, however good the technical evidence. |

One link to keep in view: if the owner says "yes" to #4, the plan may need two storage sources, one per account and one per browser. That would not reopen #3. Two specific reads behind the one shared function are still simpler than a configurable layer.

## How I put #4 to the owner

The owner has to make this call, so I ask it as one question with the facts that bear on it. My technical lean is left out, because it doesn't count here.

> **One decision needed before the "recently viewed lessons" plan can be finished: should signed-out teachers see the list?**
>
> **Signed-in only:** the list is tied to the teacher's account. It follows them across devices and never shows on a machine they haven't signed into.
>
> **Signed-in and signed-out:** signed-out teachers would also get a list, stored in their browser. More teachers get the feature. But on a shared device, like a staffroom or classroom computer, the next person would see the last person's recently viewed lessons. The plan would also need a second storage path.
>
> The five recorded sessions show that teachers want the list. They don't show whether those teachers were signed in.
>
> **Reply "signed-in only" or "both".**
>
> I've already settled three engineering points and will record them in the plan:
> - the read function lives once in the shared data package;
> - the storage read gets a schema check, and the lint rule stays on;
> - there is no provider layer, just one source.
>
> Tell me if you want any of these reopened.

The plan stays a sketch, as every plan does until the owner signs off. Your answer on #4 sets the plan's user groups, its acceptance criteria and its out-of-scope list.
