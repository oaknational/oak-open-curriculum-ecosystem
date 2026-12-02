I can't write this yet because I don't know which component you mean. The working directory (`<workspace>`) is empty. The repository around it holds only a `.gitconfig` and has no commits. So there's no code, interface, schema, tests or notes for me to work from, and I won't invent a subject and its obligations.

To write the specification, I need:

1. **The component:** its name and what kind of thing it is (a service, API, library module, data pipeline, agent behaviour, and so on). A path or pasted code works too.
2. **Its purpose and who relies on it:** what it's for, and who or what calls it or depends on its output.
3. **What the spec is for:** discussion, implementation, integration with another system, or operating it. This decides how precise the conditions, failure behaviour and evidence need to be.
4. **Existing material:** code and tests, an interface definition or schema, a design doc, or a ticket. I'll link to what already defines the component rather than restate it.
5. **Starting point:** whether this is a new spec, a repair of an existing one, or a revision because something changed.

Once I have that, you'll get:
- One example where it works and the cases where it goes wrong.
- Each requirement stated as: under these conditions, the component must or must not do this, within these limits, and this happens on failure, along with how it will be checked.
- What it deliberately leaves free, and what no caller may rely on.
- Open questions, each marked as blocking, needing a bounded investigation, or accepted as a known gap.
- Points where it depends on other components.

The quickest route is to point me at the code or paste a short description.
