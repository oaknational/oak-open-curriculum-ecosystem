There's no skill called "plan" in my available skills, so I couldn't invoke it. I didn't want to guess at another skill, so I worked through this directly. As you asked, the plan itself isn't written.

## Who decides

| # | Question | Decided by | Answer |
|---|---|---|---|
| 1 | Shared package or copy into both apps | Me | Shared package |
| 2 | Disable the lint rule or add a schema check | Me | Schema check |
| 3 | Configurable "history provider" layer | Me | No layer; read from the one source |
| 4 | Signed-out teachers | **Owner** | — |

## The three I settle

**(1) Write it once in the shared data package.** Two apps need it today, so it's already shared code. If we copy it, the two versions will drift the first time the storage format or ordering changes, and that's a bug we'd find later in one app only. Copying saves very little this week, and the extra cost is a cost of building it, not something the owner needs to weigh in on.

**(2) Add a schema check.** The lint rule is an existing team standard. Turning it off for one file would quietly overrule that standard. The check also does real work here: stored history can be stale, from an older format, or corrupted. With the check in place, bad entries are dropped and the list still renders. Without it, the list could crash.

**(3) Read from the one existing source, with no provider layer.** Nobody has named a second source, so the layer would be built for a need that doesn't exist. Since (1) puts the read in one function in one place, adding a second source later just means changing that function. Skipping the layer now doesn't block anything later.

**What decided these:** each is a question of how we build it, and none changes what teachers get or who gets it. The value is settled, and none of these choices touch it.

## The one for the owner

(4) is a scope decision. It changes who the feature is offered to, and on shared school computers it also raises a privacy question. That makes it the owner's call, not an engineering one. Here's exactly what I'd send:

> **One decision needed before I finish the recently-viewed-lessons plan**
>
> Should teachers who aren't signed in also see the list?
>
> - **Signed-in only:** History is tied to the teacher's account, follows them across devices, and is never shown to anyone else. This is the smaller build.
> - **Also signed-out:** History is kept per browser. On a shared classroom or staffroom computer, the next person to use it would see the previous teacher's recent lessons. It also needs extra work: storing history per device and deciding whether to merge it into the account when the teacher signs in.
>
> I'm not sure whether the five teachers who asked for this were signed in when they did. If you know, that probably answers it.
>
> If I don't hear back by [date], I'll plan for **signed-in only**. That's the smaller and safer choice, and signed-out support can be added later without redoing anything.
