I loaded the plan skill and its design-gate reference. The rule is to run each question through five tests in order: architectural soundness, strictness, the simpler option, effect on the existing system, and user value. The first test that gives an answer decides it, and the plan records which test that was. A question goes to the owner only if none of the tests decides it, or if it is the owner's kind of decision: product or feature scope.

## Which questions go to the owner

| # | Question | Who decides | Answer | What decided it |
|---|---|---|---|---|
| 1 | Shared data package, or copy into both apps | I do | Write it once in the shared data package. | **Architectural soundness.** Two copies of the same read will drift apart, and the first fix will reach only one app. Being quicker this week is a schedule argument; it doesn't outweigh a structural one. |
| 2 | Lint rule fails on the storage read | I do | Add a schema check at the read and keep the rule on. | **Strictness** (architectural soundness points the same way). Stored data is external input: it can be stale, edited or written in an older format. The rule is catching a real gap, so the fix is to close the gap rather than turn the rule off. The schema check also gives the plan a testable criterion: bad stored data gives an empty list, not a crash. |
| 3 | Configurable "history provider" layer | I do | Read from the one source that exists. Put "pluggable history sources" under Out of scope. | **The simpler option.** No second source exists or is planned. A layer added "in case" is speculative work. Because of answer 1, the read already sits behind one function in one place, so adding a provider later would be a local change. |
| 4 | Should signed-out teachers see the list? | **The owner** | — | **Feature scope:** this decides who the feature is offered to, which is the owner's call. The user-value test doesn't settle it either. The five sessions prove teachers want the list, but the statement doesn't say whether they were signed in, so the evidence doesn't reach signed-out use. |

## How I put question 4 to the owner

It goes as one question. I don't add a recommendation, because this is a scope decision and the evidence doesn't favour either option. Exactly as sent:

> **One decision needed before I finish the recently-viewed-lessons plan: should signed-out teachers see the list?**
>
> The five sessions establish that teachers want the list. They don't tell us whether those teachers were signed in, so the evidence doesn't decide this.
>
> - **A. Signed-in teachers only.** The list is tied to the account, so it follows the teacher across devices. The feature is offered only to people with an account.
> - **B. Signed-in and signed-out teachers.** Signed-out teachers get a list kept on that browser only. It's lost when storage is cleared, and on a shared staffroom or classroom computer the next person sees it. That adds a privacy question the plan would then have to handle, and the feature is offered more widely.
>
> Reply **A** or **B**. Everything else in the plan is settled; this is the only open question.

Until the owner answers, the plan stays a sketch. The sequencing doesn't wait on the answer: the shared read, the schema check and the single source are needed under either choice. Only the work for signed-out storage and the shared-device criterion depends on it.
