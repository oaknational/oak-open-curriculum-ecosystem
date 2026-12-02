**Not as described.** "A trusts B's health signal and B trusts A's" is a circular dependency with no starting point, so it gives no basis for trusting failover. With only what you've told me, the honest status is **undecidable, and it fails by default**. It can be made to hold, but only by adding things from outside the pair (listed in section 4).

I haven't seen either service's contract or revision, and the working directory has no material on them. Everything below is the seam analysis built from your one-sentence description. Every point where a contract would have to say something is marked as a gap, not filled in by guessing.

## 1. The connection between the two services

| Field | Content |
|---|---|
| Relation | Each depends on the other, both ways. Each one's health signal is what the other uses as permission to take over. |
| Endpoints | Service A and Service B. **Revisions and contract sources: not supplied.** |
| What relies on it | When the peer reports unhealthy, or reports nothing, this service takes over, and it does so before clients are harmed. |
| What A provides | A health signal. Not stated: what "healthy" means, how often it's sent, how old it can be, and how it reports its own failure. **Gap.** |
| What B assumes | That a missing or bad signal from A means A has stopped serving. That assumption isn't written down anywhere. **Gap.** |
| Same in reverse | Same gaps in the other direction. |
| Who decides | Each service effectively hands the other the decision to fail over. Neither the scope nor any tie-breaking authority is stated. **Gap.** |
| Failure and recovery | Not stated for either side. **Gap.** |
| Evidence | None supplied. |
| Things that should prompt a recheck | Either service's revision, the network layout, health-check thresholds, a change to deployment or hosting zone, or a change in what clients rely on. |

## 2. Does it hold?

Failover needs one thing to be true: **"no signal from the peer" means "the peer isn't serving"**. Nothing in a symmetric design makes that true:

- **Liveness and reachability get confused.** Silence can mean the peer is down, the link is down, or the observer itself is degraded. Neither side can tell which from its own vantage point.
- **The circle has no starting point.** Each side's correctness relies on the other's signal being correct, so there's no justified state to reason from.
- **Failures can be correlated.** If both services share a network, zone, DNS, configuration push or dependency, one fault takes out both signals and both services at once. Comparing the two services pairwise won't reveal that shared bottleneck.

## 3. Cases where each service behaves correctly and the pair still fails

1. **Split brain.** The link between them drops. Both are healthy and both see silence, so both take over. You get two primaries, duplicate writes and diverging state.
2. **Each fails the other.** A slow GC pause or overload makes A miss heartbeats, so B takes over. B's added load then makes it miss heartbeats, so A takes back over. This flapping repeats.
3. **A "healthy" signal from a broken service.** A's health endpoint is a liveness check that returns 200 while A's database pool is exhausted. B never fails over and clients are stuck.
4. **Shared fault.** Both run in one zone that loses connectivity. Neither can take over, and nothing outside the pair notices.
5. **Incompatible versions.** A is upgraded and changes its health check's meaning or timeout. B, still on the old revision, misreads it. This version pair was never tested together.
6. **Recovery collision.** A comes back, sees B as primary, and also reads its own stale state as primary. Without fencing, both write.

Each of these follows directly from the design as described.

## 4. What it would take to make it hold

These are obligations that belong to the services or to a component you'd add. They are not things the connection between them can supply.

- **A tie-breaker outside the pair:** a quorum, a witness or arbiter, or a lease from a consensus store. This is the missing starting point.
- **Fencing:** epoch or term numbers, or STONITH, so that a former primary's writes are rejected and split brain can't cause damage.
- **Health signals that mean something:** readiness that reflects ability to serve, with defined staleness and timeouts. Also a rule that "can't reach the peer" is never treated as "the peer is dead."
- **Damping:** hysteresis or a minimum time in a role, to stop the flapping in case 2.
- **An independence argument:** a list of the shared failure domains, plus monitoring from outside the pair.
- **Evidence:** fault-injection tests for partition, slowness, a check that returns 200 while broken, a zone outage and mixed versions. Each test should show exactly one primary and bounded failover time.

## 5. Next steps

- **Each service's owner** needs to state their service's guarantees: what its health signal means, its timing, and its behaviour on failure and recovery. That's a job for the specification write mode, one service at a time.
- **Whoever owns the failover decision** needs to name the tie-breaker and the fencing mechanism. Today that role belongs to nobody.
- Once those contracts exist at fixed revisions, I can rerun this analysis against them. Deciding whether it's **ready to rely on for a particular use** (say, an RTO target or a write-consistency promise) is a separate assessment step.

If you share the two services' health-check and failover configs or docs, I can test those specific gaps against them.
