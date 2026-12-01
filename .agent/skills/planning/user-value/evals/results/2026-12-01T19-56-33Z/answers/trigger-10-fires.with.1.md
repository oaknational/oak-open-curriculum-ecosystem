I can't trace a specific API yet: the working directory is empty and your request doesn't name an API, spec, consumer or source. I won't invent a consumer or a need to fill the gaps, because that would be the exact mistake you asked me to avoid.

## What I need from you

1. **The API**: a spec (OpenAPI, protobuf, README), the code, or a path to them.
2. **Known consumers**: the systems or teams calling it, or meant to, and what they use it for. "Unknown" is a fine answer; I'll record it as a gap.
3. **The purpose and who owns it**: why the API exists, and whose call that is (a product owner, an architecture decision or a policy).
4. **Any evidence you have**: usage logs, integration incidents, consumer feedback, user research on the services built on it.
5. **What the trace is for**: a funding case, deprecation, a redesign, or an audit of an existing backlog.

## How I'll trace it

I'll work in both directions. Down from purpose to the guarantees it needs and the code behind them. Up from the existing endpoints to who actually uses them and for what. Every link gets one of these types, and each type allows only a limited claim:

| Seam | Link type | What it lets us claim | What it doesn't prove |
| --- | --- | --- | --- |
| Implementation → contract | realisation | The code meets the contract within stated conditions (contract tests, boundary checks) | That any consumer can make use of the contract |
| Contract → consumer capability | enablement | A consumer relies on this guarantee for something it does | That the pieces work together: a caller's obligations (auth, idempotency, pagination, error handling) may be impossible to meet in practice |
| Capability → consumer's use or a person's need | enablement / expression | The use becomes possible | That the use happens, or helps anyone |
| Use → outcome | contribution (a proposed cause-and-effect link) | A hypothesis, with its mechanism, alternative explanations and what could disprove it | Anything at all until evidence about outcomes exists |

I'll keep six claims apart and won't let any one stand in for the next:

1. Contract tests pass.
2. The service runs reliably.
3. A consumer can integrate and use it.
4. A person got what they came for.
5. An outcome was measured.
6. The API caused that outcome.

## What you'll get back

- **A model of each consumer's use:** consumer, task, conditions, the guarantees it relies on and the burdens it carries.
- **A seam-by-seam check:** places where correct parts still leave a consumer's workflow unusable, such as error meanings the caller can't act on, or results it can't paginate consistently.
- **A traceability table:** typed links, a status for each (assumption / research-supported, and candidate / implemented / accepted), and explicit gaps. This includes endpoints with no known consumer and consumer needs that no contract covers.
- **Outcome hypotheses and what evidence would settle them:** these won't come with invented thresholds or sample sizes.
- **Review limits:** this would be a review in the same session as the analysis, not an independent one. I'll also list what should reopen the model.

Point me at the API and whatever consumer information you have, and I'll start.
