I couldn't find a design to audit. The working directory (`<workspace>`) is empty, and you didn't paste one into your message.

To audit it, I need these details:

1. **Sequence structure:** for example AB/BA, ABB/BAA, or a Williams square for 3 or more treatments. Include the number of periods and how many participants go into each sequence.
2. **Washout:** how long it lasts, and the drug half-lives or how long the effect lasts.
3. **Outcome and timing:** the primary endpoint, when it's measured within each period, and whether you take a baseline at the start of each period.
4. **Condition:** whether the condition is stable or progressive, and whether the treatment could cure it or change it for good.
5. **Analysis plan:** the model you'll use (for example a mixed model with sequence, period and treatment terms), and how you'll handle carryover and missing data.
6. **Sample size:** the assumptions behind it, including the within-subject correlation and the dropout rate you expect.

Paste it here or tell me where the file is, and I'll check it against each of the three threats:

- **Carryover:** I'll check whether the washout is long enough and whether the design needs a carryover test. The usual AB/BA design can't separate carryover from a treatment-by-period interaction, and the two-stage Grizzle approach inflates the type I error. If carryover is a real possibility, I'll check whether the design should change to something like a Balaam design or a Williams square.
- **Period effects:** I'll check whether the sequences are balanced so period effects cancel out of the treatment comparison, and whether period is in the model. I'll also look for seasonal effects, learning effects or a drifting disease state.
- **Missing measurements:** a participant who drops out after period 1 gives you no within-person comparison. I'll check whether the analysis is a mixed model that still uses their data or a complete-case analysis, whether the data are plausibly missing at random, how dropout differs by sequence, whether sensitivity analyses are planned, and whether the sample size allows enough for dropout.
