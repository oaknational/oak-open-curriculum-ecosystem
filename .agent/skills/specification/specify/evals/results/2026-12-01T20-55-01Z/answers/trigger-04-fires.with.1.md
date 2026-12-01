I couldn't find a project to work from. The working directory is empty: no proposal, grant agreement, plan or code. So this specification covers what any exploratory project can honestly promise. Every project-specific value is left as a blocking unknown for you to fill in, not a figure I made up.

The main rule: **an exploratory project can promise how it will run the inquiry and what it will report. It cannot promise what the inquiry will find.** Anything that depends on the answer is a hypothesis, and the record must label it that way.

---

## Specification: what the project promises its funder

**ID / revision / status:** `EXP-FUNDER-PROMISES`, r0, a draft for discussion with the funder. It has not been adopted.
**Subject:** the promises the project team makes to a funder about an inquiry whose result and route are uncertain on purpose.
**Where it lives:** not set yet. The grant agreement stays the legal authority, and this record does not replace it. It sets out what the agreement can honestly contain.
**Who relies on it:** the funder, who decides whether to fund and later whether to continue. Others affected are the project team, participants or data subjects (if any), and anyone who later relies on the findings.

### Example cases

- **Success:** The project tests hypothesis H using method M within the agreed budget and time. At the agreed checkpoint it hands over a findings report that says whether H was supported, with the evidence and its limits. It recommends continuing, changing direction or stopping. The funder can trace each claim to its evidence. *H may turn out false and this still counts as success.*
- **Negative result:** H is refuted. The project reports this as fully and as promptly as it would a positive result.
- **Stop condition reached early:** something agreed in advance (for example, required data turns out not to exist) ends the inquiry. The project stops, reports what it learned and how much money is left, and does not spend more chasing a result.
- **Method change:** M can't work, so the team switches to M′. The funder is told before the change if it is material, and the report says what M′ can and can't show compared with M.
- **Pressure for a good story:** the funder or the team would like a positive headline. The reporting promises below still hold.
- **Conflicting authority:** the funder wants something outside the agreed scope. That needs an amendment and is not a silent expansion.

### Promises (obligations the project can make)

Each one names who is responsible, what can be observed, and how the funder can check it.

| # | Under these conditions… | …the project must | How the funder checks |
|---|---|---|---|
| O1 | Before the main work starts | Record the inquiry question, hypotheses, planned methods, **stop or change-direction criteria** and the decision each checkpoint will inform | A dated document shared with the funder before work starts |
| O2 | Throughout | Run the inquiry within the stated scope, budget and time, using the stated methods or disclosed replacements | Checkpoint reports and the spending record |
| O3 | A material change to methods, scope, budget or timeline | Tell the funder within **[N days, unknown]**, and get approval before the change if it goes beyond the allowed variation (see below) | Notices on record |
| O4 | A stop criterion is reached | Stop or change direction as agreed in advance, and report the reason and the money remaining | Checkpoint report checked against O1 |
| O5 | At every checkpoint and at the end | Report **all** results, including negative, null and inconclusive ones, without leaving any out selectively | Results checked against the O1 hypotheses list. Every hypothesis must have an outcome. |
| O6 | Every report | Label each statement as an observation, inference, hypothesis or recommendation, and say what scope the evidence covers and where it falls short | Review of the report. An independent reviewer can be used if the funder wants. |
| O7 | At the end | Hand over agreed artefacts (findings report, plus data, code or protocol **where they apply and are allowed**) in enough detail for a competent third party to check or repeat the work | Artefacts delivered. Optionally, a third party tries to reproduce the work. |
| O8 | Throughout | Follow ethical, legal, privacy and safety limits, **[the specific approvals are unknown]** | Approvals on file, and incidents reported |
| O9 | At the end, or at a stop | Recommend continuing, changing direction or stopping, and give the evidence for it | The recommendation in the final report |

### Allowed variation (freedom the funder accepts)

- Methods may change within the inquiry's scope if the funder is told (O3).
- What the team investigates in what order is up to the team.
- Any intermediate milestone that depends on a finding is **a target, not a promise**.

### What the project cannot promise

These are hypotheses, and they must never be written as deliverables:

- That a hypothesis will be confirmed, or that any particular result will come out.
- A working product, prototype performance figures, adoption, impact or return on investment.
- That a performance threshold will be met. A threshold can be fixed in advance as a **decision rule** ("if X falls below T, we stop"), but passing it is not guaranteed.
- That findings will apply beyond the population, data or conditions that were actually studied.
- A date when a discovery will happen. Only dates for checkpoints and reports can be promised.

The funder should not rely on any of these when deciding to fund.

### Unknowns and how each is handled

| Unknown | How it's handled | What it affects |
|---|---|---|
| The project itself: question, hypotheses, methods | **Blocks** | No real promise can be written without it |
| Funder, budget, duration, checkpoint dates | **Blocks** | O2, O3, O9 have no bounds |
| Notice period for changes (N) and the approval threshold | **Blocks**, to be agreed with the funder | O3 can't be enforced |
| Ethical, legal and data limits that apply | **Blocks** O8 if people or personal data are involved | Without it, work on participants or their data must not start |
| Whether data and code can be released (licence, privacy, intellectual property) | **Bounded investigation** before O7 is finalised | Scope of what's handed over at the end |
| Whether reports get independent review | **Accepted residual risk**, decided by the funder | How strong the O6 evidence is |

### The funder–project boundary

The grant agreement is the authoritative source. Once both sides' terms exist, a separate check (`specify-connection`) should confirm that the funder's reporting, milestone and IP terms ask for nothing more than O1–O9 can deliver. A common mismatch is a milestone that requires a finding.

### When this record must be revised

Revise it if the inquiry question changes, the funder or the agreement changes, scope changes beyond the allowed variation, or a stop criterion is reached. Changing a date alone doesn't count as a revision.

---

**Readiness:** good enough to discuss what the project can promise in principle. It is **not ready** to go into an agreement until the blocking unknowns are filled in.

To make it specific to your project, send me the proposal or a short description: the question, hypotheses, methods, budget, duration and funder type. I'll turn it into project-specific promises and save it wherever you want it kept.
