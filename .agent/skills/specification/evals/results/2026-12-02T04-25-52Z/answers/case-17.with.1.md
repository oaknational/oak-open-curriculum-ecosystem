I've rewritten the specification as revision 3 below. The three gaps are now written as obligations, and the evidence section is now a plan. It can't yet pass assessment, though, for two reasons:

- **The new evidence doesn't exist yet.** The only evidence on record is "the unit tests pass", and the assessment already found those tests don't cover the window boundary or store failure. Revision 3 says what tests would cover them and marks each as not run. Marking them as passed would be inventing results.
- **One gap needs a decision, not wording.** When the store holding attempt counts is down, the component can either refuse logins or allow them. Refusing keeps the protection but means a store outage stops every login. Allowing keeps logins working but removes the protection during the outage. This is a security trade-off for whoever owns login security. I've written in a proposed choice and marked it as needing their approval.

---

## LT-1 · Login throttling · revision 3 (repair of rev 2) · status: proposed

**Purpose:** Limit password guessing against one account while letting its real owner back in after a set time.
**Who relies on it:** the login service. **Affected people:** account holders, who could be locked out by an attacker or by an outage.
**Excluded:** throttling by IP address or across many accounts; account recovery; MFA.

**Definitions**
- **Account key:** the account identifier after the login service's normalisation (e.g. case-folding). Attempts against accounts that don't exist are keyed the same way and throttled the same way.
- **Failed attempt:** a credential check that ran and rejected the credentials. Refused attempts (O2), and attempts refused because the store was down (O4), are not failed attempts and are not counted.
- **Throttle clock:** the clock of the attempt-count store, read in the same atomic operation that records the attempt. Application servers' clocks are never used for window or lockout arithmetic.

**Obligations**

| ID | Obligation |
|---|---|
| O1 (counting window) | A lockout starts when a failed attempt is recorded at time *t* and at least 5 failed attempts for that account key, including this one, have throttle-clock times in the half-open interval (*t* − 10 min, *t*]. A failure exactly 10:00.000 old is not counted. The window slides; it is not a fixed bucket. |
| O2 (refusal) | During a lockout, which runs over [*t*, *t* + 15 min), every attempt for that account key is refused without checking credentials. The response doesn't say whether the credentials were right. Refused attempts don't extend the lockout. |
| O3 (reset) | A successful login clears that account key's failed-attempt record. At *t* + 15 min the lockout ends. Failures from before the lockout still count toward O1 until they are 10 minutes old. *(Wording choice; confirm with the owner.)* |
| O4 (store unavailable) **[decision needed]** | If the store can't be read or written within 200 ms *(proposed limit)*, the component must **refuse** the attempt (fail closed). It returns a "temporarily unavailable" response that is distinct from a lockout and doesn't check credentials. It emits a store-unavailable signal (metric and alert) within 1 min. Once the store answers again, normal behaviour resumes with no manual step. Attempts during the outage are not counted. **Alternative:** fail open, with a local in-memory counter per application server. That keeps logins working but weakens the per-account guarantee when there are N servers. The security owner must choose one, and record the expected outage frequency and duration. |
| O5 (concurrency) | Concurrent failed attempts for one account key must each be counted exactly once, so recording and evaluating an attempt is atomic. The 6th of any set of simultaneous failures is refused. |

**Deliberately unspecified:** how the store is implemented, and the wording of user-facing messages.

**Linked component:** the attempt-count store. O1, O4 and O5 depend on it offering atomic increment-and-read, a server-side clock and a timeout. Before operational reliance, hand this link to the connect mode with both components' revisions.

**Evidence plan** (all status **not yet run**; the expected values come from this text, not from the code)

| Claim | Method | Expected result | Status |
|---|---|---|---|
| O1 window edge | Unit test with an injected throttle clock. Five failures with the first at 0 and the fifth at 9:59.999, then repeated with the fifth at 10:00.000. | Locked; not locked | Not run |
| O2 lockout edge | Injected clock: attempts at *t* + 14:59.999 and *t* + 15:00.000 | Refused without credential check; admitted to check | Not run |
| O2/O3 non-extension and reset | Refused attempts during a lockout; a success after 4 failures | Lockout end unchanged; count cleared | Not run |
| O4 store failure | Fault injection for timeout, connection refused and write failure, at unit level and against the real store in staging | Proposed choice: refused with the distinct response, no credential check, signal raised, automatic recovery | Not run; blocked on the O4 decision |
| Clock source | Integration test against the real store with application servers' clocks skewed ±5 min | Results identical to the unskewed run | Not run |
| O5 concurrency | 20 parallel failures against the real store, repeated 100 times | Exactly 5 checked, the rest refused, every time | Not run |
| Operational reliability | Staging soak at representative login load, including a store outage drill | Latency within the O4 bound; alert fires within 1 min | Not run |

The existing unit tests stay as evidence of the basic counting behaviour only.

**Unresolved items:**
- The O4 fail mode and the 200 ms timeout **block** operational reliance until the security owner decides.
- The O3 wording needs the owner's confirmation.
- The link to the store is not yet analysed.

**When to revisit:** a change to the store, the clock source, the thresholds, or the O4 decision.

---

**What changed from revision 2:**
- Kept: the 5 / 10 min / 15 min rule, now pinned down as O1 and O2.
- Added: O3, O4 and O5, the definitions (including the clock), and the store link.
- Replaced: "the unit tests pass" with the evidence plan.

**Next steps:**
1. The security owner decides O4.
2. Run the planned tests.
3. Analyse the link to the store.
4. Have revision 3 assessed for operational reliance as a new assessment. Revision 2's assessment doesn't carry over to it.
