# Investigation design: protected passes with visible shared-data dependencies

You didn't name a subject, so I built a concrete example: a drop in a product metric after a release. It's a good test case because several passes that look independent actually share the same data. I ran only the `parallax-design-inquiry` stage. Nothing was executed and no files were written. Swap in your own question and the structure carries over.

---

## 1. Charter (provisional, reconstructed)

| Field | Value |
|---|---|
| `inquiry_id` | `INQ-checkout-drop` (provisional) · `inquiry_revision: 1` |
| Question | Why did mobile-web checkout conversion fall from 3.1% to 2.8% in the 7 days after release 4.12? |
| Purpose | Decide whether to roll back 4.12, fix forward, or do nothing. |
| Claim types | Empirical/descriptive (is the drop real?) and causal (what produced it?) |
| `domain_profiles` | `software-engineering`, `digital-product-service` |
| Scales | **Observation:** sessions and events, daily. **Mechanism:** client code paths, payment API. **Intervention:** a release (all users). **Consequence:** weekly revenue. **Monitoring:** daily conversion by platform and payment method. |
| Budget / horizon | About 3 analyst-days; decision needed within 5 days |
| Missing context | Real decision owner, actual data sources, whether 4.12 changed the analytics SDK. These limit the plan to **provisional**. |

**Competing hypotheses (all kept open until synthesis):**
- **H1, product regression:** something in 4.12 broke or slowed checkout.
- **H2, instrumentation artefact:** fewer purchases were *recorded*, not fewer *made*.
- **H3, traffic-mix shift:** a campaign or referrer change brought in lower-intent visitors.
- **H4, external dependency:** the payment provider degraded independently of 4.12.

---

## 2. Data substrates: the dependency layer

Every pass declares which substrates it reads. This is the main thing that makes the dependencies visible.

| ID | Substrate | Produced by | Common-mode risk |
|---|---|---|---|
| **D1** | Event warehouse (funnel events, referrers) | Client analytics SDK → ingestion pipeline | **If 4.12 changed the SDK, D1 is affected by the thing being investigated** |
| **D2** | Payment-processor settlement records | Payment provider (server-side) | Shares the provider with H4. Otherwise independent of the client |
| **D3** | Release 4.12 diff, config flags, deploy log | Source control / CD | Says what changed, not what happened |
| **D4** | Session replays | **Same client SDK family as D1** | Partly dependent on D1 |
| **D5** | Support tickets, app-store reviews | Users | Selection bias (only complainers) but independent pipeline |
| **D6** | Marketing calendar, ad-platform spend | Marketing systems | Independent of D1 |
| **M** | LLM agent executing passes | Same model for all agent passes | **Shared priors and anchors.** Not context-independent evidence |

---

## 3. Method passes

| Pass | Protected? | Reads | Hypotheses it can discriminate | Warrant | Characteristic error |
|---|---|---|---|---|---|
| **P0 Data freeze** | no (shared, facts only) | D1–D6 | none | Fixes the inputs: snapshots, hashes, row counts, schema/SDK versions | Freezing a corrupted snapshot |
| **P1 Funnel analysis** | **yes** | D1 | H1 vs H3 (step where the drop occurs, by segment) | Descriptive breakdown by segment | Inherits any D1 instrumentation fault |
| **P2 Ground-truth reconciliation** | **yes** | D2 (+ D1 totals only) | **H2** (recorded vs actual purchases), H4 | Second source independent of the client pipeline | Settlement lag; refunds; timezone mismatch |
| **P3 Mechanism review** | **yes** | D3 | H1, and H2 if the SDK changed | Code-level account of a mechanism | Plausible-but-inert changes; can't size the effect |
| **P4 Qualitative** | **yes** | D4, D5 | H1 (friction, errors), H4 (payment failures) | Shows how users actually behave | Replays share the SDK with D1; tickets are self-selected |
| **P5 Traffic mix** | no | D6, **D1 referrers** | H3 | Shifts in exposure and mix | Referrer data comes from D1, so it isn't independent of P1 |
| **P6 Provider status** | no | Provider status page, D2 error codes | H4 | External record | Status pages under-report |

**Gating edges (`requires`):** P0 must finish before every other pass. All passes must finish before synthesis. There are no other edges: P1–P4 don't gate one another.

### Protection rules for P1–P4 (until synthesis)
1. **Briefs are hypothesis-neutral.** No brief names a favoured hypothesis or says "we suspect the release". Each lists all of H1–H4.
2. **No cross-reading.** A protected pass can't see another pass's interim or final report. The only thing shared before synthesis is the **P0 manifest**: hashes, counts, versions, no interpretations.
3. **Separate contexts.** Each protected pass runs as its own agent or analyst, with no access to this design's discussion.
4. **Pre-declared outputs.** Each pass commits its estimates, intervals, and "this would change my mind" conditions before seeing anything else.
5. **Recorded honestly.** Separate contexts on the same model are **context-independent, not model-independent** (substrate M). Where the decision is high-stakes, use at least one human or different-model pass, preferably P2 or P3.

---

## 4. Dependence graph

