The repository is empty, so this is a design analysis rather than a review of existing code.

The main point: **each level has its own kind of use value and needs its own evidence. Evidence at a lower level does not carry upward.** A correct stable queue does not show that a scheduler built on it is good. A good scheduler does not show that the application serves anyone well, and you haven't chosen an application yet.

---

## Level 1: The queue (component)

**Use value:** a priority-ordered container that also guarantees **FIFO order among equal priorities**. That lets callers predict tie-breaking without encoding timestamps or counters into their priority keys.

**Contract decisions to settle first.** Most of the "unsettled value" is hiding in these:

| Decision | Options / questions |
|---|---|
| What "stable" means | FIFO by insertion sequence among items whose priorities compare equal. Is "equal" defined by the comparator or by `==`? |
| Ordering | Min or max first? Must the comparator be a strict weak ordering, and what happens if it isn't? |
| Operations | `push`, `pop`, `peek`, `len` at minimum. Do you need `remove`/`cancel` or `update_priority`? |
| Stability under update | Does a reprioritized item keep its original sequence number or get a new one? This choice decides whether waiting time "counts" after a reprioritization. |
| Sequence counter | 64-bit monotonic? What happens on overflow? |
| Determinism | Same inputs give the same output order, including across runs and platforms? |
| Concurrency | Single-threaded, externally locked, or linearizable concurrent? |
| Complexity | Push/pop O(log n)? Is bounded memory required? |
| Failure behaviour | What happens if the comparator throws, if you pop an empty queue, or if you push a duplicate? |

**Implementation options:**
- Binary heap keyed on `(priority, seq)`. This is the simplest general solution.
- Bucket queue, if priorities are a small integer range. You get O(1) operations and stability for free, with one FIFO per bucket.
- Indexed heap, if you need `update`/`remove`.

**Evidence this level can produce:**
- **Property-based tests against a reference model.** Popping everything must equal a *stable sort* of the inserted items. Interleave pushes, pops, cancels and updates.
- Invariant checks (heap property, sequence numbers strictly increasing) in debug builds.
- Fuzzing with adversarial comparators and duplicate priorities.
- If concurrent, a linearizability checker over recorded histories.
- Benchmarks confirming the complexity claims.
- Optionally, a formal proof of the ordering invariant.

**What this establishes:** the queue meets its contract. **What it doesn't:** that stability is the right property for any particular scheduler.

---

## Level 2: The scheduler

**Use value:** stability turns into scheduler-level properties:
- **Deterministic dispatch.** Runs can be replayed and incidents reproduced.
- **No reordering within a class.** Equal-priority work runs in arrival order, which gives bounded, explainable waits within a tier.
- **Explainability.** "X ran before Y because its priority was higher, or because it was equal and arrived earlier."

**Limits to state openly:**
- Stability does **not** prevent starvation *across* priority levels. Low-priority work can wait forever.
- Fixing starvation with aging, deadlines or quotas changes priorities over time, which brings back the "sequence on update" question from Level 1.
- Preemption, cancellation, retries and timeouts each need a defined interaction with sequence numbers. For example: does a retried job go to the back of its tier?

**Evidence this level can produce:**
- Trace-driven simulation with realistic and adversarial arrival patterns.
- Comparison against a baseline using a non-stable queue, or plain FIFO, or plain priority without tie-breaking. Measure:
  - per-class wait-time distribution and tail latency
  - order inversions within a class
  - starvation incidents
  - run-to-run determinism
  - throughput overhead
- Integration tests for cancel/retry/preempt semantics.
- Replay tests: record a trace, re-run it, assert the dispatch order is identical.

**What this establishes:** the scheduler behaves as designed under the workloads you modelled. **What it doesn't:** that the policy (who gets which priority, whether aging is right) is good for the people or systems downstream.

---

## Level 3: Possible applications

With no application chosen, application-level value can only be stated as **hypotheses**. No implementation work can confirm them now.

**Candidate domains, roughly ordered by how far the evidence needs to reach:**
1. **Internal technical uses**, such as job runners, build or CI queues, discrete-event simulation, and message dispatch. Value can be measured with system metrics, and Level 2 evidence goes most of the way.
2. **Uses visible to people but low-stakes**, such as support-ticket routing and notification ordering. You need user-facing metrics and feedback.
3. **Human-service uses**, such as triage, case-worker queues, appointment waitlists and benefits processing. The order directly decides who gets help and when.

**Human-service applications need care, because the queue's guarantees sound like fairness guarantees but aren't:**
- Stability gives *procedural* FCFS **within a tier**. Outcomes are dominated by **how priorities are assigned**, and that is application policy, not the queue's job.
- A starving low tier, biased priority inputs, or opaque reprioritization can produce unjust outcomes even when the queue and scheduler are perfectly correct.
- Evidence would have to include:
  - domain and stakeholder input on the priority policy
  - an impact or equity analysis across affected groups
  - a pilot with outcome measures (wait times by group, missed urgent cases)
  - audit logs and the ability for people to contest decisions
  - ongoing monitoring
- None of this exists until an application is chosen.

**What you can do now** is build *enablers* at Levels 1–2 that a future human-service use would need:
- deterministic replay
- per-decision explanation (priority, sequence, any adjustments)
- audit hooks for enqueue, reprioritize, cancel and dispatch
- starvation and aging controls with explicit semantics

Describe these as capabilities, not as evidence of fairness or benefit.

---

## Summary

| Level | Use value | Implementation | Evidence | Valid claim |
|---|---|---|---|---|
| Queue | Predictable tie-breaking | `(priority, seq)` heap, bucket queue, or indexed heap | Reference-model property tests, fuzzing, benchmarks, optionally proofs | "Correct against contract X" |
| Scheduler | Determinism, within-class FCFS, explainability | Aging/quotas, cancel/retry semantics, tracing | Simulation, baseline comparison, replay tests | "Behaves as designed under workloads W" |
| Application | Hypothetical until chosen | Policy, audit, contestability (human-service) | Stakeholder review, pilots, outcome and equity metrics | Unproven until an application exists. Don't claim "fair". |

## Recommended next steps
1. Settle the contract table above, especially **update semantics**, **comparator equality** and **concurrency model**.
2. Write the reference-model property tests before choosing a heap variant. They define the contract executably.
3. Validate at Level 2 with one or two **technical** scheduler integrations first.
4. Keep application-level claims, especially any human-service ones, explicitly marked as untested hypotheses until an application is chosen and assessed with the people it affects.

If you settle the contract decisions, I can draft the contract spec and the property-test suite in the repo.
