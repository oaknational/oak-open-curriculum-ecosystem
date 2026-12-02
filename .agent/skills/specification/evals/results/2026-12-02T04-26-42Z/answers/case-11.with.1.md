I checked the working directory and it's empty: no code, schema or notes about billing. So everything below is a **proposal**, not a set of agreed requirements. With no consumer yet, nobody depends on these inputs and outputs. They are design choices, and the right time to settle them is when a real consumer appears. The invariants are different: they come from what billing is (money, idempotency, auditability), so they hold whoever ends up calling the component.

---

## BILL-001 · rev 0.1 · Billing component · Status: proposed (for discussion)

**Purpose:** Turn usage and pricing for a customer and billing period into a correct, fixed, auditable invoice.
**Consumers:** None yet (see U1). **Affected parties:** the customers being billed, finance and the auditor.

**Scope (my choice, please confirm):**
- **In:** working out charges, producing invoices, corrections through credit notes, and an append-only billing record.
- **Out:** collecting payment (left to a payment provider), deciding prices (supplied by the pricing source), dunning, and how invoices are presented to customers.

### Worked cases (written first, to test the terms)

- **Success:** Customer C, plan P (10.00 EUR/month + 0.02 EUR per API call), period 2026-11. 1,500 calls. The component issues invoice INV-2026-000123 with two lines, 1000 + 3000 = 4000 minor units, EUR, status `issued`.
- **Same request again** (same idempotency key, same payload): the component returns INV-2026-000123 unchanged and creates no new invoice.
- **Same key, different payload:** rejected with `IDEMPOTENCY_CONFLICT`.
- **Usage arrives late** for 2026-11 after the invoice was issued: the issued invoice is never edited. An adjustment goes onto a later document.
- **The plan prices in USD but the customer is billed in EUR:** rejected with `CURRENCY_MISMATCH`. The component never converts silently.
- **The pricing source can't be reached:** nothing is issued. The component returns `DEPENDENCY_UNAVAILABLE`, which can be retried.

### Inputs (design choice)

| Input | Meaning | Constraint |
|---|---|---|
| `idempotency_key` | Caller-chosen key for this request | Required, unique for each logical request |
| `customer_id` | Account to bill | Must exist in the customer source |
| `period` | Half-open interval `[start, end)` in UTC | `start < end`, must not overlap a period already invoiced for this customer and plan |
| `usage[]` | `{metric, quantity, occurred_at}` | Quantity is a non-negative integer or decimal string, never a float. `occurred_at` falls within the period |
| `price_plan_ref` | Plan and version, in effect at period start | Fixed by version, so re-running gives the same result |
| `currency` | ISO 4217 code | Must match the plan's currency |

### Outputs

- **Invoice:** `{invoice_id, number, customer_id, period, currency, lines[], subtotal, tax, total, status, issued_at, inputs_digest}`. Amounts are integers in minor units.
- **Credit note:** `{credit_note_id, references invoice_id, lines[], total}`. This is the only way to correct an invoice.
- **Ledger entry:** one append-only entry per issued document.

### Errors

Every error has a stable code and a `retryable` flag. A failed request has no partial effect: no invoice, no ledger entry, no invoice number used up (see U5).

| Code | Retryable | Cause |
|---|---|---|
| `INVALID_INPUT` | no | Schema or range violation (the error names the field) |
| `UNKNOWN_CUSTOMER` / `UNKNOWN_PLAN` | no | The reference can't be resolved |
| `CURRENCY_MISMATCH` | no | Plan and requested currency differ |
| `PERIOD_ALREADY_INVOICED` | no | Overlaps an invoice already issued |
| `IDEMPOTENCY_CONFLICT` | no | Key reused with a different payload |
| `DEPENDENCY_UNAVAILABLE` | yes | Pricing or customer source unavailable |

### Invariants (proposed as firm obligations)

1. **Exact money:** all amounts are integers in minor units of one currency per document, and floating point is never used. Rounding happens once per line with a single documented rule (choice: round half to even, see U3).
2. **Totals add up:** `subtotal = Σ line.amount`, `total = subtotal + tax`, on every document.
3. **Determinism:** the same inputs, plan version and rounding rule always give the same lines and totals. `inputs_digest` lets anyone reproduce the result.
4. **Idempotency:** one idempotency key gives at most one issued document, and replays return it byte-for-byte.
5. **Issued means fixed:** an `issued` invoice is never changed or deleted. Corrections are credit notes that reference it, and a credit note can never be larger than the amount still open on its invoice.
6. **No double billing:** periods invoiced for one customer and plan never overlap.
7. **Ledger agrees with documents:** the ledger is append-only, and replaying it gives the current balance of every customer.
8. **Unique numbering:** invoice numbers are unique, and their order follows issue order (gapless? see U5).

**Deliberately left open (consumers must not rely on these):** the order of lines beyond grouping by metric, internal ids beyond being unique, and how long calls take (no performance target is set yet).

### Unknowns and how each is handled

| # | Unknown | How it's handled |
|---|---|---|
| U1 | **No consumer:** who calls this, with what data, and when | **Blocks** fixing the interface for implementation. The invariants can still be built and tested now. |
| U2 | Tax: which jurisdictions, and who computes it | **Bounded investigation.** Until it's resolved, `tax = 0` and the component doesn't issue real invoices. |
| U3 | Rounding rule, proration, mid-period plan changes | **Bounded investigation.** Finance owns the decision. |
| U4 | Whether collecting payment belongs in scope | **Design choice:** out of scope. Collection is a separate component, connected through a defined interface. |
| U5 | Legal invoice-number rules (gapless sequences in some jurisdictions) | **Blocks** issuing invoices in production. |
| U6 | Who decides the rules: pricing, tax rules, finance's acceptance | **Blocks** adopting this spec. Needs named owners. |

### How the invariants will be checked

- **Invariants 1–3 and 6:** property-based tests over generated usage and plans. The expected totals come from a separate reference calculation, not from the component's own code.
- **Invariants 4–5:** concurrency tests with duplicate and conflicting keys.
- **Invariant 7:** a test that replays the ledger and compares the result with the documents.

None of these tests exist yet.

### Interfaces with other systems

The pricing source, the customer source and the future consumer are each an interface whose rules need agreeing in their own right. Once a consumer exists, its assumptions should be checked against this spec before integration.

**Ready for:** discussion only. It isn't ready for implementation until U1 and U6 are resolved, or for producing real invoices until U2 and U5 are.

---

**What I need from you:**
1. Confirm or change the scope: invoicing only, with payment collection kept out.
2. Name who decides pricing, tax and finance rules (U6).
3. Tell me which markets or currencies you bill in, because that drives U2 and U5.
4. Tell me who the likeliest first consumer is, so the inputs and outputs can be shaped around it.

I couldn't save this to a file in this session. Tell me where you'd like it kept, for example `specs/billing.md`.
