I can't start this plan yet because I don't know which feature it's for. The working directory is empty: there's no `.agent/plans/` folder, no strategic node and no spec or ticket that names an approved feature. I'm not going to guess the scope or the acceptance criteria.

**Which feature is it?** Any of these would let me start:
- a short description of the feature, plus who approved it and where (a ticket, a doc or a message)
- a path or link to its spec or strategic plan
- if it lives in another repo, the path to that repo

Two things will shape the plan once I have that:

1. **Sprint dates won't go in the plan file.** Under this planning approach, anything that moves when the schedule moves (sprint assignment, dates, milestones) belongs in your tracker (Linear). The repo plan records the order of work, the acceptance criteria and their proofs. So the result will be one or more delivery plans in a fixed order, split into single-PR slices, plus a list of which slice goes in which sprint for you to enter in Linear. I'll do it that way unless you tell me otherwise.

2. **One plan or several.** One delivery plan covers one bounded piece of work. If the feature spans several areas, I'll propose one plan per area and link them with `depends_on`, rather than writing one large two-sprint plan. Any plan I write starts as a sketch and doesn't govern work until you ratify it.
