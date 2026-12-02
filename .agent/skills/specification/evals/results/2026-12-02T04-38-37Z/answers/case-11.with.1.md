I've drafted the billing spec below. The repo is empty, so there was no existing schema, code or note to work from, and I didn't save it to a file.

Having no consumer yet changes what the spec can commit to. The invariants (exact money arithmetic, retry-safety, issued invoices never changing) hold whoever calls the component, so they can be adopted now. The input and output shapes and the error set have nobody relying on them yet, so they're marked as **design choices** until a real consumer confirms them. If they were written as firm commitments now, the first consumer would have to fit itself to guesses.

---

## BILL-001 · rev 0.1 · Billing component · status: draft (proposed, not adopted)

**Purpose:** turn priced billable activity for one account and one billing period into an invoice that can be checked, has exact amounts and can't be changed once issued.
**Consumers:** none yet. Parties affected by its results: the customers being billed, and finance/accounting.
**Scope (design choice, needs confirming):** in scope: calculating charges, taxes, credits and invoice totals, and issuing the invoice. Out of scope: collecting payment, dunning (chasing unpaid invoices), deciding prices, working out tax rules, and storing usage data. Each of those is a seam with another component, listed below.

### Concrete cases
- **Success:** account `A42`, period 2026-11-01 to 2026-12-01 UTC, plan €20.00/month plus 1,250 API calls at €0.004 each, VAT 21%. Result: invoice with lines 20.00 and 5.00, subtotal 25.00, tax 5.25, total **30.25 EUR**, status `issued`, number `INV-2026-000123`.
- **Adverse cases:**
  - the same request sent twice (a retry)
  - usage arriving after the period has been invoiced
  - a negative quantity
  - currencies mixed within one account
  - the tax rate source is unavailable
  - a 1/3 rounding case
  - a correction requested on an invoice that's already issued
  - a period with zero charges

### Invariants (proposed for adoption now; they don't depend on any consumer)
| ID | Obligation |
|---|---|
| INV-1 | Money is always an integer number of minor units (cents) plus an ISO 4217 currency code. Floating-point numbers are never used for money. |
| INV-2 | For every invoice: total = Σ line amounts + Σ taxes − Σ credits, exactly, in minor units. |
| INV-3 | Rounding happens once per line, using a documented rule (proposed: half-even). Rounding is never applied to totals that are already summed. |
| INV-4 | An invoice has one currency. Mixing currencies on one invoice is a rejected input, never a conversion. |
| INV-5 | **Idempotency:** the same `(account, period, idempotency_key)` always returns the same invoice and never produces a second invoice or a second charge. |
| INV-6 | An `issued` invoice never changes. Corrections are new documents (a credit note or an adjusting invoice) that reference the original. |
| INV-7 | Invoice numbers are unique, and within each issuing entity they are sequential with no gaps (a requirement in many tax jurisdictions; the authority must confirm). |
| INV-8 | Each line can be traced back to the input records and the price version it came from. |
| INV-9 | For each account, billing periods don't overlap, and a billable event lands in at most one issued invoice. |

### Inputs (design choice)
`CreateInvoice { account_id, period [start, end) UTC, currency, line_items[] {source_ref, description, quantity (decimal ≥ 0), unit_price (minor units), price_version}, tax_context {jurisdiction, rate_ref}, credits[], idempotency_key }`

### Outputs (design choice)
`Invoice { invoice_id, number, status: draft|issued|void, account_id, period, currency, lines[], subtotal, tax[], credits[], total, issued_at, source_refs }`. All amounts are in minor units.
Proposed state transitions: draft → issued, and draft → void. Nothing moves out of `issued` except through a separate correction document.

### Errors (design choice: one named error per rejection, and a rejection never produces a partial invoice)
| Error | When | Guarantee |
|---|---|---|
| `INVALID_INPUT` | negative quantity, malformed period, unknown currency | nothing is written |
| `CURRENCY_MISMATCH` | line or credit currency ≠ invoice currency | nothing is written |
| `PERIOD_OVERLAP` / `ALREADY_INVOICED` | INV-9 would be violated | the existing invoice id is returned |
| `IDEMPOTENCY_CONFLICT` | same key sent with a different payload | nothing is written; the original stands |
| `DEPENDENCY_UNAVAILABLE` | tax or price source can't be reached | nothing is written; safe to retry with the same key |
| `IMMUTABLE` | attempt to change an issued invoice | refused; the caller is pointed to the correction flow |

Deliberately unspecified, so no consumer may rely on it: line ordering beyond `source_ref`, the format of internal IDs, and latency.

### Seams (named here, analysed later in connect mode once a consumer exists)
- Usage/metering → billing: what counts as complete data for a period, and how late usage is handled.
- Pricing catalogue → billing: how a `price_version` is resolved.
- Tax source → billing: who owns the rates, and what happens when the source is stale.
- Billing → payments: what "issued" promises the payments side.
- Billing → ledger/accounting: how invoices are recorded there.

### Unknowns and how each is treated
| Unknown | Treatment |
|---|---|
| Who the first consumer is and what shape they need | **Blocks** adopting the input, output and error shapes. Doesn't block the invariants. |
| Tax jurisdictions and the rule for gap-free numbering | **Blocks** issuing invoices for real. Needs finance or legal authority. |
| Rounding rule (half-even vs half-up per line) | Bounded investigation: confirm with finance before implementation. |
| Policy for late usage (next invoice vs adjustment) | Bounded investigation. INV-9 holds either way. |
| Multi-currency or multi-entity support | Accepted as out of scope for rev 0.1, by product owner decision (not yet made). |

### Evidence plan
- Property-based tests for INV-1 to INV-4 and INV-9, checked against hand-calculated expected values (never values produced by the implementation itself).
- Concurrency and retry tests for INV-5.
- A state-machine test for INV-6.
- Finance to review the worked examples, including the 30.25 case and the 1/3 rounding case.
- Nothing has been run yet.

### Authority
Still to be named: who defines the spec (proposed: the billing owner), who approves the tax and rounding rules (finance), and who settles disputes.

### Readiness
Ready for **discussion** only. It isn't ready for implementation until the first consumer and the tax/numbering authority are named.

---

**Next steps:**
1. Get a named decision on the three blocking items: the consumer, the tax and numbering authority, and the rounding rule.
2. Once a consumer exists, run the connect mode on the consumer → billing seam with both specs at their revisions.
3. Should I save this as `BILL-001.md`, and where?
