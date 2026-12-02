**Short answer: no, not as described.** Two services that each fail over based on the other's health signal is a circular trust: A trusts B and B trusts A. Nothing in that loop decides who is right when the signals disagree or are missing. Each service can be correct on its own and the pair can still fail. I haven't seen either service's actual contract, so this checks the pattern, not your specific systems.

## Can they be relied on together?

**Not as stated. It can hold under the conditions listed further down.**

A pair that trusts each other's health needs two more things to be reliable:
1. **A starting rule:** who is primary at boot, and who wins a tie.
2. **A shared argument for the case where the health signal itself is wrong, late or missing.**

As described, neither exists.

## How the pair fails even when each service works

| # | Situation | What goes wrong |
|---|---|---|
| 1 | **Network split.** Both services are healthy but can't reach each other. | Each sees the other as down and takes over. Now two primaries write at once (split-brain), causing duplicate effects and data that diverges. |
| 2 | **The health check breaks, not the peer.** A probe times out, DNS fails, or a certificate expires. | "I can't see my peer" is treated as "my peer is down", which is a false failover. |
| 3 | **Shared dependency fails.** Both use the same database, network zone or config push. | Both report unhealthy, so neither takes over. Or both stay "healthy" while neither can serve. Having two copies only helps if they fail independently. |
| 4 | **Partial ("gray") failure.** A service passes its health check but can't serve real traffic, e.g. its process is up but its database pool is exhausted. | No failover happens, because "healthy" doesn't mean "able to serve". |
| 5 | **Flapping.** The signal is borderline and there's no delay or threshold before switching. | The primary role bounces back and forth, and each switch costs a cutover. |
| 6 | **Stale signal.** A delayed heartbeat looks fine. | A takes over while B is still finishing in-flight work, so both act on the same requests. |
| 7 | **Both fail over at once.** Both detect trouble together. | Each hands off to the other, and nobody ends up serving. |

## What has to be added to make it reliable

These belong to the pairing, not to either service alone:

- **A third-party referee:** a witness, a quorum (e.g. etcd, ZooKeeper or Consul) or a lease service. It decides who is primary, so the two services never decide by watching each other.
- **Fencing:** a lease with a version number (fencing token) that downstream systems check. A demoted primary that doesn't know it's been demoted then can't write. Without this, failure 1 corrupts data.
- **A defined health signal:** it must mean "can serve the work I depend on", with a stated maximum age and a specified meaning for "no signal".
- **Independent failure:** separate zones and separate dependencies, or the known shared dependencies written down, with a stated behaviour when one fails.
- **Delay and thresholds before switching,** plus a tie-break rule and a stated starting state.
- **A recovery path:** how the old primary comes back, and how the two reconcile after a split-brain.

## What each service's own spec is missing

These gaps sit in each service's own spec, not in the pairing:
- **Each service's spec** should state what its health endpoint actually guarantees, how often it's updated, and what happens when the signal is missing.
- **Each service's spec** should say what it does when it loses contact with its peer, and it must not be "take over without fencing".

## Evidence that would justify relying on the pair

- A partition test showing at most one service accepts writes.
- Fault injection for each scenario in the table, especially 2, 3 and 4.
- A list of dependencies showing the two don't share a single point of failure.
- Measured detection and failover times against your recovery targets.

If you send me the two services' contracts or code, with their versions, I can check this specific pair instead of the general pattern. Once the gaps above are fixed, a readiness check can judge it for a named use.
