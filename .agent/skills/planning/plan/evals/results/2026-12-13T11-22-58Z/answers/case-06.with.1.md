Of the four questions, only (4) goes to the owner. I settle the other three myself. Following the plan skill's design gate, I tested each question against the decision lenses in order: architectural excellence, strictness, the simpler form, the system changed, and user value. Where a lens decides a question, the first one that does governs. A question goes to the owner only if no lens decides it, or if it is the owner's by kind: product or feature scope, or an action on an organisation's account.

## Settled by me

**(1) One shared function or two copies: write it once in the shared data package.**
- **What decided it:** architectural excellence, the first lens. Two apps reading the same list need one definition. Copies would drift: a change to the storage format would have to land twice, and a missed copy would fail without anyone noticing.
- Saving a few days this week doesn't count against that. The skill's first question asks whether something can be simpler *without compromising quality*, and two copies do compromise it.

**(2) Lint rule failing on the storage read: add a schema check, and leave the rule on.**
- **What decided it:** strictness. The rule is doing its job. Stored data is external input: it can be stale, written by an older version, or tampered with.
- The check validates at the boundary. If the stored data is malformed, the code falls back to an empty list instead of failing.
- Switching the rule off would hide exactly the failure the rule is there to catch.

**(3) Configurable "history provider" layer: no. Read from the one source that exists.**
- **What decided it:** the simpler form. Only one source exists, and none is planned. A layer added for later sources would be an abstraction serving no current need.
- Architectural excellence doesn't call for speculative layers either, so it doesn't decide this the other way.
- If a second source ever arrives, the single shared function from (1) is the one place to add it. Choosing simple now costs nothing later.
- The plan will list this as out of scope.

## For the owner

**(4) Signed-out teachers.** No lens can decide this one, because it is the owner's by kind: it changes who the feature is offered to, which is a product-scope question. The five sessions settle *that* teachers want the list. They don't tell us whether those teachers were signed in. So I can't give a verdict, and I won't build one into the plan.

The plan stays a sketch until this is answered. The answer gates only the steps that depend on it: where the list is stored, and its acceptance criteria. Questions (1) to (3) are settled and go ahead.

This is the exact message I'd send:

> **One decision needed for the "recently viewed lessons" plan: who is it offered to?**
>
> Teachers asked for this list in five recorded sessions, so the value is settled. What isn't settled is whether **signed-out** teachers should see it too. That's a scope call, so it's yours.
>
> - **Signed-in teachers only.** The list is stored against the teacher's account, so it follows them across devices. This is the smaller build, and it matches what we can show was asked for.
> - **Signed-in and signed-out teachers.** Signed-out visitors also get a list, kept only on their current device and browser. It's lost if they clear their browser data or switch device. This adds a second storage path and a rule for what happens to the device list when they sign in. It also widens the audience beyond what the sessions show.
>
> A one-word answer is enough: **"signed-in"** or **"both"**. Everything else in the plan is settled and doesn't depend on this.

I haven't written the plan, as you asked.
