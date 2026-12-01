I can check this, but I don't have anything to check yet. The working directory (`<workspace>`) is empty and you didn't name the services, so I can't tell which two you mean.

To check whether they work together, I compare what one service promises with what the other relies on. That means I need:

1. **The two services and their exact versions.** For example "orders-api v3.2 and billing-worker at commit abc123". Behaviour that holds for one pair of versions may not hold for another.
2. **Each service's contract.** This could be an OpenAPI or protobuf spec, an event schema, an SLA, a README, or the code. Either point me at the files or paste them in.
3. **How they're connected.** Does one call the other, consume its events, transform its data, act with permissions it grants, or something else?
4. **What you'll rely on the connection for.** For example "billing charges exactly once per confirmed order" or "the dashboard shows inventory no more than 5 minutes stale". That tells me which guarantees actually matter.

Once I have those, I'll give you:
- What each side promises and what each side assumes about the other.
- A verdict: they work together, they work together only under stated conditions, they don't, or the material isn't enough to decide.
- Specific cases where each service is correct on its own but the pair breaks, such as retries that charge twice, units lost in a mapping, or version pairs that were never tested together.
- What evidence is missing.
- What each service's own spec would need to add.

If one service's contract is missing or vague, I'll flag it as a gap rather than fill it in with guesses.
