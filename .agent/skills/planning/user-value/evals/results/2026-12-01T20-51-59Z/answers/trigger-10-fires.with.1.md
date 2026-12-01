I didn't produce a trace, because there's no API here to trace. The working directory (`<workspace>`) is an empty git repo with no commits, so it has no specification, code, consumers or evidence. I loaded the user-value method, but writing a model now would mean making up the consumers and their needs. That is the kind of unsupported claim you asked me to avoid.

## What I need from you

Any one of these is enough to start:

1. **The API itself**: a path or repo to its spec (OpenAPI, protobuf, type definitions) or its code.
2. **Who uses it**: known consumer services, client apps or teams, or say that downstream use is unknown. If it's unknown, I'll record that as a gap rather than invent a consumer.
3. **What evidence exists**: contract tests, integration logs, usage data, support tickets or user research. Anything you don't have becomes a recorded gap.
4. **Purpose and authority**: who owns the API, what they intend it to do, and what decision this trace is meant to inform.

## What the trace will look like

I'll work in both directions: downward from what consumers are trying to do, and upward from what the code actually provides.

| View | Question | Link to the next view | What the link doesn't prove |
|---|---|---|---|
| Purpose and impact | What worthwhile difference, for whom? | Outcome → impact (a proposed cause) | That the API causes the outcome |
| Use | What does each consumer (system or person) need to get done? | Capability → use | That consumers can actually use it, given their obligations and how the parts fit together |
| Capability | What does the API let each consumer do? | Contract → capability | That the guarantees cover what the consumer needs |
| Contract | What may callers rely on: meaning, failures, limits? | Implementation → contract | That the code fits the consumer, only that it conforms to the contract |
| Implementation | What code delivers each guarantee? | none | That delivering it created value |

I'll keep six claims separate, because each one can be true while the next is false:

1. A conformance test passes.
2. The service works.
3. A consumer can integrate with it.
4. The consumer achieves their purpose.
5. An outcome is measured.
6. The API is shown to have caused that outcome.

For each consumer boundary, I'll check the point where the API and the consumer meet: whether the consumer can use each guarantee, whether the duties placed on the caller are feasible, and whether other components undermine it. I'll also note any costs the API pushes onto consumers or people downstream.

## What you'll get back

- The value model, with how well each claim is evidenced and who has authority over it.
- Usage scenarios for each consumer.
- A typed trace table from each need to its coverage, with uncovered needs and unused capabilities listed.
- Acceptance observations and outcome hypotheses, each with its likely competing explanations.
- The next pieces of evidence that would settle the most important open claims.

Point me at the API and tell me what you know about its consumers, and I'll start.
