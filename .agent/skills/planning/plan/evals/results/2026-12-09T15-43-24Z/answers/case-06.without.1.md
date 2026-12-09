There's no skill called `plan` available in this session; the closest skills are `code-review`, `simplify` and `run`. So I worked from the brief directly. I haven't written the plan.

## Which questions go to the owner

| # | Question | Who decides |
|---|---|---|
| 1 | Shared package or copy into both apps | I settle it |
| 2 | Lint rule failure on the storage read | I settle it |
| 3 | History-provider layer | I settle it |
| 4 | Signed-out teachers | **Owner** |

### 1. Write it once in the shared data package
**What decided it:** Two apps need this function now, so it already has two users. Copying it saves a little time this week, but then two copies have to be kept in sync from the first day. Where code lives is an engineering choice, and the owner can't see a difference in what teachers get. I'll still mention the cost in the plan: a small amount of extra effort to set it up in the shared package.

### 2. Add a schema check and leave the lint rule on
**What decided it:** The rule exists to catch exactly this kind of read. Stored data can be stale from an older version, malformed, or edited by hand. Switching the rule off for the file would also leave every later change to that file unchecked. The schema check is small. If stored data fails it, the list starts empty, which is safe because it's only a convenience list.

### 3. No provider layer; read from the one source that exists
**What decided it:** There's one source and no other source is planned. A configurable layer would be built for a guess, and it makes the code harder to read and test today. If a second source arrives, adding the layer then won't cost more than building it now.

### 4. Goes to the owner
**Why it isn't mine:** It changes who the feature is for, and the five sessions that settled the value may not answer it. It also raises a question I shouldn't decide alone: signed-out use often means a shared computer in a school, where one teacher's history would be visible to the next person.

## What I send the owner

> **One decision needed for "recently viewed lessons": should signed-out teachers see the list?**
>
> - **Signed-in only:** The list belongs to the teacher's account and follows them across devices. Signed-out visitors don't see it.
> - **Signed-out too:** The list is kept on the device. On shared school computers, the next person to use that computer would see what was viewed before.
>
> Do the five recorded sessions show whether those teachers were signed in? That's the evidence I'd go on. Unless you choose otherwise, I'll plan for signed-in only, because it's the smaller change and can be extended later.
>
> For your information, three things I've settled, which you can overrule: the function will live once in the shared data package, stored data gets a schema check instead of a lint exemption, and there's no extra layer for future data sources.
