I didn't find anything to analyse. The working directory (`<workspace>`) is empty, and the git repo has no commits. The only item git shows is an untracked `../.gitconfig`, which isn't part of either side.

To work out what the connection must guarantee, I have to compare what one side actually provides with what the other side assumes. I can't do that from the description alone, so I've stopped here.

**What I need from you:**

1. **The two sides:** the code or specs for the side that sends data and the side that uses it, plus which version or commit of each.
2. **How they connect:** a function call, an API, a file or message format, a data transformation, or something else.
3. **Each side's own tests:** what they check tells me what each side thinks it promises and what it expects.
4. **One failing case:** the input, what came out, and what you expected.

**Where I'll look first**, because these are the usual reasons two individually passing sides break together:
- **Same format, different meaning:** units, time zones, rounding, text encoding, 0- vs 1-based indexing, or null versus empty.
- **Mocks that don't match the real thing:** each side's tests fake the other, and the fake makes assumptions the real side never promised.
- **Ordering, duplicates and retries:** one side assumes items arrive in order or exactly once, and nothing guarantees that.
- **Version mismatch:** each side was tested against a different version of the shared contract.
- **Edge-case values:** empty inputs, limits, or a defaulted field one side treats as "missing" and the other as "zero".

If you point me to the files or paste them, I'll write out what each side must provide and expect, and show which of these cases breaks the integration. If the fix belongs inside one side's own rules, I'll name the missing rule and the side it belongs to.
