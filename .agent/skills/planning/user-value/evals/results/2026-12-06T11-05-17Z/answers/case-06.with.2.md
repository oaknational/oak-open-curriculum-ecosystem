I've written a user-value model for the queue below. Nothing is decided yet: there is no named consumer, no adopted contract and no application, so every claim is a proposal or assumption.

The most useful thing the model shows is this: **each level can only establish its own claims.** Passing queue tests cannot show that the scheduler is fair. A scheduler that behaves well cannot show that any person benefits.

---

## 1. Purpose and limits

| Item | Status |
|---|---|
| **Owner's purpose** | Give scheduling components a reusable priority queue that is stable: items with equal priority come out in the order they went in. This is proposed, not adopted. |
| **Direct consumer** | A scheduling component. This is a role, not a person. No specific scheduler has been named. |
| **Consumers further out** | Unknown. That is a stated limit, not a gap to fill with an invented user. |
| **What the team controls** | The queue's contract and how it's built. It may also influence how schedulers use it. It does not control priority policy or application outcomes. |
| **Evidence so far** | None about actual use. |

**A question to settle before claiming reuse value:** what does this queue give a consumer that a standard heap plus an insertion counter doesn't? Possible answers are a shared, tested definition of what happens on ties, removal and priority changes, and the same order on every run. Those only count as reuse value if at least two real schedulers need the same rules.

## 2. Use value at each level

### Level A: the queue (consumer: scheduler code)

- **Use value:** the scheduler can take the highest-priority pending item and get the same, explainable answer every time, including on ties, without writing its own ordering logic.
- **Contract questions to settle from real use, not by guessing:**
  1. **What "stable" means.** FIFO by insertion order among equal priorities. Does that still hold after a priority change, removal, re-insertion or merge? Does re-inserting an item lose its place?
  2. **The priority type.** Lower-first or higher-first? Must priorities be totally ordered? What happens with NaN or values that can't be compared?
  3. **Empty and invalid operations.** On an empty queue, should `pop` or `peek` raise an error or return nothing? What about duplicate items or removing an item that isn't there?
  4. **Changing an item.** Is changing an item's priority supported? Are there handles? Can items be removed?
  5. **Limits.** Time limits per operation. Memory use. What happens when the insertion counter runs out (or a proof that it can't).
  6. **Concurrency.** Single-threaded only, or safe for multiple threads? Is iteration order defined?
  7. **Run-to-run behaviour.** Same order across processes or runs? Can a queue be saved and restored with its order intact?
- **Possible implementation:** a binary heap keyed on (priority, insertion number), with an index map if items need to be changed or removed.
- **What tests could show:** that the queue meets its contract within stated conditions. Useful checks:
  - Property-based tests comparing it against a simple reference model (a list sorted stably).
  - Invariant checks after every operation.
  - Edge cases: empty queue, all priorities equal, counter limits.
  - Benchmarks against the stated limits.
  - Formal reasoning about the ordering, if any consumer needs that level of assurance.
- **What tests cannot show:** that any scheduler can actually use the contract, or that the chosen rules are the right ones.

### Level B: the scheduler (consumer: whatever submits and runs work)

- **Possible use value:**
  - **Predictable dispatch.** Equal-priority work runs first-come, first-served.
  - **Replay.** The same inputs produce the same order, which makes debugging and audits possible.
  - **Explainable decisions.** "Why did X run before Y?" has a clear answer.
- **Not provided by the queue:** preventing low-priority work from waiting forever, raising the priority of work that has waited long, deadlines, preemption, rate limits, retries, and fairness between users or tenants. These are scheduler decisions. A stable queue makes them easier to reason about but does not provide them.
- **Risks where queue and scheduler meet:**
  - The scheduler might re-insert retried or rescheduled work, which silently resets its place in line.
  - The scheduler might change priorities in a way the queue doesn't support.
  - Several workers might pop at once, so the order work *finishes* in differs from the order it was *selected*.
  - The scheduler might use timestamps or random values as priorities, so ties hardly ever happen and stability adds little.
- **Evidence that could show value here:**
  - Integration tests that check the scheduler relies only on what the queue guarantees.
  - Replaying recorded or synthetic workloads and comparing actual dispatch order with intended order.
  - Simulations that measure waiting time per priority level and look for low-priority work that never runs.
  - Once deployed: wait-time distributions and how often ties actually occur.
- **What it cannot show:** that the scheduling policy is good, or that any end user benefits.

### Level C: possible applications (no application chosen)

These are hypotheses only:

- **Job runners or build systems:** reproducible builds and simpler debugging.
- **Message dispatch:** order kept within a priority level.
- **A human-service queue** (triage, appointments, casework): FIFO among equals might look fair to the people waiting.

For human-service uses, how priorities are *assigned* is the decision with ethical weight, not the queue. In that setting, FIFO among equals is a value claim that needs the affected people and their situation: who gets a priority level, who bears the waiting, and whether arrival order is itself fair (consider access barriers, or people who can't apply early). Until there is a real application, write no persona, journey or outcome claim.

**What evidence would take, once an application exists:** research with the affected people and the staff who serve them, outcome measures by group, and methods that can separate the queue's contribution from other causes (staffing, demand, how priority is assigned). Queue and scheduler tests contribute **no** evidence at this level.

## 3. How the pieces link

| From | Link | To | What the link lets you claim |
|---|---|---|---|
| Heap + insertion number | realisation | Queue contract | Meets the contract, within stated conditions |
| Queue contract | enablement | Scheduler dispatch | The scheduler *can* rely on the ordering, not that it uses it correctly |
| Scheduler policy | realisation | Scheduler guarantees (waiting limits, no starvation) | Separate contract, needs its own evidence |
| Scheduler behaviour | contribution (proposed) | Application outcome | A causal hypothesis only; needs a named application and causal evidence |

These links let someone inspect each claim. They do not prove the claims.

## 4. Candidate work (all at the candidate stage, none ready)

1. **Write down tie and empty-queue behaviour for one named scheduler.** Done when the scheduler's owner confirms these rules match how they actually use the queue.
2. **Build the queue to the confirmed contract.** Done when property tests against the reference model pass and the stated limits hold.
3. **Integration slice.** Done when the scheduler, under replayed workloads, dispatches equal-priority work in FIFO order, and any re-insertion behaviour is documented.
4. **Enabling task:** check whether a standard heap plus a counter would do. If only one consumer needs the queue, a reusable component may not be worth it.

## 5. Gaps and next steps

- **No named consumer.** This blocks everything else. Find one or two actual schedulers and collect their ordering, priority-change and concurrency needs. Contract questions 1–7 should come from them.
- **Waiting-time rules and fairness belong to scheduler policy.** Keep them out of the queue's promises.
- **The application level stays empty** until an owner names one. If it turns out to be a human service, go back to research with the affected people before making any claims about fairness or benefit.

**Review:** I checked the model in this same conversation from the queue, scheduler and application viewpoints. Nobody independent has reviewed it.

**Revisit the model when:** a consumer is named, the contract is adopted, threading or persistence needs appear, or anyone proposes claims about an application.
