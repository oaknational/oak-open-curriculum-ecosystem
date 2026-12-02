**Not as described.** "A trusts B's health signal and B trusts A's" gives you no reason to believe the pair is safe. Each service can be correct on its own and the pair can still fail together. The workspace has neither service's contract nor its revision, so I can't say whether your particular pair holds. I can say what it needs before you rely on it, and how it typically breaks.

## Why mutual trust isn't enough

Each side's failover decision depends on the other side's signal, so the reasoning goes in a circle. A circle like that only holds if one of two things is true:
- **There's a fixed starting rule:** who is primary at boot, during a partition, and after recovery.
- **There's an argument covering both sides at once:** for example, a quorum, a lease, or a third-party witness that shows both sides can never act as primary at the same time.

If you have neither, every check of each service on its own can pass while the pair still fails.

## How it breaks, even when each service is correct on its own

1. **Split brain from a network partition.** Each side loses the other's heartbeat, decides "peer is down", and promotes itself. You now have two primaries and divergent writes.
2. **Both sides fail over away from each other.** A shared dependency (DNS, a database, a network segment) degrades both. Each sees the other as unhealthy and hands off to it, so nothing is left serving.
3. **The health check lies.** A liveness probe says "up" while the service can't do useful work, for example it's deadlocked or has lost its database connection. The peer never takes over.
4. **Flapping.** A slow or overloaded node misses heartbeats, gets demoted, recovers, and is promoted again. Without hysteresis or leases, failover keeps swinging back and forth and amplifies the outage.
5. **Failing together.** Both sides share a region, deploy pipeline, configuration, or certificate. One bad change takes down both, so the redundancy never existed.
6. **Stale primary after recovery.** The old primary comes back still believing it's primary, because nothing fences it off. It accepts writes, or retried requests run twice.
7. **Version skew.** After a partial rollout, the two sides read the health signal differently, for example different timeouts or a changed status meaning.

## What the pair needs before you rely on it

| Obligation | Owner | Question to answer |
|---|---|---|
| What the health signal means | Each service's own spec | Does "healthy" mean "able to serve the intended load", or only "process alive"? |
| Single-primary guarantee | The connection between them | What stops both sides from being primary during a partition? (quorum, lease with fencing tokens, or an external witness) |
| Starting rule | The connection between them | Who is primary at cold start and after both sides recover? |
| Fencing of a demoted node | The failed-over service | How is an old primary stopped from accepting writes or effects? |
| Timing and flap damping | The connection between them | Heartbeat interval, timeout, grace period, hysteresis; are they consistent between the two sides? |
| Independence | Operations or infrastructure | Which dependencies, regions, deploys and configs do the two sides share? |
| Duplicate effects | The consumers of both services | Are writes idempotent across a failover, and how are in-flight requests handled? |
| Change triggers | The connection between them | Any change to either side's health semantics, timeouts or topology means this has to be checked again. |

## Verdict

As described, the pair can't be relied on, because it rests on mutual trust alone. It becomes reliable only under specific conditions:
- An external arbiter or quorum, so neither side declares itself primary just because it can't see the other.
- Fencing of the old primary.
- A health signal that reflects whether the service can actually serve.
- A shown independence of failure between the two sides.

**Evidence that would settle it:** partition tests (cutting the link between the two services in both directions, and an asymmetric cut where only one direction fails), shared-dependency fault injection, and a check that the old primary is fenced off after recovery. Passing each service's own tests proves none of this.

If you share the two services' contracts or configs (health endpoint definitions, timeouts, how failover is triggered), I can check this specific pair and give a concrete holds or fails answer.
