**Not on its own.** Two nodes that decide failover only by watching each other can't tell "my peer is down" apart from "I can't reach my peer." When they guess wrong, you get one of two failures:

- **Split brain.** A network partition cuts the link but both services are fine. Each sees the other as dead and promotes itself. Now there are two primaries, which means diverging writes, duplicate side effects, and corrupted state.
- **Mutual standoff, or flapping.** Each one defers to the other's signal. Both step down, or they keep handing the primary role back and forth as the signal flickers.

This isn't a tuning problem. With two parties and an unreliable link, no timeout setting removes the ambiguity. It's the same limit as the Two Generals problem.

**Why the health signal can't carry this weight**

- **It reports a path, not the peer.** A failed check means "this probe, over this route, at this moment, didn't get a good answer." That's weaker than "the peer is unhealthy."
- **It's circular.** A's view of B depends on A being healthy, and the reverse. A sick node, like one under GC pauses, a full disk or clock skew, can wrongly declare a healthy peer dead.
- **Failures are often shared.** Both nodes usually sit on the same network, DNS, config pushes, deploys and dependencies. One cause can make them fail together, or make each think the other failed.
- **"Healthy" may not mean able to serve.** A liveness endpoint can return 200 while the real work path is broken. A node can also get promoted while its data is stale.

**What makes a pair dependable**

1. **A third voter.** Add a witness or arbiter, or use quorum through etcd, ZooKeeper, Consul or a cloud lease. Taking over then requires a majority, so an isolated node can't promote itself.
2. **Fencing.** The old primary must be stopped from acting, not just assumed dead. Use monotonic fencing tokens or epochs that downstream systems check, or STONITH, or storage-level locks.
3. **Leases with bounded time.** A primary keeps its role only while its lease is current, and it steps down by itself when it can't renew. Lease timing must allow for the worst clock drift and pause you expect.
4. **Health checks that measure the real job.** Check the actual work path and data freshness, and require several consecutive failures. Use hysteresis and dampening so the role doesn't flap.
5. **A rule for when it can't decide.** Say explicitly whether a node that can't reach quorum keeps serving or stops. Favouring availability or consistency is a conscious choice, not an accident.
6. **Evidence, not argument.** Inject faults to prove it: partition the link in one direction and both, pause a node (SIGSTOP), skew a clock, cut a node off from shared dependencies, kill the arbiter. Confirm you never get two primaries, and measure how long failover takes.

**Questions to ask about your setup**

- What happens if the link between them breaks but both stay up?
- Can both ever believe they're primary at once? What stops the stale one from writing?
- Does anything other than the two of them get a vote?
- Have you tested a partition and a paused process, or only clean crashes?

If the answers are "both promote," "yes," "no," and "only crashes," the pair can't be relied on for failover. If you share the design, config or code, I can go through it against these failure modes.
