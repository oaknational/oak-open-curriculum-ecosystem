I couldn't find the queue. The working directory is empty, and the repository above it contains only `.gitconfig` and git metadata. There's no queue code, spec, contract or scheduler in it.

I'd rather not make up a queue and then write a value model for it. That would produce statements like "the scheduler relies on FIFO ordering" with nothing behind them, which is the exact failure this method is meant to prevent.

**What I need from you (any of these will do):**
1. **Where the queue is:** a path, repo, branch, or pasted source, spec or README.
2. **Which scheduler uses it:** its code or a description of how it calls the queue (enqueue, dequeue, peek, ack, timeouts and so on).
3. **The "wider capabilities" you mean,** if you have them in mind. For example: job fairness, retry and recovery, multi-tenant isolation, or user-facing processing-time promises.
4. **Any existing stories, tickets or acceptance criteria** I should keep rather than replace.

**What you'll get once I have it:**
- **The consumer's purpose:** what the scheduler is trying to do with the queue, and under what load, concurrency and failure conditions.
- **The queue's guarantees, with their limits:** ordering, delivery semantics (at-most-once, at-least-once, exactly-once), capacity and backpressure, blocking or timeout behaviour, thread safety and durability. Each will say whether it was **observed in code or tests** or only **asserted in docs or intent**.
- **What the scheduler must do in return:** for example, handle duplicates, make sure every dequeued item is acked, and respect capacity limits.
- **A usage scenario covering inputs, state, results and failures.** This checks whether a correct queue still leaves the scheduler usable. Problems can show up only at that boundary, such as head-of-line blocking, priority inversion or lost wake-ups.
- **Typed links from queue to scheduler to wider capabilities.** Each link will say whether the queue only makes a capability possible or actually causes the outcome. For example, "Ordered delivery makes fair dispatch possible" is not the same claim as "the queue makes jobs fair". I'll also list the assumptions and what would break each link.
- **What evidence backs each link and where the gaps are:** which claims tests already show, which need integration evidence at the scheduler, and which outcome claims are only hypotheses so far.

Point me at the code or paste it and I'll write the model from that.
