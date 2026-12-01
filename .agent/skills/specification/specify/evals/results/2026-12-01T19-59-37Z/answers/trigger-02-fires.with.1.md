I couldn't find a requirements document. The working directory (`<workspace>`) is empty, and its parent holds only `.gitconfig` and git metadata. The repository has no commits, so there's no history to recover it from either.

Can you either paste the document here or give me its path? It would also help to know:

1. **What it covers:** the service, product, API or component the requirements are about.
2. **What it's for:** discussion, building it, connecting it to other systems, or running it in production. How precise each obligation needs to be depends on this.
3. **Who decides:** who can turn a hope into a firm promise, and who sets numeric targets. Without that, I'll mark those statements as "not yet adopted" rather than making them binding myself.

Once I have it, I'll:

- **Label every statement** by what kind it is: an observation, a hope (an untested assumption), a design choice, a firm promise, something already built, or something already checked. Each will show where it came from and its status. Nothing gets dropped silently: every original statement is kept, split, merged or retired, with a note on why.
- **Rewrite each firm promise precisely:** under what conditions it applies, who or what is responsible, what they must or must not do, the limits, and what happens when it fails and how recovery works. Targets get units, scope, a measurement window, exclusions and a named owner. Each promise also gets a way to check it.
- **Keep hopes and observations as they are.** Hopes stay framed as assumptions with a way to test them, not quietly upgraded to promises. Observations keep their date and source.
- **Give each gap one way forward:** block until it's resolved, investigate within a set limit, or accept it as a known risk with a named person who accepts it.
- **List open issues:** anything the document can't settle, plus any places where it depends on another system.