```mermaid
flowchart LR
  SDK[[Client analytics SDK<br/>possibly changed in 4.12]]
  D1[(D1 Event warehouse)]
  D2[(D2 Settlement)]
  D3[(D3 Diff/config)]
  D4[(D4 Replays)]
  D5[(D5 Tickets)]
  D6[(D6 Marketing)]
  M{{M Shared LLM}}

  SDK --> D1
  SDK -. same SDK family .-> D4
  P0[P0 Freeze manifest]
  D1 & D2 & D3 & D4 & D5 & D6 --> P0

  P0 --> P1[P1 Funnel 🔒]
  P0 --> P2[P2 Reconcile 🔒]
  P0 --> P3[P3 Mechanism 🔒]
  P0 --> P4[P4 Qualitative 🔒]
  P0 --> P5[P5 Traffic mix]
  P0 --> P6[P6 Provider]

  D1 --> P1
  D1 -. referrers .-> P5
  D1 -. totals only .-> P2
  D2 --> P2
  D2 --> P6
  D3 --> P3
  D4 & D5 --> P4
  D6 --> P5

  M -. shared anchors .-> P1 & P2 & P3 & P4

  P1 & P2 & P3 & P4 & P5 & P6 --> S[Synthesis]
```

The dotted edges are the dependencies that are easy to miss. They are exactly the ones synthesis must discount.

---

## 5. Coverage and dependence matrix

| Critical function | P1 | P2 | P3 | P4 | P5 | P6 |
|---|---|---|---|---|---|---|
| Is the drop real? (measurement validity) | misleading if SDK changed | **primary** | supporting | supporting | absent | absent |
| Where in the funnel? | **primary** | absent | absent | supporting | absent | absent |
| Mechanism | absent | absent | **primary** | supporting | absent | supporting |
| Exposure / mix | supporting | absent | absent | absent | **primary** | absent |
| External cause | absent | supporting | absent | supporting | absent | **primary** |

**Corroboration rule:** two passes agreeing counts as triangulation only if their upstream sets don't overlap.
- P1 + P5 agreeing on H3 counts as **one** signal, because both read D1.
- P1 + P4 agreeing on H1 counts as **weakly** two signals, because they share the SDK.
- P1 + P2 agreeing that the drop is real counts as **strongly** two signals, because D1 and D2 come from different pipelines. This is the main check that rules H2 in or out.

---

## 6. Bridge and crosswalk claims to test

- **B1 (event → purchase):** "A missing `purchase_completed` event means no purchase happened." This bridges client observations to business reality. P2 tests it directly. If it fails, H2 is live and P1's segment findings must be re-read.
- **B2 (code change → population effect):** "The diff in P3 is big enough to explain −0.3pp." P3 can't size this on its own. It needs P1's segment data, so the bridge is joined **only at synthesis**.
- **B3 (replays → all users):** "Friction seen in the replay sample generalises." This is a sampling bridge, and it's weak unless the replay sample is random.
- **C1 (crosswalk):** P1 thinks in funnel steps and P3 thinks in code paths. The mapping between them may be partial: some steps hit several code paths. Synthesis records unmapped areas instead of forcing a match.

---

## 7. Synthesis contract (what each protected pass must return)

Each report includes:
- the P0 manifest hashes it consumed, which proves which inputs it used;
- point estimates with uncertainty, and the segments tested (all of them, not only the significant ones);
- a verdict for each of H1–H4: supports / weakens / silent;
- the stated disconfirmation conditions, and whether they were triggered;
- any extra data it reached for outside its declared substrates. That is a dependency breach and must be logged.

Synthesis (`parallax-synthesise`) then builds a Conflict Ledger, weights agreement using the dependence graph, and keeps "these disagree" separate from "these measure different scopes".

---

## 8. Challenge (applied to this design)

- **Biggest risk:** H1 and H2 become hard to separate if 4.12 included an SDK bump. A real regression and a measurement artefact would then come from the same release. **Mitigation:** P0 must record SDK versions before and after the release. If the SDK changed, P2 becomes the deciding pass and P1 is demoted to "relative only".
- **Cheaper dominating option:** if 4.12 is behind a flag, a **50% rollback holdout** for 48 hours (`parallax-product-experiment`) could beat the whole analysis. This is flagged for the decision owner. It is reversible, but it is an action, so it's not authorised here.
- **Escalation:** if P2 and P1 disagree by more than settlement lag explains, escalate to an independent audit of the ingestion pipeline before any rollback decision.
- **Omitted scale:** the effect on weekly revenue (consequence scale) isn't covered. That's acceptable for a rollback decision and recorded as a deliberate omission.

---

## 9. Stopping, abort, world-return

- **Stop** when P2 has decided whether the drop is real and at least one mechanism or external cause has independent support, or when the 5-day horizon is reached. Then report as inconclusive with the holdout recommendation.
- **Abort a pass** if its substrate fails the P0 integrity checks (row-count gaps over 2%, schema drift).
- **World-return:** after any fix or rollback, monitor daily conversion by platform and payment method, using both D1 **and** D2, for 14 days. Reopen (revision 2) if D1 and D2 diverge by more than 5%, or if conversion doesn't recover to at least 3.0% within 7 days.

---

## Status: `provisional`

**This allows you to** use it as a template and run the passes once you replace the illustrative data sources and owners with real ones.

**It doesn't allow** treating the protected passes as model-independent (they share substrate M), or treating P1/P5 agreement as triangulation.

**Next steps:** give me your actual question and data sources and I'll instantiate this. Or I can run P1–P4 as separate agents with hypothesis-neutral briefs, then synthesise.

No learning signal was emitted, since nothing has been run yet.
