I can't trace a specific API yet. The working directory has no files, and your request doesn't name an API, its consumers, a contract or an implementation. I haven't invented any of these, because a made-up consumer would undermine the trace before it started.

Here's how I'll do the trace once you point me at the material, using the `oak-user-value` method.

## How the trace works

I'll trace in both directions. Starting from purpose, I ask what has to exist for the use to be possible. Starting from the existing API, I ask who actually uses it and for what. Each link between steps gets one label from a fixed set:

| Step | Question | Link to the next step | What the link does *not* prove |
|---|---|---|---|
| Implementation → Contract | Does the code do what the contract says, within stated conditions? | **realisation** | That the code conforms doesn't mean any consumer can use it |
| Contract → Consumer capability | Can a named consumer rely on what the contract promises, given what the consumer must do in return? | **enablement** | That the API is available doesn't mean it's used, or useful |
| Capability → Consumer's use | Does the consumer's real workflow finish, including failure, retry and recovery? | **enablement** (checked by watching the integration) | Parts that each work can still fail together |
| Use → Outcome / affected people | Does using it make a difference for the people downstream? | **contribution** (a proposed cause, with assumptions and other possible explanations) | A passing test isn't evidence about people's experience or outcomes |

I'll keep six claims separate and never let one stand in for the next:

1. Conformance tests pass.
2. The service works in operation.
3. The interface is usable by a real consumer.
4. A consumer got what it came for.
5. An outcome was measured.
6. A cause was shown.

For each important link I'll record its scope, how it's supposed to work, what's uncertain, what could break it, and what evidence would fit. Unknown downstream use is written down as a gap, not filled with a made-up persona.

## What I need from you

1. **The API:** a repo path, an OpenAPI or IDL spec, or docs. Name the version or revision.
2. **Consumers:** known calling systems or teams, and whether that's observed (logs, integration code) or assumed.
3. **Purpose and authority:** who owns it, and what they say it's for. I'll treat that as their intent, not as proof that anyone needs it.
4. **Existing evidence:** tests, incidents, support tickets, usage data, user research. I'll keep anything that contradicts the API's claimed value.
5. **What the trace is for:** an investment decision, deprecation, a readiness review, or a backlog rewrite. This decides how much depth to go into.

## What you'll get back

- A user-value model for the API, with the views I chose to use and the limits of the evidence and authority behind it.
- Consumer usage scenarios: inputs, state, results, failures and what callers must do.
- A table of labelled links from implementation through contract and capability to use, with gaps marked.
- What to observe for acceptance, kept separate from guesses about outcomes, plus the research that would tell those guesses apart.
- Review notes and the conditions that would reopen the model.

If the API is in another directory, give me the path and I'll start from the code and contract and work outward to its consumers.
