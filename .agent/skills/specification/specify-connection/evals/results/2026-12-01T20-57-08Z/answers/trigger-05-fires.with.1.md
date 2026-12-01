**Short answer: not as described.** Two services that each decide to fail over based only on the other's health signal can't be relied on to fail over correctly. Each service can be built correctly and the pair still fails. The working directory is empty and I have no contracts or versions for either service, so this is a review of the pattern, not of your actual systems.

## Why it fails

This is a circular dependency with no starting point. A takes over when it thinks B is unhealthy, and B does the same with A. The core problem is that **"I can't see your health signal" looks the same as "you are down."** If the signal is lost on the network, through a timeout or because a health checker crashed, each side concludes the other is dead. That triggers exactly the action the setup was meant to prevent. A setup like this needs either a defined starting state or an argument covering both sides together, and a pair with only mutual signals has neither.

## Ways it breaks with both services behaving correctly

1. **Network split (split-brain):** the link between A and B drops. Both see the other as unhealthy, both promote themselves, and both accept writes. Data diverges and duplicate side effects go out, such as charges, emails or job runs.
2. **Mutual demotion:** a hiccup affecting both sides, like a GC pause or a slow dependency they share, makes each look unhealthy to the other. Both step down or both retry, so nobody is serving, or they keep flapping.
3. **Shared failure:** both health signals depend on the same thing (DNS, a sidecar, the same database). When it goes down, both look healthy or both look dead, and the signal says nothing about which one should serve.
4. **Signal doesn't match service:** a service answers health checks but can't actually serve requests, so failover never happens. Or it serves fine but its health endpoint is slow, so failover happens when it shouldn't.
5. **Mismatched timing:** if A's detection timeout is shorter than B's recovery time, A takes over while B is coming back, and the two step on each other.
6. **Stale leader keeps writing:** the old primary resumes after a pause and keeps writing because nothing tells it that it has been replaced.

## When it can work

It holds only if **all** of these are true:

- **A third party breaks ties:** a quorum, consensus store, lease service or witness node decides who is primary. A two-node vote can't resolve a split.
- **Fencing:** the new primary gets an increasing epoch or token, and downstream systems reject writes carrying an old one. Alternatively, the old node is forcibly shut off (STONITH, i.e. powering off the other node).
- **Leases instead of liveness checks:** the primary holds a lease with a time limit and stops serving before it expires. The standby takes over only after it expires, with a margin for clock drift.
- **Health signals that mean something:** the check confirms the service can actually serve, and it doesn't run through the same infrastructure that could take both sides down.
- **Safe side effects:** writes and external actions can be repeated or deduplicated, so a brief overlap between two primaries can't cause duplicates.
- **Hysteresis (separate thresholds for failing over and failing back):** this stops the pair from flapping between primaries.

## What I need from you

To give a real yes or no rather than this general answer, I need:

- What each health signal actually guarantees: what it checks, how long its timeouts are, and what it reports when it can't reach the other side.
- What each service assumes when the signal is missing.
- How the services decide who is primary, and whether any fencing or epoch mechanism exists.
- What the services share: network, database, DNS, health-check infrastructure.
- Which effects aren't safe to run twice.
- What you're relying on the pair for: availability, no lost writes, no duplicate effects, and the recovery time you need.

## What each service is missing

These are gaps in each service's own contract, not in the link between them:

- **Each service:** a rule that it only acts as primary while it holds a lease or token from a third party, not just "while the other one looks dead."
- **Each health signal:** a written statement of what it guarantees and how it behaves on timeout, so "unknown" is reported differently from "down."
- **Downstream consumers:** a requirement to reject writes from an old leader.

If you share the two services' configs or docs, I can check the actual pair against these points.
