# PR Lifecycle: after the merge

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this after a pull request has merged.

## Phase 8 — After merge

**Every merge gets its own fleet broadcast, no exceptions** (obligation
recorded 2026-07-2x: a bot merge went unbroadcast for 40 minutes and left a
peer seat disposition-blocked on state it could not see). In a cascade of
merges, post-merge harvest custody is assigned PER PR — name who owns each
merged PR's Phase-8 harvest in the broadcast, and late findings route to
follow-up branches, never to merged ones.

**Merge auto-delete overrides recorded dispositions** (worked instance: a
merge auto-deleted a remote coordination branch despite a "branch lives on"
disposition, leaving the primary tracking a deleted ref). A branch never
survives its PR's merge: work that continues goes on a new branch with its
own PR (a coordination branch's successor is cut at the fold), and no
disposition text binds GitHub's delete-on-merge setting.

**One post-merge harvest before stand-down.** MERGED ends the merge-state
question, not the feedback stream: a bot round composing at merge time still
posts findings on the merged code minutes later. Apply item 4's measured
predicate ONCE after MERGED (one final full harvest once no expected
reviewer has an outstanding request and no live run is observed, any
unavailable run surface named; the owner's credential request registered on
the owner never holds it); route any real finding to a follow-up
branch, never to the merged PR's branch. The owner's settled word from his
own visibility supersedes the read (owner ruling, 2026-07-2x): when he says
it is settled, it is settled.

`worktree-hygiene` §3/§6 owns the cleanup: remove the worktree and delete the
branch (content-verified, owner-authorisation-gated for destructive ops);
update continuity surfaces; close claims. A merged branch whose tip is a
proven ancestor of the default branch is deleted as the bot with
`merge-bot retire`, with read-back and no ask, never `git push --delete`;
the owner's authorisation gates only a deletion outside that proven class.
Remove the worktree first: `retire` refuses a branch that a worktree still holds
and names the worktree to remove, and it deletes the local branch with the
remote one.

**A follow-up pointer named at lane close is mirrored into a TRACKED home
before the lane closes** — the owning plan node's dispositions table, or the
thread record the pickup seat reads — and the lane-closed comms event points
at that home rather than carrying the pointer alone. Comms events are
untracked by design and rotate (ADR-199, PDR-094); fourteen pointers from
three lanes (2026-09-04/05) lived only on lane-closed events until the
consolidation of 2026-09-06 recovered them. The Director applies this to its
own closes from 2026-09-06.

**A superseded pull request closes only when every surviving delta has a successor.** Each
change it carried is either in a merged successor or has an evidenced supersession. Matching
commit ids are not the test: a squash merge changes them.
