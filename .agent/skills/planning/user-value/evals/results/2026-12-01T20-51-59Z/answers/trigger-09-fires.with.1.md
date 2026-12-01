I couldn't find any queue or scheduler code. The working directory is empty, and the repository holds only `.gitconfig` and git metadata. So the model below is a **proposal built from assumptions**, not drawn from your code or from observed use. I've written it so you can check each guarantee against the real component and change or delete it. I didn't write any files, since there's nowhere to put them yet.

---

## 1. Use-value model

**Direct consumer:** the scheduler. It's a consuming system, not a person, so no human persona is needed at this level.

**Purpose of the scheduler (assumed, needs owner confirmation):** pick the next unit of pending work in a predictable order, so that dispatch decisions can be repeated, explained and tested.

**What the queue lets the scheduler do:** select pending work predictably under declared ordering rules, without the scheduler having to own ordering, tie-breaking or storage logic. Concretely, the scheduler can:

| # | The scheduler can… | Because the queue guarantees… (proposed) | Under these conditions |
|---|---|---|---|
| UV1 | Dispatch the most urgent work first | Remove returns an item with the highest priority present | The priority comparison is a total order that the caller supplies or accepts |
| UV2 | Get the same, explainable order every run | Items with equal priority come out in insertion order (stable FIFO tie-break) | Single owner, or the concurrency contract below is honoured |
| UV3 | Tell "no work" apart from failure | Remove or peek on an empty queue gives a distinct empty result, not an error or null that could be confused with an item | Always |
| UV4 | Trust that work isn't lost or duplicated | Each inserted item is returned exactly once, unless it's explicitly removed or cancelled | Items aren't mutated in ways that change their priority while queued |
| UV5 | Budget its own latency and memory | Insert and remove are O(log n); memory is O(n), with an optional capacity bound | Stated n range; **the scheduler has to say what it needs here** |
| UV6 | Reject bad input early | Invalid priorities (such as NaN or out-of-range) are rejected at insert, not stored | The validation rule is declared |
| UV7 | Reuse one tested mechanism across schedulers | Generic over item type, with no scheduler-specific policy inside | Callers don't depend on undocumented behaviour |

**Caller obligations.** The queue can't keep its guarantees unless the scheduler does these:
- Don't mutate an item's priority while it's queued. To change priority, remove and reinsert, or use a provided update operation.
- Supply a consistent comparison function.
- Follow the stated concurrency model. Either a single thread owns the queue, or the scheduler uses the queue's own synchronisation. A queue that isn't thread-safe and is shared without a lock breaks UV2 and UV4 silently.

**What this guarantees and what it doesn't:**

| The queue can guarantee | The queue can't guarantee |
|---|---|
| Ordering, ties, empty behaviour, input validation, complexity bounds | That low-priority work eventually runs (starvation is a scheduler policy question; see the gaps below) |
| | Fairness between tenants or job sources |
| | Meeting deadlines or SLOs |
| | Any effect on the people whose work is being scheduled |

**Status:**
- Knowledge: everything above is an assumption.
- Delivery: candidate.
- Authority: no owner direction has been seen.

## 2. Usage scenarios (technical consumer)

- **S-A, normal dispatch:** the scheduler inserts jobs (p=5, p=9, p=5′) and removes three times. The expected order is 9, 5, 5′.
- **S-B, idle tick:** the scheduler removes from an empty queue, gets the empty result, and sleeps or backs off. It doesn't crash or spin.
- **S-C, re-prioritisation:** a job's urgency changes. The scheduler uses the declared update or remove-and-reinsert path, and the job isn't duplicated.
- **S-D, burst:** many jobs arrive at once. Insert and remove latency stay inside the scheduler's budget, or the capacity bound rejects inserts with a distinct "full" result.
- **S-E, concurrent producers:** several producers insert while one dispatcher removes. This only works under the declared concurrency contract.

## 3. How the guarantees connect to wider capabilities

Each link is typed by what it actually lets you claim. None of them is a causal claim.

```
Queue implementation (e.g. binary heap + insertion counter)
   └─ realisation → Queue contract (UV1–UV7)
        └─ enablement → Scheduler capability: "deterministic priority dispatch"
             ├─ enablement → Reproducible scheduling tests / replay debugging   (via UV2)
             ├─ enablement → Explainable dispatch ("why did X run before Y?")   (via UV1, UV2)
             ├─ enablement → Graceful idle / backpressure handling              (via UV3, UV5)
             └─ enablement → Job-processing product capability (latency, throughput)
                  └─ contribution (hypothesis only) → Users get timely results
```

- **Each enablement link is conditional.** The scheduler has to actually rely on the guarantee. For example, if it re-sorts items itself or wraps the queue in its own tie-breaker, UV2 adds nothing.
- **The contribution link is a hypothesis, not a claim.** Timely results also depend on worker capacity, starvation policy, retry behaviour and how upstream assigns priorities. Passing queue tests is no evidence about it.
- **Possible conflict:** strict priority order (UV1) helps urgent work but can starve low-priority work. If fairness matters, the remedy belongs in scheduler policy (aging, quotas, weighted selection), not in the queue. Don't let the queue's guarantees be read as a fairness guarantee.

## 4. Acceptance observations and next evidence

| Claim | How to observe it | What it can't establish |
|---|---|---|
| Contract conformance (UV1–UV6) | Unit and property tests: heap invariant, stable ties across random sequences, empty and invalid cases, each item returned exactly once | Whether the scheduler uses the queue correctly |
| UV5 bounds | Benchmark at the scheduler's real n range | Production tail latency under contention |
| Consumer fit | Integration test that runs scenarios S-A to S-E through the real scheduler | Fairness or user outcomes |
| Composition | Check that the scheduler doesn't mutate queued priorities or share the queue across threads without a lock | Behaviour of other components |
| Wider contribution | Production observation: queue wait time per priority class, with starvation checked separately | Causal attribution without a comparison |

**Questions that would change this model:**
1. Does the real queue promise stable ties? If not, UV2 and the reproducibility link go away.
2. Is it shared across threads?
3. Does the scheduler need update or cancel operations?
4. What n range and latency budget does the scheduler actually have?
5. Is anything other than the scheduler consuming the queue? If so, its value could reach further than described here.

## 5. Review and limits

- I reviewed this myself in the same session, from the scheduler's, the queue provider's and the delivery perspectives. There was no independent audit.
- There was no source code, specification, owner direction or usage evidence to work from, so this doesn't describe the real component.
- The model needs revisiting when the actual queue or scheduler code is available, when the concurrency model is known, or when someone proposes a fairness or timeliness claim.

**Next step:** point me at the queue and scheduler code, or paste their interfaces. I'll check UV1–UV7 against what's actually implemented, mark which are real, missing or contradicted, and save the model wherever you keep design docs.
