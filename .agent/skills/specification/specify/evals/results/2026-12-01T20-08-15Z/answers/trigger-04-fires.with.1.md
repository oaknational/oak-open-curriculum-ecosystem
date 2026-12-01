I didn't have a specific project to work from. The workspace is empty, and the request doesn't say what the project investigates, its budget, its timeline or who the funder is. So this is a general specification of the promise boundary between an exploratory project and its funder. Anything that depends on your project is marked `⟨fill⟩`. Each blank is an open question that stops that particular promise from being made until it's filled in.

---

## SPEC-EXP-FUND / rev 0.1 / proposal (not adopted)

**Subject:** The agreement between an exploratory project and its funder: what the project commits to, what stays open, and what the funder can't rely on.
**Ready for:** discussion only. It isn't ready to go into a grant agreement until the `⟨fill⟩` items are settled and someone with authority to sign adopts it.

### The core rule

An exploratory project can promise **how it will work**: its conduct, how it spends money, how openly it reports, when it stops, and what it hands over. It can't promise **what it will find**. Any statement about results is a hypothesis and has to be labelled as one. If a hypothesis is written in the language of a promise, the funder can ask for a favourable result as if it were owed. That puts pressure on the team to bias the result, which is the very thing the funding is meant to avoid.

### One case that goes well

The funder pays ⟨fill: amount⟩ for ⟨fill: period⟩ to investigate ⟨fill: inquiry⟩. The project runs the methods it stated, and then:
- holds the planned decision checkpoint on the agreed date
- spends within each budget line
- reports that hypothesis H1 isn't supported, with the data and method behind that
- hands over a reproducible package and a recommendation to stop

**Every promise has been kept, even though the finding is negative.**

### Cases that test the boundary

| Case | What should happen |
|---|---|
| A1. The method stops working halfway through | Use the change procedure (O5), not a quiet change of direction |
| A2. Results look promising but are weak | Report them with their uncertainty. The project must not describe them as success (O3) |
| A3. The funder asks for a positive framing | The obligation not to misrepresent results takes priority, and disputes go to the named authority (O7) |
| A4. Money runs out early | The stopping condition applies, and the project hands over what exists (O4, O6) |
| A5. An ethical or safety problem comes up | The project stops or narrows its scope without waiting for funder approval (O8) |
| A6. Someone else publishes the same finding first | The work has been overtaken. Report this and propose a stop or a change of direction |

### Promises the project can make (obligations)

Each one follows the pattern: under these conditions, this party must do this, within these limits, and here is how you'd check.

- **O1. Pursue the inquiry.** While funded, the project team must spend effort on the stated questions ⟨fill⟩ using the stated methods ⟨fill⟩. Variations listed in O5 are allowed. *Check:* work log and outputs, reviewed at each checkpoint.
- **O2. Stewardship of resources.** The project must spend within ⟨fill: budget lines and tolerance⟩ and must not use funds outside the stated purpose. If any line is forecast to go over by ⟨fill: threshold⟩, the project must tell the funder within ⟨fill: days⟩. *Check:* financial reporting.
- **O3. Report honestly, including bad news.** At each reporting point ⟨fill: schedule⟩, the project must report:
  - positive, negative and inconclusive results, each with its uncertainty
  - which hypotheses were stated in advance and which analyses were exploratory
  - the limitations

  The project must not hold back or reframe a negative result. *Check:* reports compared against the pre-registered questions. Independent review is ⟨fill: yes or no, and by whom⟩.
- **O4. Decision checkpoints and stopping conditions.** At ⟨fill: dates or milestones⟩ the project must assess the evidence against ⟨fill: criteria for continuing, changing direction or stopping⟩ and record the decision. Stopping when those criteria say stop counts as success under this specification.
- **O5. Allowed variation and the change procedure.** The project may change methods, sequence and sub-questions inside ⟨fill: the scope of the inquiry⟩ without asking first, as long as each change and its reason is recorded in the next report. A change to the core question, or a budget shift above ⟨fill⟩, needs the funder's agreement.
- **O6. Handover.** When the project ends, for any reason, it must deliver within ⟨fill: days⟩:
  - the data, code and methods, so the work can be reproduced where the method allows (exceptions: ⟨fill⟩)
  - a statement of findings
  - open questions
  - a recommendation to stop, continue or scale

  It covers whatever has been done so far, even if the work is partial.
- **O7. Disputes.** Disagreements about how results are interpreted or presented go to ⟨fill: a named person, board or clause⟩. The funder's authority over **money** doesn't extend to authority over **what the findings mean**.
- **O8. Ethics and safety.** The project must follow ⟨fill: approvals, data protection, safety rules⟩. It must stop or narrow the work at once if a serious risk appears, and tell the funder within ⟨fill⟩.

### What stays deliberately open (the funder can't rely on these)

- That any particular hypothesis will be confirmed, or that the work will produce a usable product, revenue, publications in a given venue, or a measurable impact.
- That a "go" decision will be reached.
- That the timeline for *results* will hold. Only the timeline for *checkpoints and reports* is promised.
- That pilot-scale findings will hold for a wider population.

### Hypotheses (aims, clearly labelled as such)

- H1 to Hn: ⟨fill⟩. Each needs the evidence that would support it and the evidence that would count against it, written down **before** the work starts. That's what makes a negative result informative rather than an embarrassment.
- Any outcome or impact statement in the proposal belongs here, not in the promises list.

### Open questions and how each is handled

| Unknown | Treatment | What it means for signing |
|---|---|---|
| The inquiry, methods and hypotheses | Blocks | Nothing can be signed without them |
| Budget lines, tolerances, notice periods | Blocks O2 | O2 can't be signed as written |
| Who settles disputes (O7) | Blocks | Without it, the funder defaults to deciding interpretation |
| Exceptions to reproducibility (e.g. sensitive data) | Bounded investigation before the agreement | O6 gets narrowed to match |
| Whether findings will generalise | Accepted as a residual uncertainty, stated to the funder | No change, as long as it is disclosed |

### Connections that need separate checking

- **Funder reporting templates and key performance indicators.** If the funder's form requires outcome metrics, those collide with the "deliberately open" list above. Run `specify-connection` on the grant terms against this specification before signing.
- **Ethics or data approvals.** O8 depends on whatever those approvals actually permit.

---

**Next steps:** send me the project's inquiry, budget and timeline, the funder's draft terms, and who has authority to sign. I'll fill in the blanks, then check this specification against the funder's terms. After that, a readiness assessment can confirm whether it's ready to go into the agreement.
