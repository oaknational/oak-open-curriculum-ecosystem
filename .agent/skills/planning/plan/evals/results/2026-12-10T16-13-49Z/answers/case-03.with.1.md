I ran the planning skill. It sent the unresolved contract to the specification skill. Here is what that produced and the draft plan. There is no repository, so I couldn't read the plan-node schema, templates or directives. This plan is a draft only: nothing has been saved or checked.

## Result from the specification skill

I asked the specification skill to check whether the API and the tool can work together. Its own rules say that check needs both sides' obligations already written down. Here the mapping contract between them is not written at all. So the real job is to write that contract, and writing it needs an owner. That ownership is exactly what's in dispute. The specification skill can't settle it and this plan can't either.

What it returns is a named gap, not a decision:

- **Gap:** no one has written a contract mapping API slugs to the tool's subjects.
- **Where it shows:** `combined-science` has no matching subject in the tool, so teachers can't find those lessons by subject.
- **Who owns it:** disputed. The partner says the API owns it; our team says the tool does. No one with authority over both sides has ruled. The plan records both positions and picks neither.
- **Wider caution:** the statement only says the tool lacks combined-science. It doesn't confirm that the tool's taxonomy matches biology, chemistry and physics one-to-one. So I treat the whole mapping as unsettled, not just the combined-science line.

## Draft plan (status: sketch, not yet ratified)

**Type:** delivery, one bounded piece of work.

**Goal:** teachers using the partner's tool can find our lessons by subject.

**Users and value:**
- **Teachers:** they find lessons by subject inside the tool they already use. This is settled; three observed sessions and the partner's request record it.
- **Partner engineers:** they get a stable, versioned source of lessons.
- **Our API team:** they serve the integration without changing the API's contract.

**Mechanism:** the tool asks for lessons by subject slug on one pinned major schema version. Slugs never change within a major version, so a slug-to-subject mapping stays valid for that whole version. Teachers' subject lookups go through that mapping.

**Order of work:**

1. **Now, an owner decision is needed:** name the person with authority over both sides and get their ruling on who owns the mapping contract. This plan does not suggest an answer.
2. **Can start now, doesn't depend on the mapping:**
   - Pin the tool to one major schema version.
   - Retrieve lessons for all four slugs.
   - Add contract tests asserting the four slugs exist and that responses match the pinned schema.
   - Handle failures for unknown slugs and version mismatches.
3. **Blocked until step 1 is decided:** the owner named by the ruling writes the mapping contract. It must cover all four slugs, including how combined-science lessons are offered to teachers. This step is the specification skill's write mode, run by that owner.
4. **Blocked until step 3 is done:** build the mapping and the subject lookup in whichever system the contract assigns it to. Then check that the API and the tool connect correctly under that contract (the specification skill's connect mode).

**Acceptance criteria and how each is proved:**
- **The four slugs resolve on the pinned major version.** Automated proof: contract tests in CI.
- **Each slug maps to a subject a teacher can browse, including combined-science.** Automated proof: mapping tests run against the written contract. (Blocked on step 3.)
- **A teacher can find a lesson for each of the four subjects in the live tool.** The repository can't prove this. Someone at the partner, named in the ruling, checks it and records a dated observation.
- **The ownership ruling exists and can be traced.** The repository can't prove this either. The person with authority records it; the plan links to where.

**Out of scope:**
- Deciding who owns the mapping.
- Adding a combined-science subject to the tool.
- Changing or adding API slugs.
- Searching by anything other than subject.
- Supporting more than one major version.

**Todos:** the implementer splits these into small pull requests when they pick the work up. The step 2 work can start straight away. Steps 3 and 4 wait on step 1.

## Your decision

**Who has authority over both the API and the partner's tool, and can you get their ruling on who owns the mapping contract?** Until that's settled, steps 3 and 4 can't start and teachers can't find combined-science lessons in the tool. Everything in step 2 can go ahead now.

Once there's a plan directory, this goes in `.agent/plans/delivery/` as a sketch. It needs your ratification before it governs any work.
