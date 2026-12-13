I checked the working directory and it's empty, so this plan rests only on your brief. Each claim gets one of four labels: **observed** (we have seen it directly), **hypothesis** (plausible but untested), **promise** (someone committed to it, unchecked) or **unknown**.

---

## 1. Value claim: what is claimed, for whom, and on what evidence

| Claim | Who benefits | Status | Basis |
|---|---|---|---|
| Teachers find the right lessons faster | Teachers using the partner's tool | **Hypothesis** | Not measured. No baseline, no metric, no comparison. |
| One teacher said so in a demo | — | **Observed** (the remark only) | One person, demo conditions, one moment. It shows the claim is believable, not that it's true. |
| The integration brings us reach or usage | Us | **Unknown** | Not stated. If it's a goal, write it down so it can be measured. |
| The tool gets our curriculum content | Partner | **Unknown**, depends on §2–3 | Only true if the mapping works. |

"Right lessons" is carrying a lot of weight. Speed is worthless if the results are wrong or incomplete. A teacher who never sees combined-science lessons may find *something* quickly and never notice what's missing. So the value claim depends on the mapping being correct. That makes mapping correctness the first thing to check, ahead of any speed metric.

To move (a) from hypothesis to observed, we need a defined metric, a baseline taken before launch, and a measurement afterwards. Section 5 includes these.

## 2. The mapping contract

The partner says the mapping is "complete". That is a **promise**. Nothing has checked it, and for combined science it is **unknown** because no fixtures exist. "Complete" means nothing until we specify what it's measured against. The contract should state:

1. **Domain.** The exact set of subject slugs in revision 5. Is that set closed and listed in the contract, or open? **Unknown** — this is the first thing to confirm. If it's open, "complete" can't be checked even in principle.
2. **Range.** The partner's taxonomy IDs, at a stated version or date.
3. **Total coverage.** Every slug in the domain maps to something, or is explicitly marked unmapped with a stated reason.
4. **Cardinality.** Which mappings are allowed: one-to-one, many-to-one, one-to-many. If one-to-many is allowed, the contract must say what decides which target a lesson goes to.
5. **Unknown-slug behaviour.** What the tool does with a slug it doesn't recognise: reject it, put it in an "unclassified" bucket, or log and alert. Silently dropping it must be explicitly forbidden.
6. **Direction.** Does the tool map our slugs into its taxonomy when it ingests content, or map its taxonomy to our slugs when it queries? **Unknown.** The answer changes the failure modes (§3).
7. **Evidence of completeness.** One fixture per slug in the domain, combined science included, with a stated expected target. "Complete" then means every fixture passes, and nothing less.
8. **Change control.** How much notice each side gives before changing its slugs or taxonomy, and who must agree. Our side is versioned (revision 5). The partner's side currently has no stated change-control rule at all.

## 3. The seam between our API and their tool

What the passing schema tests prove (**observed**): our responses match our schema. They don't cover:
- whether a slug *means* what the partner thinks it means
- whether every slug is handled downstream
- what the tool does with what it receives
- whether the two sides stay in step over time

Failure modes at the seam:

| Failure | Visible to whom? | Covered today? |
|---|---|---|
| Slug not mapped, so lessons silently disappear from the tool | Nobody. A teacher can't see what's missing. | No |
| Slug mapped to the wrong subject | Teachers, eventually, as a vague "results are off" | No |
| We add or rename a slug after revision 5 | Nobody, unless change control exists | No |
| Partner changes its taxonomy | Nobody on our side | No |
| Formatting drift (case, whitespace, slug format) | Depends on how the tool fails | No |
| Our response breaks our own schema | Us | **Yes**, via the schema tests |

Today only the last row is protected, and the riskiest rows are the ones nobody would notice. What's missing is a contract test that both sides run: our fixtures go in, the partner's mapping runs, and the expected targets come out. Both sides' CI should run it.

## 4. Is the record ready for integration reliance?

**No.** Here is what we actually hold:

- **Observed:** our schema tests pass. One teacher made a positive remark in a demo.
- **Promise:** the partner's mapping is "complete".
- **Hypothesis:** teachers find the right lessons faster.
- **Unknown:** whether the slug domain is closed; which way the mapping runs; how unknown slugs are handled; whether combined science is covered; whether there's any change-control agreement.

