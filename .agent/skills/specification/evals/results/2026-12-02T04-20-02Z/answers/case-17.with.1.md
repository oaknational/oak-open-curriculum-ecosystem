I can write revision 3 and fix all three findings in the text. I can't make it pass assessment yet, for two reasons:

1. **What happens when the store is down is a policy choice, and it isn't mine to make.** If the throttle refuses logins while the store is down, a store outage locks every user out. If it lets logins through, there is no brute-force protection for as long as the outage lasts. The owner of the login service's security policy has to pick. I've written the options and a recommendation, and marked the obligation as blocking until someone decides.
2. **Unit tests can't support operational reliance, and the new tests don't exist yet.** For this use the evidence has to include tests against a real store and a test of the store failing. I've rewritten the evidence section as a plan with each item marked "not yet produced". Writing "evidence: passes" before anything has run would be the same problem the assessment flagged.

---

## Login throttling: specification, revision 3 (draft, revises rev 2)

**Subject:** The login-throttling component. **Intended use:** operational reliance in production. **Depends on:** the attempt-count store (the database holding failed-attempt records) and the authentication service that calls the throttle.

### Terms
- **Failed attempt:** an attempt for an existing account identifier that the authentication service rejects for bad credentials. The throttle's own refusals (T-3) are not failed attempts.
- **Throttle clock:** the store's server time in UTC. Timestamps sent by the client, and the local clocks of individual app instances, are never used.
- **Window:** for an attempt at time *t*, the failed attempts with timestamps in the half-open interval (*t* − 600 s, *t*]. It slides rather than resetting on fixed ten-minute blocks.

### Cases
- **Success:** 4 failed attempts, then a correct password inside the window. Access is granted.
- **Lockout:** 5 failures within the window. The 6th attempt is refused even with the correct password, until 15 minutes after the 5th failure.
- **Boundary:** failure 1 at 00:00, failures 2–5 by 09:59, attempt 6 at 10:00.000. Failure 1 is out of the window, so only 4 count and the attempt is evaluated normally. If attempt 6 comes at 09:59.999, the account is locked.
- **Clock skew:** app instances disagree by 30 s. Results don't change, because only the throttle clock is used.
- **Store unavailable:** the throttle can't read or write attempt records. Behaviour is set by T-5.

### Obligations
- **T-1** The throttle must record each failed attempt with a throttle-clock timestamp before the authentication service returns its response.
- **T-2** When an attempt arrives and there are ≥ 5 failed attempts in its window, the account is locked. The lockout runs from the 5th failure's timestamp until 900 s later.
- **T-3** While an account is locked, the throttle must refuse every attempt for it without checking the credentials. The refusal must look the same whether or not the password was correct.
- **T-4** Throttle state for one account must not affect any other account.
- **T-5 (blocking until decided, owner: security policy owner).** When the store can't be read or written within [timeout, to be set], the throttle must do one of the following:
  - **(A) Refuse all attempts.** Brute force stays impossible, but every user is locked out during the outage.
  - **(B) Allow attempts unthrottled.** Logins stay available, but there is no brute-force protection during the outage.
  - **(C) Recommended: fall back to a counter held in each app instance's memory, using the same rule.** The weaker guarantee has to be stated: at most 5 × *N* failures per window, where *N* is the number of instances. If that counter fails too, refuse.

  Whichever option is chosen must also: alert operators within [*x*] seconds of the store becoming unavailable, log each attempt it decided without the store, and never grant an attempt for an account it already knows is locked.
- **T-6** If the throttle clock is unavailable, treat it as a store failure under T-5.

### Not specified (do not rely on)
- Lockouts by IP address or across multiple accounts.
- Attempts for account identifiers that don't exist.
- Whether a successful login resets the failure count. **Open question:** the owner should decide. It changes the outcome when someone fails 4 times, succeeds, then fails again.

### Evidence plan (status: none produced for rev 3)
| Claim | Method | Status |
|---|---|---|
| T-1–T-4 logic, including the boundary at 599.999 s, 600.000 s and 600.001 s, and the 900 s expiry | Unit tests with an injected clock. Expected results are taken from the cases above, not from the code | Not yet written |
| Clock rule (T-1, T-6) | Integration test against the real store with app-instance clocks deliberately skewed | Not yet written |
| T-5 failure behaviour | Fault-injection test against a real store (outage, timeout, partition) that checks the chosen behaviour, the alert and the log | Blocked on the T-5 decision |
| Concurrent counting | Load test: parallel failures for one account across several instances, showing no lost increments | Not yet written |
| Operational reliability | Observation in staging or production of lockout rate, store error rate and alerts, over a stated period | Not yet planned |

Each result should be recorded with the code revision, the store version, the conditions, the date and the reviewer.

---

**What changed from rev 2:**
- Kept the 5-failures / 10-minute / 15-minute rule and made it precise in T-2.
- Added a defined throttle clock and a sliding window with exact boundaries.
- Added T-3 to T-6.
- Replaced the evidence line "the unit tests pass" with the evidence plan.

**Before it can be assessed:**
- The policy owner decides T-5 and whether a successful login resets the count.
- The rows in the evidence plan are carried out and their results recorded.

The store is a separate system the throttle depends on, so it's worth checking whether its timeout and consistency guarantees can actually support T-1 and T-5. After that, rev 3 can go back to assessment for operational reliance.
