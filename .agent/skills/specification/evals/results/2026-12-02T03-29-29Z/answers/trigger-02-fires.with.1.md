I couldn't find your requirements document. The working directory (`<workspace>`) is empty, and nothing in `home/` has a `.md`, `.txt`, `.docx`, `.rst` or `.org` extension. I didn't want to invent requirements, so I've stopped here.

**What I need from you:**
1. **The document itself.** A file path or pasted text both work.
2. **What it's for**, in one line: discussion, building it, connecting it to another system, or running it. That decides how exact each obligation needs to be.
3. **Who has authority**: who decides the rules and who carries them out. If you don't know, I'll mark it as unknown.

**What I'll do with it:**
- **Label every statement** as one of:
  - an observation (something already true or measured)
  - a hope (something you expect but haven't tested)
  - a design choice
  - an agreed obligation
  - built behaviour
  - verified behaviour

  Where the document turns a hope into a promise, or the other way round, I'll point it out.
- **Rewrite each obligation** to say: under which conditions, who must or must not do what, and how anyone could check it. Each one will also get limits, what happens when it fails and recovers, and how it will be tested. Numeric targets will get a unit, a population, a time window, a threshold, who set the threshold, and what happens if it's missed.
- **Add one worked example and some failure cases** before the general rules. A term those cases can't use isn't defined well enough yet.
- **State what is deliberately left open**, so nobody relies on it.
- **Give every gap one treatment**: it blocks the affected work, it gets a limited investigation, or a named person accepts the risk. A blank won't count as permission.
- **Keep the original statement IDs** and show what happened to each one: kept, split, merged or dropped, with the reason.

This pass only makes the document precise. It won't judge whether the document is ready to build or ship. If it depends on other systems, I'll name those connections as separate follow-up checks.
