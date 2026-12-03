I couldn't find any analyses to look at (the working directory is empty), so this is the general answer. Send them and I'll go through them specifically.

## Short answer

**Several analyses of one dataset count as one piece of evidence, not several.** Their agreement doesn't add up. The most confidence you can justify is what a single careful analysis of that dataset would give you, and then less once you account for the dataset's own weaknesses.

## What the agreement tells you

**It does tell you** that the result probably isn't an accident of one analyst's choices, such as which model, specification or outlier rule they used. That's worth something, but only if the analyses really differ in method and were done without seeing each other's results.

**It doesn't tell you anything** about problems built into the data itself. Every analysis inherits them equally:
- **Who's in the data:** how it was sampled, who dropped out, which time period and population it covers.
- **How things were measured:** proxies that don't quite capture the concept, systematic measurement error, how outcomes were defined.
- **Confounders nobody recorded.** No amount of reanalysis can fix these.
- **Cleaning and preprocessing.** If everyone used the same cleaned version, they share its errors.
- **Whether it applies elsewhere.** Agreement within one dataset says nothing about other populations or settings.

## Confidence is probably lower than it looks

Even the "different methods" benefit is often smaller than it appears:
1. **Shared upstream choices.** Same cleaned file, same variable definitions, same exclusions. In effect it's one analysis with different final steps.
2. **Anchoring.** If later analysts knew the earlier result, their agreement may partly be conformity.
3. **Selective reporting.** Were analyses that disagreed run and then not shown? If you're only seeing the ones that agree, the agreement is partly manufactured.
4. **Similar methods.** Five closely related regression models agreeing is close to one result.

## How to state it

Use separate ratings rather than one number:

| Dimension | Likely justified level |
|---|---|
| Can the results be reproduced from the data? | High, if the code reruns |
| Robust to different analysis choices? | Moderate, only if methods truly differ and analysts were blind to each other |
| Is the effect causal? | No more than the dataset's design allows, usually low to moderate for observational data |
| Does it apply beyond this dataset? | Unsupported by this evidence |

My overall verdict would be **provisional**. You can say "this result is robust within this dataset." You can't say "multiple lines of evidence confirm it."

## What would actually raise confidence

- An **independent dataset**: different collection process, population or instrument.
- A **prediction made in advance and tested** on held-out or future data.
- A **different design**: an experiment, a natural experiment, or a discontinuity.
- **Negative controls**: outcomes or exposures where no effect should show up. Finding one there would point to bias.
- **Independent evidence of the mechanism**.

If you share the analyses, I'll map what they have in common (data version, preprocessing, definitions, methods, who ran them and when) and work out how many effectively independent results you have.
