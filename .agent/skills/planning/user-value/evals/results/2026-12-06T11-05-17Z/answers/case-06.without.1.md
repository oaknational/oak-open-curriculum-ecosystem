# A stable priority queue: value, contract, and evidence at three levels

The main point: **each level can only support claims about that level.** A correct queue doesn't show that a scheduler is good. A good scheduler doesn't show that it helps any group of people. You haven't chosen a human-service application, so at the application level you can only state hypotheses and the conditions for testing them. You can't claim value there yet.

---

## 1. Queue level: the data structure

**What it's good for.** It gives a deterministic, explainable order. Higher priority comes out first. Among equal priorities, the item inserted first comes out first. That removes the arbitrary tie-breaking you get from a plain binary heap, where the order among equal priorities depends on how the heap happens to be laid out.

**Contract decisions you still need to make.** These are the choices that make "stable" mean something precise:

| Question | Typical options |
|---|---|
| What does "equal" mean? | A total order on priority, or a user comparator (which must be a strict weak ordering) |
| What does "insertion order" mean? | A monotonically increasing sequence number assigned at `push` |
| Priority update (`decrease-key`) | Keep the original sequence number, or take a new one (requeue semantics) |
| Remove/cancel | Supported? If so, the remaining items must keep their relative order |
| Merge of two queues | Does stability hold across the merge? Whose sequence numbers win? |
| Sequence-counter overflow | 64-bit counter (in practice never overflows), or a documented failure mode |
| Iteration/peek | Is `peek` guaranteed to equal the next `pop`? Is iteration order defined? |
| Complexity | e.g. O(log n) push/pop, O(1) peek. Amortized or worst-case? |
| Concurrency | Single-threaded only, externally locked, or linearizable concurrent |
| Determinism | Same sequence of operations always produces the same output order, across runs and platforms |

**Implementation options:**
- **Binary heap keyed on `(priority, seq)`.** Simple and general. Stability follows directly from the composite key.
- **Bucket queue (an array of FIFO queues).** Use this when priorities are a small integer range. It's O(1) and stable by construction.
- **Pairing or indexed heap.** Use one of these if `decrease-key` and cancel are first-class operations.

**Evidence that can establish the contract:**
- **Model-based property tests.** Run random sequences of operations against the queue and against a reference model (a list sorted stably by priority). Every `pop` must match.
- **Targeted tests.** All priorities equal (the queue must behave as pure FIFO), interleaved updates and cancels, an empty queue, and counter wraparound with an injected small counter.
- **Invariant checks** after each operation in debug builds.
- **Fuzzing** of the operation sequences.
- **Benchmarks** against a non-stable heap, to measure what stability costs.
- **Optionally, a formal proof** of the ordering invariant if the queue is safety-critical.

**What this does *not* establish:** that stable ordering is the right policy for any scheduler.

---

## 2. Scheduler level: the policy built on the queue

**What it's good for:**
- Work of equal priority is served in arrival order, so FCFS fairness holds *within a class*.
- Scheduling decisions are reproducible. Trace replay gives the same order every time, which helps with debugging, auditing, and regression testing.
- The behaviour is easier to explain: "you were behind X because X arrived earlier at the same priority."

**Limits you need to state up front:**
- Stability is **not** fairness across classes. Strict priority can still starve low-priority work indefinitely.
- If the scheduler needs aging, deadlines, or quotas, those are scheduler mechanisms. Priority updates then interact with the contract's choice of whether an update keeps the original sequence number.
- Stability depends on how arrival order is defined. With multiple producers or a distributed setup, "insertion order" is just the order things reached the queue, which may differ from the order they actually arrived.

**Evidence:**
- **Discrete-event simulation and trace replay** across workloads you specify: bursty load, a skewed priority mix, overload.
- **Per-class metrics:** wait-time distribution including the tail (p50/p95/p99/max), starvation incidents, throughput, and scheduler overhead.
- **Comparisons against baselines:** a non-stable heap, multi-level FIFO, weighted fair queuing, and EDF if deadlines matter.
- **Determinism tests:** identical traces must produce identical schedules.

**What this does *not* establish:** that the priorities themselves are correct, or that the results are good for the people affected.

---

## 3. Application level: no application chosen yet

**Possible value, stated as hypotheses only:** If priority stands for some assessed need (for example in a triage-like setting), stability could support a principle people recognise, "among equals, first come first served." It could also make allocation decisions explainable and auditable.

**Why you can't claim this now:**
- Value depends on **who sets priorities, how, and with what errors**. A stable queue applies a biased or coarse priority scheme faithfully and transparently. It doesn't correct it.
- Whether "equal priority" really means "equal claim" is a question about the domain and its ethics, not an engineering question.
- Arrival order can encode inequity. People who can arrive or submit earlier are systematically favoured.
- The outcomes that matter (harm, wait burden, perceived fairness, staff workload) only exist in a specific context.

**What evidence would be needed once an application is chosen:**
- Involvement of stakeholders and domain experts in defining priority classes and acceptable wait bounds.
- Simulation with realistic demand, then a shadow-mode run (the scheduler recommends, humans decide), then a controlled pilot.
- Outcome measures broken down by population group, plus override and appeal mechanisms with logged human overrides.
- Governance review appropriate to the domain.

---

## Recommended next steps

1. **Settle the queue contract** using the table above, and write it as a short spec with the reference model as its executable form.
2. **Keep a claims ledger** that tags each statement as *queue-proven*, *scheduler-evidenced (under these workloads)*, or *application-hypothesis*. That stops level-1 test results from being quoted as level-3 benefits.
3. **Build the queue with model-based tests first.** Then build a small simulator so scheduler-level questions such as starvation and the need for aging come up before anyone chooses an application.

Once you've decided the contract, I can draft the spec, a reference implementation, and the property-test harness.
