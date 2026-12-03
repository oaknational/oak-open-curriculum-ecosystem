I can't find the cases. Your message refers to "these cases", but none came with it, and the working directory (`<workspace>`) is empty. Please paste them in or point me to a file or path.

When I have them, I'll sort each case into one of these groups:

| Class | Meaning | Typical signals |
|---|---|---|
| **Product failure** | The thing under test ran correctly and still gave a wrong, harmful or missing result. | It was invoked as intended, its inputs were valid, and the output breaks the spec or expected behaviour. The failure happens again when the setup is fixed. |
| **Method failure** | The evaluation design is at fault: a bad oracle or rubric, a wrong expected answer, a criterion that doesn't fit, a flaky or non-deterministic check, or contaminated or leaky data. | A reasonable output gets marked wrong (or a wrong one passes). Graders disagree. The verdict changes when the rubric is fixed. |
| **Invocation failure** | The product was never properly exercised: wrong entry point or arguments, missing setup or permissions, a timeout, a harness crash, the wrong tool or skill getting triggered, or a dependency outage. | There's no meaningful output, or the output is from a different path. Logs show errors before the product's own logic ran. |
| **Indeterminate** | The evidence can't tell the classes apart. | I'll say which observation would settle it. |

For each case I'll give the class, the evidence behind it, and how confident I am. I'll also say whether the "failure" says anything about the product at all, since method and invocation failures should be excluded from product metrics, not counted against the product.
