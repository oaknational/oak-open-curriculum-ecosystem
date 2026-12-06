# Stable priority queue: use value at the queue, scheduler and application levels

**Starting point.** The working directory has no existing code or documents, so this model starts from scratch. Everything in it is a **proposal or assumption**, not a research finding. You haven't named a scheduler or an application owner, so there is no authority yet to settle the contract.

## 1. Who uses what at each level

| Level | Direct consumer | Use value (what it lets the consumer do) | Status |
|---|---|---|---|
| **Queue** | A scheduling component, through code | Pick the next item predictably: highest priority first, and first-in-first-out among items with equal priority | Proposed |
| **Scheduler** | Whatever submits work to the scheduler and relies on dispatch order (services, operators, job owners) | Pending work is dispatched under a stated, explainable policy | Hypothesised. The scheduler and its policy are unnamed |
| **Application** | Unknown. People affected by the order work is done in | Possibly timely, fair or explainable handling of their work | Unknown. Do not invent a persona |

Each level relies on the one below it (an "enablement" link). That doesn't mean the lower level causes value at the higher one. A correct queue does not make a fair scheduler, and a fair scheduler does not make a good service.

## 2. Queue level

**Candidate guarantee:** `pop` returns an item with the best priority. Among items with equal priority, it returns the one inserted earliest.

These questions must be answered from the scheduler's actual needs before the contract is settled:

1. **What counts as "equal" priority?** Does it come from a comparator or a key? A comparator must be consistent. Watch for NaN, and for comparators that say a and b are equal and b and c are equal but a and c aren't.
2. **Which way does priority run?** Is smaller or larger served first?
3. **Does a re-inserted or re-prioritised item keep its original place in line or get a new one?** This is the most consequential decision, because it determines whether aging is possible (aging raises the priority of work that has waited a long time).
4. **What operations beyond push and pop are needed?** Candidates are peek, remove, change-priority, drain and iteration order. Does iteration also have to be stable?
5. **What happens with an empty queue or invalid input?** Throw an error, return an optional value, or refuse at insertion?
6. **What resource limits apply?** Time cost per operation, memory, a maximum size, and whether the insertion counter can overflow.
7. **Is concurrent use supported?** If not, say that the caller must provide exclusive access.
8. **Must ordering be deterministic** across runs and processes? This matters for replay and testing.

**Possible implementation:** a binary heap keyed on (priority, insertion sequence number). If removal or change-priority is needed, add a map from item handles to positions in the heap.

**What evidence can establish here:**
- **Property-based tests** against a simple reference: a stable sort by priority. Compare the output of any sequence of operations against it.
- **Invariant checks** after each operation: the heap property holds, sequence numbers are unique, and size is correct.
- **Edge-case tests:** empty queue, every item at one priority, invalid priorities, counter limits.
- **Benchmarks** against the resource limits from question 6, run at the workload sizes the scheduler actually sees.

**What it cannot establish:** that the scheduler can use the guarantee, or that stable ordering among ties is what the scheduler needs at all.

## 3. Scheduler level

**Usage scenario (proposed):**
1. Work arrives, and the scheduler gives it a priority.
2. The scheduler pushes the work onto the queue.
3. When a worker is free, the scheduler pops the next item.
4. Optionally, the scheduler re-prioritises waiting work (aging) or cancels it.
5. Failures and retries re-insert work.

**Questions where the two components meet:**
- **What does the scheduler use stability for?** Possible reasons: reproducible replay, fairness among peers at the same priority, or meeting a stated policy. If it uses none of these, stability has no value to it.
- **Does the retry path lose fairness?** If retries re-insert with a new sequence number, the retried work goes to the back of its priority band. That may be intended, or it may be a fairness bug.
- **Can low-priority work starve?** Stable tie ordering does nothing to prevent it. Prevention has to come from scheduler policy, such as aging or reserved capacity.
- **Do the scheduler's obligations line up with the queue's?** For example, if the queue requires exclusive access, does the scheduler actually provide it?

**What evidence can establish here:**
- Integration tests in which the real scheduler runs over the real queue.
- Replaying recorded or synthetic workload traces twice to confirm both runs dispatch in the same order.
- Simulations that report wait-time distributions per priority class, including the worst case.
- Once the scheduler is running, operational measures: queue depth, how long items have waited, and how often work is cancelled or retried.

**What it cannot establish:** whether the policy is the right one for the people affected by it, or what downstream effects it has.

## 4. Application level (not chosen)

Any application value is a proposition to explore, not a need. Plausible settings:
- build and job runners
- message and task workers
- discrete-event simulation
- human-facing queues such as case triage or appointment handling

For human-facing queues, priority rules can be consequential and contested. Stable ordering may support an *explainable* "first come, first served within each band" commitment, but a commitment like that belongs to the application owner, not to the queue.

**What evidence would need:** a named application and owner, the people affected (including those who wait longest or are excluded before they ever enter the queue), and a journey or outcome hypothesis. Evidence would then come from research and from outcome measures with causal methods. **Queue tests and scheduler tests are not evidence at this level.**

## 5. Candidate work (none is ready yet)

| ID | Kind | Change | Linked to | Blocker |
|---|---|---|---|---|
| Q1 | Reusable component | Stable priority queue with the contract settled by questions 1–8 | Queue guarantee | Needs answers to questions 1–8 from a real scheduler |
| S1 | Integration slice | Scheduler uses Q1. Replays dispatch in the same order; retry semantics are stated | Scheduler scenario | Needs a named scheduler and its policy |
| S2 | Policy work (separate from the queue) | Starvation bound or aging rule | Scheduler fairness | Needs a policy owner |
| A? | Open gap | Application value | None | No application chosen. Record as unknown |

## 6. Next steps

1. **Name at least one real consuming scheduler.** Get its answers to questions 3, 4 and 8. Those three decide the API shape.
2. **If no scheduler can name a use for stability**, consider a plain priority queue, or offer stability as an option, rather than taking on the cost of the sequence counter.
3. **Write Q1's contract**, then the property-based test suite against the stable-sort reference, before optimising.
4. **Leave the application level as an explicit gap.** Don't add wording about fairness or service outcomes to the queue's documentation.

**Limits of this review:** I wrote and checked this model myself in one pass, with no independent review. Reopen it when a scheduler or application is named, when the retry or re-prioritisation semantics change, or when anyone starts making fairness or outcome claims based on the queue.
