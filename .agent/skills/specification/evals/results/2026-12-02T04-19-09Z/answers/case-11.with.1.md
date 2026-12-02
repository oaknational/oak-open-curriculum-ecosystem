I've written a draft spec for the billing component below. The repository is empty, so there was no existing schema, code or note to work from. Because there is no consumer either, I've separated two kinds of statement. **Invariants** I propose adopting now: they hold whoever calls the component. **Interface shapes** (exact inputs and outputs) are only proposals, because nobody has yet said what they need to send or receive.

---

## BILL-001 · rev 0.1 · software component · **Proposal (not adopted)**

**Purpose:** take priced, billable activity for an account over a period and produce invoices that are correct, repeatable and auditable.

**Boundary (my assumption, which you need to confirm):**
- **In scope:** working out charges (rating), producing invoices, issuing credit notes.
- **Out of scope:** taking payment, calculating tax, dunning (chasing overdue payments), managing the price catalogue and metering usage. Each of these becomes a seam (a connection point to another component), listed further down.

**Consumers:** none named yet. This is the main limitation of this revision (see U1).

### Concrete cases (the vocabulary is tested against these)

1. **Success:** account `A42`, period 2026-11-01 to 2026-12-01 (the start is included, the end is not), plan `pro` at 2000 minor units per month, 1,250 API calls at 1 minor unit each over a 1,000 allowance. The result is invoice `INV-…` with two lines: 2000 + 250 = 2250 EUR minor units, status `issued`.
2. **Retry:** the same request arrives again with the same idempotency key. It returns the same invoice, and no second invoice is created.
3. **Invalid input:** a usage record in USD for an account billed in EUR. The whole request is rejected with `CURRENCY_MISMATCH` and nothing is persisted.
4. **Stale dependency:** the price for `pro` can't be resolved at the period's effective date. The request is rejected with `PRICE_UNRESOLVED`. The component never falls back to the current price.
5. **Correction:** usage arrives late for a period that's already invoiced. The issued invoice is never edited. A credit note or an adjustment invoice references it instead.
6. **Partial failure:** the process crashes halfway through generating an invoice. Afterwards there is either no invoice or one complete invoice. A partly written invoice is never visible.

### Inputs (design proposal; shape not fixed)

| Input | Content | Required properties |
|---|---|---|
| `BillingRequest` | account id, billing period `[start, end)` in UTC, idempotency key | key required; `start < end` |
| Billable items | subscription lines and/or usage records (id, quantity, unit, timestamp) | each record has a stable id; quantity is a non-negative decimal |
| Price resolution | a price for each item, effective at a given time | supplied by the price catalogue (seam S1) |
| Account billing currency | ISO 4217 code | one currency per invoice |

### Outputs (design proposal)

- **`Invoice`:** id, account, period, currency, lines, each line's source item ids, subtotal and total in **integer minor units**, status (`draft` → `issued` → `void`), and the price version used for each line.
- **`CreditNote`:** references one issued invoice and credits no more than that invoice's remaining uncredited total.
- **Errors:** a typed result rather than an exception string (see below).

### Errors (adopt now)

Every error must be typed, machine-readable and side-effect free: when the component rejects a request, it persists nothing.

| Code | Condition | Retryable |
|---|---|---|
| `INVALID_PERIOD` | `start ≥ end`, or the period overlaps one already invoiced for the account | no |
| `CURRENCY_MISMATCH` | an item's currency ≠ the account's billing currency | no |
| `PRICE_UNRESOLVED` | no price effective for an item at its timestamp | after the catalogue is fixed |
| `DUPLICATE_ITEM` | the same item id appears twice, or was already billed | no |
| `IDEMPOTENCY_CONFLICT` | a key that was already used, sent with a different payload | no |
| `CREDIT_EXCEEDS_INVOICE` | the credit would exceed the remaining creditable amount | no |
| `DEPENDENCY_UNAVAILABLE` | catalogue or store unreachable | yes |

### Invariants (proposed obligations; adopt now)

- **I1. Exact money.** The component must represent every amount as an integer number of minor units together with a currency. It must never use binary floating point. Rounding happens once per line and follows a stated rule (default: half-even, i.e. ties go to the even digit; open item U3).
- **I2. Arithmetic closes.** For every invoice, the sum of the line amounts equals the subtotal, and subtotal plus adjustments equals the total.
- **I3. Each item is billed at most once.** Across all issued invoices, a source item id appears on at most one line.
- **I4. Idempotency.** Under any number of retries with the same key and payload, the component must produce exactly one invoice. The same key with a different payload must give `IDEMPOTENCY_CONFLICT`.
- **I5. Determinism.** The same inputs and price versions produce byte-identical invoice content. The current time, random values and the environment have no effect on amounts.
- **I6. Issued invoices are immutable.** Once an invoice is `issued`, its lines and amounts never change. Corrections go through a credit note or a new invoice. The status can only move forward.
- **I7. Atomicity.** An invoice is persisted completely or not at all (case 6).
- **I8. Traceability.** Every line can be traced back to its source item ids and the price version used.
- **I9. No silent fallback.** Missing or ambiguous data produces an error. A zero amount, a default price or an assumed currency is never substituted.

### Deliberately left open (no consumer may rely on these yet)

- invoice number format
- how lines are ordered
- whether the component is synchronous or asynchronous
- transport (library, HTTP or events)
- whether invoices are produced on a schedule or on request

### Seams (each to be specified in the connect mode once the other side exists)

| Seam | Other side |
|---|---|
| S1 | price catalogue: versioned prices, effective dating |
| S2 | usage metering: record ids, deduplication, how late records are handled |
| S3 | tax calculation |
| S4 | payment capture: invoice → charge |
| S5 | the future consumer(s) |

### Unknowns and how each is treated

| # | Unknown | Treatment |
|---|---|---|
| U1 | Who the consumer is, and what they actually need to send and receive | **Blocks** fixing the input and output shapes, and blocks readiness for implementation. The invariants do not depend on it. |
| U2 | Whether billing includes payment capture or tax | **Blocks** freezing the boundary. My default is that both are excluded. |
| U3 | Rounding rule and allocation of remainders across lines | **Bounded investigation**: needs a finance or legal decision per jurisdiction. Default half-even, per line. |
| U4 | Proration on mid-period plan changes | **Bounded investigation.** Out of rev 0.1, so a plan change mid-period is rejected until this is decided. |
| U5 | Multiple currencies per account | **Accepted residual**, provided an owner signs off: one currency per account in v1. |
| U6 | Who has authority to adopt this spec | **Not named yet.** Someone needs to own it. |

### Evidence plan

- **I1, I2, I3, I5:** property-based tests with random items and prices. The expected totals are worked out by an independent reference calculation, not by the code under test.
- **I4, I7:** fault-injection tests that crash the process mid-write, plus concurrent retry tests.
- **I6:** a store-level constraint, plus a test that tries to modify an issued invoice.
- **Current evidence status:** none. Nothing has been implemented.

### Readiness

This revision is ready for **discussion** and for agreeing the invariants. It is **not** ready for implementing a public interface: U1 and U2 block that.

---

**Next steps:**
1. Tell me what "billing" covers for you (U2). In particular, does it include taking payment and calculating tax?
2. Tell me who owns the spec (U6).
3. When a consumer appears, connect its needs to S5.

If you'd like this kept in the repo, I can save it, for example as `docs/specs/BILL-001.md`.
