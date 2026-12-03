I can check this, but I don't know which two services you mean yet. The working directory is empty, so there are no specs here I could find myself.

To test whether they can be relied on together, I need:

1. **Both services**, each with its contract as written (a spec, API doc, OpenAPI file, SLA or README) and the **exact version** being used.
2. **How they connect**: does one call the other, transform its data, act on its behalf, or share some resource?
3. **What you plan to rely on**: what the consumer will do based on the connection, at what scale, and what failure would matter.

Paste the specs or give me their file paths and I'll check:
- whether each provider's guarantees actually meet what the consumer assumes
- problems that only appear when the two run together, such as retries causing duplicates, latency budgets, ordering, partial failure, version mismatch and permission propagation
- the cases that would break the connection
- any evidence that's missing

You'll get back the obligations that sit between the two services. Any gap in one service's own spec gets sent back to that service rather than filled in by me.

If either service doesn't have a written contract yet, we should write that first. I can do that too.
