# Coordination Fold: the ceremony, steps 3 to 10

Part of [the `coordination-fold` skill](../SKILL.md). Read this before the first commit of a fold (step 3), once the preconditions hold, and again on reaching each step from 4 to 10.

## Ceremony

3. Commit by explicit pathspec (`stage-by-explicit-pathspec`);
   lowercase-start subjects (commitlint).
4. `git fetch origin <default>`, then merge `origin/<default>` INTO the
   branch, where `<default>` is the repository's default branch
   (read from the remote and fetched first, then `git remote set-head
   origin --auto`, as the cut recipe does; `git symbolic-ref
   --short refs/remotes/origin/HEAD` then prints `origin/<default>`; a clone
   made before the default branch changed still names the old one until the
   refresh).
   Resolve the ref to a full sha in the same shell call as the merge, merge
   that sha, and write the merge message AFTER resolving, from
   `git log <head>..<sha>`: a remote-tracking ref moves whenever any hook or
   seat fetches, so a message written from an earlier reading names the wrong
   tip and the wrong content (two seats made this slip on one day, 2026-09-20;
   one merge message named #157 while the merge also carried #158).
   Probe the merge for silent stale-capture reverts (a clean merge can
   still revert an approved newer version — marker-probe suspicious
   files against the default branch) before pushing. When the default branch
   is merged into a recreated or already-folded branch, the merge is proved
   content-free only when `git merge-tree --write-tree origin/<default> <tip>`
   exits 0 and its printed tree id EQUALS `git rev-parse <tip>^{tree}` (the
   command prints a tree for every clean merge, content-changing ones
   included, so the equality is the proof, never the print): then say so in
   the pull request body and make no merge commit; otherwise merge
   (2026-10-02).
   The field notes resolve as a union of both sides' blocks in time order — unless
   the target branch's field notes were ROTATED since the snapshot, in which case keep
   the rotated file and run the semantic-merge skill's archive-coverage check
   (its step 10): diff every incoming block heading against the rotated field notes
   AND the rotation archive, content-grep before declaring a gap, and carry every
   genuinely absent block under a dated union note. Never filter by timestamp
   alone: the rotation's watermark commit is where to start looking, not the
   test, since a block authored on a third branch before the watermark and
   merged after it would be lost (2026-09-07). Two instrument defects caught at the
   2026-09-07 fold: a time key that failed on a heading written "16:xxZ" and
   sorted that block last (a tolerant key cures it), and a dropped blank line at
   one block joint that the markdownlint hook refused (MD032/MD022) — read the
   printed order before committing. Continuity records are edited on the primary
   by every seat while the fold snapshots them: each later edit re-dirties the
   primary, and the post-merge fast-forward of the primary succeeds only when its
   record files are byte-identical to the branch's blobs (`git cat-file` plus
   `cmp`; a DIFFERS line before the fast-forward is the tell), so the closing seat
   commits the continuity records LAST and mirrors any later edit by hand — two
   folds converged that way on 2026-09-06. A settings file the harness rewrites is
   held out of the sweep until its contract is verified or the owner rules on it;
   each hold is its own — a later harness rewrite is a new hold, never a
   continuation of an earlier one — and the hold's outcome (verified, or ruled and
   landed) is recorded on the live snapshot in the Director's handoff, never here.
5. Push with a 600s timeout; exit codes in-band and unpiped — a piped
   `$?` reads the pipe's tail, not the push.
