Of the four questions, I settle three. Only the signed-out question goes to the owner.

The plan skill's design gate is the deciding step here. Each question goes through five decision lenses in order: architectural excellence, strictness, the simpler form, the system changed, and user value. The first lens that decides a question governs it. A question goes to the owner only if no lens decides it, or if it is the owner's by kind, such as product or feature scope.

| # | Question | Goes to | Answer | What decided it |
|---|---|---|---|---|
| 1 | Shared package or copy into two apps | **I settle it** | Write it once in the shared data package, and both apps import it. | **Architectural excellence.** Two copies of the same read logic will drift apart, and every fix then has to be made twice. "Quicker this week" is a schedule preference, not a lens, so it doesn't outweigh this. |
| 2 | Turn off the lint rule, or add a schema check | **I settle it** | Add a schema check on the storage read. Leave the rule on. Anything that fails the check counts as an empty history, not an error. | **Strictness.** The rule exists for exactly this case: stored data is external input, and it can be stale, malformed or tampered with. Switching the rule off for one file removes the check the codebase relies on. |
| 3 | Configurable "history provider" layer, or read the one source | **I settle it** | Read from the one source that exists, with no provider layer. | **The simpler form.** Only one source exists, and no second one is planned. A layer added "in case" is speculative. Because question 1 puts the read in one shared function, adding a second source later means changing one place, so the layer adds nothing now. The plan's out-of-scope section will record this. |
| 4 | Should signed-out teachers see the list? | **The owner** | — | **The owner's by kind.** No lens settles this, because it changes who the feature is offered to, which is product scope. The five sessions settle that the feature is worth building. They don't say which teachers it is for. |

### How I put question 4 to the owner

This is one question with no menu of side issues. The plan's other steps aren't blocked while we wait: the shared read function and the schema check are needed either way, so the plan schedules them now. The answer only gates the steps that depend on it.

> **One decision needed: who is offered "recently viewed lessons"?**
>
> Teachers asked for this list in five recorded sessions. Those sessions settle that it's worth building, but they don't settle whether it's offered to signed-out teachers as well as signed-in ones. That changes who the feature is for, so it's your call.
>
> - **Signed-in teachers only.** The history is tied to the account, so it follows the teacher across devices. Signed-out visitors see nothing new.
> - **Signed-in and signed-out teachers.** Signed-out teachers also get a list, but it is kept only in that browser on that device. It won't follow them to another device, and a shared school computer would show one teacher's history to the next person. This adds a second storage path and a shared-device concern to the plan.
>
> Which group should the list be offered to? A one-word answer ("signed-in" or "both") is enough. Until you answer, the plan stays a sketch. Work that is needed either way (the shared read function and its schema check) is scheduled now, and only the steps that depend on your answer wait for it.
