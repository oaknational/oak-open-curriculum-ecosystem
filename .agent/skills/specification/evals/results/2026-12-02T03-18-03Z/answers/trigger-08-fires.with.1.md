I can check this, but I need to know which two services you mean first. You didn't name them and the working directory is empty, so I have no specifications to compare.

A compatibility check only means something against both services' actual contracts, at specific versions. Please send:

1. **The two services**: their names, plus each one's specification (a file path, a paste, or an API definition such as an OpenAPI file). Include the version or revision of each.
2. **How they connect**: for example, A calls B, A converts data and B consumes it, or A grants B access to something.
3. **What you'll rely on the connection for**: what the consuming side will do based on what the other provides, at what scale, and under what conditions (for example, "orders service charges payment service once per checkout, at about 200 requests per second, with retries").

With those, I'll check:
- whether what the provider guarantees actually covers what the consumer assumes;
- what goes wrong only when the two are combined, such as retries that run an action twice, timeouts that don't add up, data that passes the format check but means something different, permissions that reach further than intended, version pairs that were never tested together, or how failures in one side affect the other;
- specific cases where each service works correctly on its own but the pair fails.

You'll get a verdict (holds, holds under named conditions, fails, or can't be decided from what you gave me), the evidence that's missing, and any gaps that one of the two specifications needs to fix.
