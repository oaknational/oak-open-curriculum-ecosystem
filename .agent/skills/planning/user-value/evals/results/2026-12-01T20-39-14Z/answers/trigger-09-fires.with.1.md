I couldn't find the queue or its scheduler, so I haven't written a value model. The working directory (`<workspace>`) is empty. The repository around it holds only `.gitconfig` and git metadata, with no commits, source files, specs or docs.

I could write one from general assumptions about queues, but the result would just list ordinary queue features as if they were benefits. Any link to wider capabilities would also be made up. That's the mistake this method is meant to avoid.

To go ahead, I need one of these:

1. **The code's location:** a path or repo for the queue and the scheduler that uses it.
2. **Its contract or spec:** for example, how it orders items, whether it delivers each item at least once or exactly once, how it limits capacity and pushes back on producers, what it guarantees about concurrency and storage, and how it fails.
3. **The scheduler's needs:** what the scheduler is trying to do (fairness, deadlines, retries, recovery after a crash) and what it currently does without this queue.
4. **Any wider goal:** if the queue is meant to support something bigger (such as reliable job processing or multi-tenant isolation), who owns that goal and what evidence exists.

Once I have that, I'll write up:
- the scheduler's usage scenarios: what goes in, what state is kept, what comes out, how it fails, and what the caller must do;
- the queue's limited promise to the scheduler, with each guarantee linked to the scheduler need it serves;
- how the queue's contract enables the scheduler's capabilities and what those capabilities are used for, keeping tested behaviour separate from usefulness that is only claimed;
- places where both parts could be correct on their own but still not work together;
- acceptance checks, open gaps, and what would reopen the model.

If the code is somewhere outside this directory, give me the path and I'll start by reading it.
