I can't tell which component you mean yet. The working directory (`<workspace>`) is empty and the repo has no commits, so there's no code, schema or doc for "this component" to point to.

I've loaded the specification workflow. To start, I need:

1. **Which component, and where it lives.** A path, a pasted interface or schema, or a short description if it doesn't exist yet.
2. **What you want done:**
   - **Create:** write a new spec.
   - **Repair:** tidy an existing spec but keep its IDs.
   - **Revise:** trace what a changed requirement or condition affects.
3. **What the spec is for:** discussion, building it, connecting it to another system, running it, or backing a specific claim. This sets how much detail it needs.
4. **Optional:** who has the final say on its requirements, and anything it depends on or that depends on it.

Once I have those, I'll read whatever already describes the component. Then I'll write one example where it works and several where it fails or is misused. From those I'll set out what it must do, what it must keep true and what it's free to vary. Each point will include how it handles failure, which open questions remain, and how we'd check it.
