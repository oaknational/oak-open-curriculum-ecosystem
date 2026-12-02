I found no project material in the working directory: no proposal, charter, budget or grant terms. So this is a **create** pass that writes only the promises any exploratory project can honestly make. Anything specific to your project (the question, budget, dates, people) is a named unknown with a stated treatment, not a guess.

The core rule: **an exploratory project can promise how it will work, but not what it will find.** If a promise depends on the result coming out a certain way, it is a hypothesis and has to be labelled as one.

---

## Specification record

**ID / revision / subject / status:** `EXPL-FUNDER-CONTRACT` / r0 (draft) / an exploratory research project's commitments to its funder / **proposed, not adopted**. It becomes binding only when the funder and the project lead both accept it. Where it should live: the grant agreement annex, or `docs/funder-contract.md` in the project repo.

**Purpose, consumers, affected parties:**
- **Funder:** decides whether to fund, continue or stop, and needs claims they can check at each checkpoint.
- **Project team:** needs freedom to change course without breaking a promise.
- **Affected:** research participants, data subjects, and later users of the findings.

**Boundary:** covers the team's dealings with the funder from award to close-out, plus the hand-off afterwards. It excludes any downstream product, deployment or impact. Those need their own specification once a finding exists.

**Profiles applied:**
- **Research and exploratory project:** the main profile.
- **Governance and authority:** the funder and the team are separate organisations.
- **Data and stewardship:** applies only if data is collected. It may not be needed if no human or personal data is involved, but that has to be confirmed (see U5).
- **Public or service purpose:** applies only if the proposal makes impact claims. Those claims are handled as hypotheses below.

---

### Concrete cases (testing the vocabulary)

**Success case:** At the agreed checkpoint, the team sends a report. It states the question, the method actually used (and any deviations from the plan), the evidence, a finding labelled with its confidence, money spent against budget, the artefacts deposited, and a recommendation to continue, change direction or stop.

**Adverse cases the obligations must still cover:**
1. **Null or negative result.** The hypothesis is not supported.
2. **The question turns out to be wrong.** It is ill-posed, already answered elsewhere, or can't be answered with the planned method.
3. **Resources run out before an answer is reached.**
4. **The method has to change mid-project,** for example because data access is refused or a tool fails.
5. **An ethical or safety issue appears,** such as a risk to participants or a finding that could be misused.
6. **The funder wants a favourable framing** of an ambiguous result.
7. **Key staff leave.**

Each obligation below has to hold in all seven cases.

---

### Obligations (what can legitimately be promised)

| ID | Obligation (conditions → actor → observable behaviour → bounds → failure handling) | Evidence (method, scope) |
|---|---|---|
| **O1 Pursue the stated inquiry** | For the whole funded period, the team must spend effort on the agreed question or its documented successor (O4). It must not move funds to unrelated work. | Spend and effort records against the work plan, checked at each checkpoint. |
| **O2 Report every result honestly** | At each checkpoint and at close, the team must report findings with their evidence, confidence and limits, **including null, negative and inconclusive results**. A result must not be dropped or reframed because it is unfavourable (adverse cases 1 and 6). | The report shows how claims trace to the evidence. An independent reviewer can audit this if the funder requires it. |
| **O3 Keep to the method or document deviations** | The team must follow the declared methods. If it changes them, it must record what changed, why, and how this affects the conclusions, within [U3: notice period] of the decision (adverse case 4). | A deviation log, included in the reports. |
| **O4 Change direction transparently** | If the question proves ill-posed or already answered (adverse case 2), the team must tell the funder within [U3]. It must propose to reframe, narrow or stop, and must not continue silently. A **material change** needs funder consent; a change **within the permitted variation** (below) only needs notice. | A change notice and the funder's recorded decision. |
| **O5 Stay within resources and warn early** | The team must stay within the agreed budget and time. If it forecasts an overrun of more than [U2: threshold] (adverse case 3), it must notify before the money is committed and offer options: stop, reduce scope, or extend. | Burn-rate reporting at the agreed frequency. |
| **O6 Respect ethical and safety limits** | The team must keep to the approved ethics protocol and applicable law. If a risk to participants or a misuse risk appears (adverse case 5), it must pause the affected work and escalate to [U6: ethics authority] **before** continuing. This obligation cannot be waived by funder pressure or schedule. | Ethics approval reference, an incident log, and escalation records. |
| **O7 Hold to the stopping conditions** | The team must stop, or seek a decision, when a stopping condition is met: question answered to the agreed confidence; question shown unanswerable with the available means; resources used up; or ethical stop. Stopping early because of a stopping condition counts as **conformance, not failure**. | The close-out report names which condition was met. |
| **O8 Hand over artefacts** | At close, whatever the result, the team must deposit data, code, protocols and notes in [U7: repository and licence], at the level of reproducibility the agreement specifies. Access may be limited only where ethics or law requires it. | The deposit record, plus a reproduction check where the agreement requires one. |
| **O9 Plan for continuity** | If key staff leave (adverse case 7), the project lead must notify within [U3] and either propose a replacement or put O7 into effect. | The staffing notice. |

