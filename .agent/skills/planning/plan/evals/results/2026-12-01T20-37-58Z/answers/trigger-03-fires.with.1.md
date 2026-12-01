I can't write the plan yet because the scope you mentioned didn't come through. Your message refers to "this ratified scope", but nothing was attached or pasted. The working directory is also empty: there's no `.agent/plans/` folder, no plan-node schema or templates, and no list of impact areas to check the plan against.

I won't guess the scope or its acceptance criteria. A plan built on a guess would make up commitments you never approved.

To write the plan, I need:

1. **The ratified scope itself.** Paste it, or give me the path or ticket where it lives, plus where your approval was recorded (that becomes `ratified_where`).
2. **The plan type, if you already know it.** Strategic (the outcome and the bet), delivery (one bounded piece of work, which seems likely from "executable plan"), or runbook (a repeatable procedure). For delivery, tell me which strategic node it `serves`.
3. **Where the plan files live.** If you have a repo with `.agent/plans/` (schema, templates, impact areas), point me at it so the plan passes its validator. If not, I'll follow the plan-node contract as the skill describes it and mark anything I couldn't check against the real files.

Once I have the scope, I'll draft the plan as a sketch. It will cover the goal, who benefits and how, why the approach works, and what's out of scope. Each acceptance criterion will come with its proof, either a repo test or a dated check by you, plus the work slices and dependencies. You can then ratify it.
