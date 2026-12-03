I can't run this audit yet because there's nothing to audit. The working directory is empty, and your message doesn't include the claimed user outcome or the service-level evidence. I won't make up either one, so please send:

1. **The claim:** the user outcome as it's stated, e.g. "users complete checkout faster", and the decision or reliance it's meant to support (a launch, a report, an OKR).
2. **The evidence:** what was measured at service level and how. Examples are latency or error SLOs, request success rates, throughput, funnel events, or synthetic probes. Include the time window, population or traffic slice, and where the data came from.
3. **The link, if anyone has written it down:** why someone believes the service metric means users got the outcome.

Pasted text, file paths or a doc link are all fine.

## What I'll check once I have it

The gap between the two levels is one claim, which I'll call the bridge: "service-level result X means users experienced Y". I'll test it on these points:

- **Construct:** whether the service metric actually measures the outcome users care about. For example, HTTP 200s can include empty or wrong responses, and a fast p50 can hide slow p99 tails.
- **Unit and aggregation:** whether a per-request result really holds per user or per task. One user's journey makes many requests, retries can inflate the success rate, and averages can hide a subgroup that is failing badly.
- **Coverage and selection:** which users, devices, regions, clients and paths the evidence never sees. That includes client-side failures, abandoned sessions, and users who never reach the service at all.
- **Mechanism:** whether there's a believable path from the service change to the user outcome, and whether another cause explains it as well, such as seasonality, a concurrent release, or a change in the mix of users.
- **Time horizon:** whether a short-term service signal stands in for a lasting user outcome.
- **Independence:** whether the "corroborating" sources are really the same telemetry pipeline counted twice.
- **Counterexamples:** realistic cases where the service is green but users still fail, and which inexpensive check could settle each one. Examples are a user-side probe, session replay sampling, task-success instrumentation, or support-ticket correlation.

The result will be one of `pass`, `qualified`, `reopen`, `block` or `inconclusive`, with the evidence, severity and cheapest fix for each finding. It will also list what would need monitoring to confirm the outcome in practice.

## Independence

If I run the audit in this conversation, it counts as a review by the same reviewer. That's fine for a first pass, but it isn't independent assurance. If you need independent assurance, I can hand the audit to a separate agent that sees only the claim and the evidence, not my reasoning.

The audit is **inconclusive** for now because there's no target to review.