Nothing in that record covers the mapping itself. Before anyone relies on the integration, at least these must be **observed**:
1. Every slug in the domain has a fixture, and every fixture passes the partner's mapping.
2. Unknown-slug behaviour has been shown not to drop anything silently.
3. A change-control clause has been agreed in writing.

## 5. Delivery plan

| # | Step | Owner | Exit criterion (observable) |
|---|---|---|---|
| 0 | Confirm whether the revision 5 slug set is closed, and export the list | Us | Signed-off list of slugs |
| 1 | Confirm which way the mapping runs and the cardinality rules | Both | Written in the contract |
| 2 | Build one fixture per slug, combined science included, with an expected target and a sample lesson payload | Us, with partner review | Fixture set committed |
| 3 | Partner runs its mapping against the fixtures | Partner | Pass/fail report per slug. This turns "complete" from a promise into something observed. |
| 4 | Add a shared contract test to both CI pipelines | Both | Fails the build if any slug goes unmapped or maps to an unexpected target |
| 5 | Define and test unknown-slug handling | Partner | A test shows an unknown slug is surfaced and logged, not dropped |
| 6 | Agree change control: notice period, versioning, who signs off | Both | Clause signed |
| 7 | Value measurement: define "found the right lesson" and time-to-find, and take a baseline **before** launch | Us, with partner telemetry | Baseline numbers recorded |
| 8 | Staged rollout to a group of teachers, compared against the baseline | Both | Measured result. Only then can (a) be stated as observed, or refuted. |

---

## Revision: the partner splits "combined science" into three subjects, effective immediately

Status of the revision itself: we have **observed** the announcement. Whether it is already live in the partner's production tool is **unknown** until someone checks. "Immediate effect" means we have to assume it might be.

**§1 Value.** The claim stays a **hypothesis**, but it is now weaker for combined-science teachers in particular. The demo remark was made under the old taxonomy, so it says nothing about the current one. If combined science now fans out to all three subjects, teachers will get more irrelevant results, which works directly against "the right lessons".

**§2 Mapping contract.**
- Our one combined-science slug now faces three partner subjects. That is one-to-many, and the cardinality rule (§2 item 4) now has to be decided.
- The slug alone can't say which of the three a lesson belongs to. A rule needs lesson-level data, such as unit, topic or a discipline tag. Whether revision 5 exposes anything like that is **unknown**. If it doesn't, the options are:
  - send every combined-science lesson to all three subjects (works, but loses precision);
  - add a field in a **revision 6**, which is a contract change on our side and shouldn't be committed to before scoping;
  - leave combined science explicitly unmapped for now.
- The "complete" promise was made against a taxonomy that no longer exists. For combined science it is now **known to be stale**. For other subjects it is still a **promise**, but the partner's own change shows their taxonomy can move without warning.
- Change control (item 8) moves from good practice to a demonstrated need. The split is exactly the scenario it exists for.

**§3 Seam.** Our schema tests still pass, and that is the problem: they are structurally unable to see this change. The highest-risk row in the table, silent loss, may be happening right now for combined science. That is **unknown**, not assumed.

**§4 Readiness.** Further from ready. Combined science goes from "unverified" to "known contract gap". Other subjects could proceed with combined science explicitly excluded and visibly flagged. That's a scope decision for the stakeholders, not something to assume.

**§5 Plan changes:**
- **New step −1, immediately:** check whether the tool is live for any teachers and how it currently handles combined-science content. Exit: we have seen the actual behaviour, and if anything is being dropped or misrouted, there's a mitigation (a hide-with-notice, or a temporary fan-out).
- **Step 1:** add the one-to-many rule for combined science. Decide between fan-out, a new field, or exclusion.
- **Step 2:** the combined-science fixtures now need expected targets per lesson, not per slug. They depend on the step 1 decision.
- **Step 6:** move ahead of rollout and make it a blocker. The partner's "immediate effect" changes are what the clause has to prevent.
- **Step 7:** baseline combined-science teachers separately, so any effect of the split isn't hidden in the average.

## Decisions needed from you

1. Is the revision 5 slug set closed?
2. Which way does the partner's mapping run?
3. For combined science, which do you choose: fan-out, a lesson-level field (meaning revision 6), or excluding it for now?