6. Mark the branch's draft PR ready as the fold PR, under BOT identity
   (mint per merge-bot discipline).
   The body carries the **product-gravity line** (rule Action 3):
   `moved for teachers: … / moved for the Practice: …` — honest, no
   quota, drift made glanceable. The description uses the template's §Scope
   with the records-class intake declared
   ([`pr-lifecycle`](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-2-description.md) §Phase 2);
   cures batch into the declared settlement pushes, never one push per finding.
   A change never narrates its own state in the files it carries: the fold's
   records state what landed, and the branch's own state lives in the PR body,
   so a reviewer meets no sentence the merge itself made false (four of six
   findings on one fold, 2026-09-24; a pickup that said "first act: fold this
   branch" inside the branch whose merge made it false).
7. Arm a settle watch (Monitor) whose filter is loud on EVERY terminal
   state (`silence-is-never-liveness`). Full condition = the verdict
   `merge-bot merge` acts on, SETTLE-READY, which a fold meets as any pull
   request does: every reported check green, required by the default
   branch's rules or not; every status context those rules require green by
   name, read from the rules at run time; zero unresolved review threads;
   MERGEABLE; one review of any commit of the pull request; no review in
   progress; the quiet window elapsed. A fold that nobody has reviewed is
   refused, and the seat requests one review
   ([`pr-lifecycle`](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-2-description.md)
   Phase 2's review request policy); where the host's configuration reviews
   a ready pull request by itself, that review is the one. Each finding is
   dispositioned before the merge: an over-bar finding cures on the fold, a
   below-bar one is rejected with rationale or routed.
8. Bot REST merge at the FETCHED full head sha — fetched at merge time,
   never typed from memory, never expanded from an abbreviation — with
   `merge_method=merge`, never squash.
9. Cut the successor coordination branch per
   [`references/cutting-the-branch.md`](../references/cutting-the-branch.md):
   resolve post-fold `origin/<default>` ONCE and pass the same full sha to
   both the mint and the cut — two separate resolutions race a
   concurrent fetch, so the name records one tip while the branch
   starts at another and the lineage the name carries is false from
   birth:

   ```bash
   FOLDED="$(git branch --show-current)"
   NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
   git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
   git remote set-head origin --auto
   DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
   BASE="$(git rev-parse "$DEFAULT")"
   git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
   git push -u origin HEAD
   ```

   Never mint by transcription (the sha6 suffix is deliberate
   collision policy and the tool is its single source; F-161 records
   the break a hand-carried form caused). The cut is tree-preserving —
   dirty files carry across — and the primary now resides there.
   The folded branch (`$FOLDED`, read before the switch) is deleted at the
   cut once its local tip and its remote tip each read merged. The fetch
   above reads only the default branch, so probe the folded branch on the
   remote first, and fetch its tip into its tracking ref immediately before
   the proof and the delete:

   ```bash
   if git ls-remote --exit-code origin "refs/heads/$FOLDED" > /dev/null; then
     PROBE=0
   else
     PROBE=$?
   fi
   if [ "$PROBE" -eq 0 ]; then
     git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}" &&
       git merge-base --is-ancestor "$FOLDED" "$BASE" &&
       git merge-base --is-ancestor "origin/$FOLDED" "$BASE"
   elif [ "$PROBE" -eq 2 ]; then
     git fetch --prune origin && git merge-base --is-ancestor "$FOLDED" "$BASE"
   else
     echo "STOP: the remote read failed ($PROBE)" >&2
     false
   fi
   ```

   The probe exits 0 when the branch is on the remote, 2 when it is gone,
   and anything else on a failed read; the `if` captures that status, so a
   shell with errexit set still reaches the absent path. The block exits 0
   only when the proof holds, and any other status stops the cut. A branch gone
   from the remote counts as deleted: its stale tracking ref is pruned, and
   only the local proof runs. Then delete it locally by plain branch
   deletion, and, when the probe found it, remotely by the bot's API delete
   (`DELETE repos/{owner}/{repo}/git/refs/heads/<branch>`; a
   `git push --delete` runs the full pre-push gate), each read back
   absent. A tip that reads unmerged holds commits made after the merge:
   surface it, never delete it. Carry them into the successor by a merge
   commit, so they land at its fold, and only then delete the folded branch
   (four record commits reached a folded branch after the owner merged its
   fold PR by hand, 2026-09-26; one instance). After the merge, nothing is
   pushed to the folded NAME, whatever became of the ref: where the host
   deleted it at the merge, a push recreates it one commit beyond the fold,
   where it reads folded on the pull request and live on the remote and costs
   a second fold pull request (299 for one records commit, 2026-10-02); where
   the ref survived, it is retired through the proof above, and a push would
   only add to what the proof must carry. The successor is cut first and
   records go there. A foreign index lock on the primary holds only the local commits
   and this rotation; the pull request's landing (records pass, ready-mark,
   review, settlement, the bot's merge) touches no local index and proceeds.
   GitHub's auto-delete of a merged head is
   not relied on: both folded heads of 2026-09-27 survived their merges
   (`worktree-hygiene` §3). If the default branch moves again during or just after the ceremony (a
   lane PR merging mid-rotation), merge `origin/<default>` in and rebuild promptly: until
   that merge, the primary's dist and its generated read models run the
   pre-merge contract. Two things reach the primary at different moments: a
   rule, plan or hook command is read from source and arrives with the merge of
   the default branch (step 4, or a quiet window between folds, which the
   rotation rule allows), while compiled tooling arrives only with the rebuild
   after it (a `PreCompact` hook registered on the default branch was absent from
   the primary at that day's compaction, 2026-09-25, because the default branch
   had not been merged in there); until the rebuild every seat's primary-dist
   tooling (renders, watchers, sends) is one contract behind — cosmetic for
   render-time formats, load-bearing the day a change alters event files (worked
   instance 2026-08-01: cross-branch format skew read as read-model drift).
10. **Refresh every branch-labelled surface**: stop and re-arm the
    heartbeat loop with the new `--branch` label; append the fold entry
    (with the same product-gravity line) to the Director seated block,
    where a Director is seated, AND as a dated entry under Next Safe Steps
    in the tracked continuity index
    (`.agent/memory/operational/repo-continuity.md`) — the pickup path for any checkout, since the machine-local
    record is finer grain a successor elsewhere cannot read (a reviewer
    found the pickup map unreachable when the journal had stopped two days
    earlier, 2026-09-08); commit the fold entry by pathspec as the
    successor's first records commit, push it, then open the successor's
    draft PR under BOT identity (GitHub refuses a pull request with no
    commits ahead of its base, so the draft cannot open at the cut,
    2026-09-27); broadcast the rotation on the canonical comms
    stream so every seat re-homes. Then read the fold's clock from the API,
    never from the seat's sense of time:
    `pnpm --silent agent-tools coordination fold-clock --pr <fold PR> --successor <the successor's pushed sha>`
    prints one line (the ready-mark, checks green on the same required
    contexts the door reads, each vendor round, the merge, the successor's
    arrival on CI, every interval in minutes from the ready-mark); paste it into the fold's
    review-cost ledger row's Notes (a seat's reading of the push gate was
    wrong by three times, the retrospective of 2026-10-10; the owner's bound
    on a fold is ten minutes of wall time, his word of that day). A fold entry is a few lines of state (the
    merge sha, the successor's name, the gravity line), never a narrative of
    the fold: every sentence written here is a claim the next fold's reviewers
    price. A broadcast filled from a template by substitution is re-read whole
    before posting, not only at its placeholders; a template keeps every
    sentence that was true when it was written ("one review round" survived
    into a fold that took three, caught before posting, 2026-09-17).

**A fold that cuts no successor.** Where the owner's word is that no successor is cut, step 9
ends at the folded branch's merge proof and deletion: no name is minted, no branch is cut and
no draft opens. The cut is what moves a checkout off the folded branch, and git refuses to
delete a branch still checked out, so once the merge proof holds, and immediately before the
delete, the checkout that holds the folded branch detaches at the tip step 9 resolves
(`git switch --detach "$BASE"`, with `FOLDED` and `BASE` read as there, `FOLDED` before the
switch). Where the primary stays on `main`, that checkout is the coordination worktree;
where a primary shared with other seats holds it, the detach is announced on the stream
first and made when no seat has said it is mid-commit there, as
`coordination-branch-rotation` requires of the cut. The detach carries uncommitted files
across as the cut does, and refuses rather than overwrite one. A tip that reads unmerged is
surfaced and never deleted; with no successor to carry its commits, they go by a lane pull
request. Step 10 keeps two acts, the fold entry and the fold clock. The fold entry is a dated block under Next Safe Steps
in `repo-continuity.md`, saying that no successor is cut and on whose word. It is committed on the folding branch before the ready-mark, because no successor exists to
carry it, and that block is the fold entry. It carries no merge sha, which does not exist when
it is written: it names the fold's pull request and the word, both true before and after the
merge, so it is not a sentence the merge makes false. The fold clock is read without `--successor`. Until a coordination
branch is cut again, records go to a lane branch by pull request. Four instances: the folds of
oaknational#1113 (2026-11-30), and #1231, #1232 and #1233 (2026-12-12). The second of these was
at the owner's word: "Update and merge the OCE coordination branch, don't cut another one". Prediction: the next fold
that cuts no successor follows these steps without improvising; falsifier: such a fold again
invents where its fold entry goes.
