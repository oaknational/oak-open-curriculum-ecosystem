I couldn't find any incident records to work from. The working directory is empty, and there are no incident files or `.agent/` Practice store under the home directory. So I can't honestly give you a stable lesson yet. "Four incidents suggest the review workflow isn't firing" is a hypothesis, not something I've checked. What I can give you is a review of that hypothesis, a lesson worded so it should hold whatever the incidents show, and an evaluation plan that would confirm or rule it out.

**Status: `insufficient-evidence`.** This is the Parallax "learn" stage, run in this same session, so it is not an independent review. It lets you start collecting evidence and running the evaluation. It doesn't justify changing the workflow, its triggers or its policy yet.

## 1. What "not firing" might actually mean

The same symptom (incidents got through without review catching them) has at least six different causes, and each needs a different fix:

| # | Cause | What you'd see | Fix it points to |
|---|---|---|---|
| A | **Didn't run**: the change never triggered review | No review record for the change that caused the incident | Trigger or path coverage |
| B | **Bypass path**: hotfix, direct push, bot or generated change, config-only or other-repo change | No review record, and all such changes share one route | Close or gate the route |
| C | **Reviewed the wrong code**: review ran on an earlier commit, later commits merged unreviewed | A review record exists but isn't for the commit that shipped | Tie review to the final commit |
| D | **Ran but missed it**: the review couldn't detect this kind of defect | Record exists, no finding on the defect | Better detection, not triggers |
| E | **Ran and was overridden**: it flagged the problem and someone dismissed or ignored it | Record exists, finding exists, closed or ignored | Governance and merge gating |
| F | **Review couldn't have helped**: the cause was environment, data or a dependency drifting after merge | The causal change is outside the diff | Not a review problem |

**Watch for shared causes.** If the four incidents share a team, repo, route or time window, they may be one failure counted four times. One clean case of cause A is worth more than four cases that all came through the same hotfix path.

**Base rate.** If many changes that didn't cause incidents also have no review record, then review not running is common everywhere. It isn't evidence that missing review caused these incidents.

## 2. Candidate lesson (worded to hold under any cause)

> **Don't assume review happened because it's configured. Check for a review record tied to the exact commit that shipped, and treat a missing record as a detectable defect in its own right.**

This holds whether the cause turns out to be A, B, C, D or E. It turns the vague "is review firing?" into something you can check after the fact and monitor going forward. It should only become a Practice pattern if the trace audit below finds **at least 2 incidents, through different routes, with a missing or mismatched review record**. If the incidents instead turn out to be causes D, E or F, the right lesson is a different one, and this one goes back for revision.

Disposition: `pattern-candidate`, waiting on the audit. Nothing has been saved (`write_authority: not-granted`).

## 3. Evaluation plan

**E1. Trace audit of the four incidents** (cheapest, do it first). For each incident, record:
- incident ID;
- the change that caused it, and its final commit;
- the route it merged through;
- whether there's a review record, and which commit it covers;
- the findings and what happened to them;
- which cause (A–F) applies.

Each incident lands in one of the six causes, or is marked unknown.

**E2. Base-rate sample.** Take about 50–100 merged changes to the same protected paths in the same period that didn't cause incidents. Measure the share with a record tied to the shipped commit, broken down by route. This tells you whether gaps are concentrated, for example in hotfixes.

**E3. Replay the review on the causal changes.** Run the current review, without telling it about the incidents, on each causal diff, plus about 10 decoy diffs that are known to be clean. This separates "didn't run" (A–C) from "couldn't detect it" (D). If the replay catches a defect, the fault was in triggering, not detection.

**E4. Held-out trigger test.** Build a labelled set of change events covering every route: normal pull request, force-push after approval, hotfix, bot or dependency bump, config-only, monorepo sub-path, and a pull request reopened after merge. Each is labelled "should fire" or "should not fire".
- Measure recall and precision for the current version as a baseline.
- A fix passes only if recall on the held-out routes reaches 100% on protected paths, precision doesn't fall by more than an agreed amount, and added latency stays within budget.

**E5. Ongoing monitor** (what comes back to you after the fix):
- Invariant: every merge to a protected path has a review record for its final commit.
- Alert on every gap. Owner: to be named.
- Look again at 30 and 90 days, comparing the incident rate and the gap rate against the E2 baseline.

**Reopen if:**
- the audit shows cause D, E or F dominates;
- the gap rate is the same across incident and non-incident changes;
- a new incident occurs where a review record exists for the shipped commit.

**Governance.** Any trigger or policy change needs a named approver, reviewers, the previous version kept, and a rollback path. Who those are is not yet recorded.

## What I need from you to move this forward
1. The four incident reports or IDs, and the change that caused each one.
2. What "the review workflow" is: a CI check, branch protection, a bot, or the `/code-review` skill run by an agent. This decides where the trace logs live.
3. Access to review and merge logs for the period, for E1 and E2.

Once I have those, I can run E1 and E2 and either confirm the lesson or replace it.
