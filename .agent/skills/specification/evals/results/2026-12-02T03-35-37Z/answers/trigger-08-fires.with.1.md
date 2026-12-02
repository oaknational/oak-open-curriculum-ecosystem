I can run this check, but I don't have the two services yet. You haven't named them and the working directory is empty, so I have no contracts to compare.

To check whether two services work together, I need:

1. **Both services and their versions.** Name each one, give its exact revision (version, commit or spec date), and point me to its specification: an API definition, a contract document, a README or a set of service-level promises. Pasting the text or giving file paths both work.
2. **How they connect.** Does one call or depend on the other? Does one transform the other's data? Does one grant the other permission to act?
3. **What you'll rely on.** What will the consumer do based on this connection, and under what conditions? For example: "the order service will charge a customer only once per order, even if the payment service times out."
4. **Shared context, if any.** Deployment setup, network, retry and timeout policies, how much load each can handle, and whether they share data stores.

With that, I'll check whether what one service promises covers what the other one assumes. I'll look for cases where each service is correct by itself but the pair still fails: retries that charge twice, timeouts that don't fit together, unit or meaning mismatches between fields, permissions that reach further than intended, and version pairs that were never tested together. You'll get one of four answers: **holds**, **holds under named conditions**, **fails**, or **can't be decided from what's provided**. I'll also list the missing evidence and any gaps that belong in one service's own spec.