### Permitted variation (what stays free)

Within the question's scope, the team can choose and change tools, sub-questions, sampling and analysis paths, and how effort is ordered. It only has to log these changes (O3). The funder can't rely on any particular intermediate route.

### Must **not** be promised (no consumer may rely on these)

- That a positive, favourable or publishable finding will be produced. The research profile rules this out explicitly.
- That a particular product, prototype quality, adoption level or impact will follow.
- That discoveries will arrive by particular dates. Promise reporting dates instead.
- That a finding will hold beyond the population, setting and time actually studied.

### Hypotheses (state them in the proposal, labelled as such, never as deliverables)

- **H1:** the core research hypothesis [U1].
- **H2:** if H1 holds, then [downstream benefit]. This is a theory of change, and it would need its own evaluation design to test.

---

### Unknowns and their treatments

| ID | Unknown | Treatment | Effect on the funder's reliance |
|---|---|---|---|
| U1 | The actual research question and hypothesis | **Blocks** adoption | Without it, O1 has nothing to be measured against. |
| U2 | Budget, duration and overrun threshold | **Blocks** O5 | No resource commitment can be checked. |
| U3 | Notice periods for change, deviation and staffing | **Bounded:** default to 10 working days until agreed | Gives the funder a safe interim boundary. |
| U4 | The line between material change and permitted variation | **Blocks** O4 | Without it, every change is a potential dispute. |
| U5 | Whether human or personal data is involved | **Bounded investigation** before data collection begins | Decides whether the data-stewardship profile applies. |
| U6 | Ethics authority and approval reference | **Blocks** any work involving human subjects | O6 can't be enforced without it. |
| U7 | Repository, licence and level of reproducibility | **Residual risk accepted** by the funder until the month-1 checkpoint | Only affects O8 at close-out. |
| U8 | Who resolves disputes (funder programme officer? a joint panel?) | **Blocks** adoption | Governance needs a named decision-maker. |

**Change and revision triggers:** this record must be reopened if the question changes (O4), the budget or duration changes, the ethics approval changes, the funder's terms change, or the funder starts relying on the project for something new, such as treating a finding as an evidence base for an outcome claim.

---

### What was done in this pass

- **Created** O1–O9, the permitted-variation statement, the not-promisable list, H1–H2 and U1–U8.
- **Nothing retained or retired,** because there was no existing material to build on.

### Hand-offs this pass justifies

- **Connect mode:** check this record against the funder's actual grant terms, once you have them and know their revision. Grant terms often contain hidden outcome commitments, such as deliverables written as results, and those would conflict with the "must not be promised" list.
- **Assess mode:** after U1, U2, U4, U6 and U8 are resolved, check whether r1 is ready to sign.
- **Parallax design-inquiry:** if the funder wants H2 (impact) evidenced, that needs its own evaluation design.

**Readiness:** **ready for discussion only.** It is not ready to sign until the blocking unknowns are resolved and the record is checked against the funder's terms.

If you share the proposal or grant terms, I'll fill in the unknowns and turn this into r1. I can also save it to a file in the repo.
