# PR Lifecycle: harvesting feedback

Part of [the `pr-lifecycle` skill](../SKILL-CANONICAL.md). Read this each time review feedback is read.

## Phase 3 — Harvest EVERY feedback surface (the step most often botched)

Immediately after opening — and again after every push — pull all four
surfaces. Partial reads produce false "no problems" verdicts. Where the PR is
linked to a ticket, the ticket's comments are a fifth surface: a
collaborator's bots comment on Linear tickets instead of on PRs (owner,
2026-08-11: "start monitors watching for changes in Linear tickets, Matt's
bots are commenting on them instead of on PRs"), so a "settled" PR can carry
unharvested findings sitting on the ticket; fold ticket-borne commentary into
the round tally before any settle signal, with a change monitor on the lane's
live tickets where the platform is in use.

1. **Review threads (the authoritative comment surface)** — GraphQL
   `pullRequest.reviewThreads`, reading per thread `isResolved`, `path`, and
   the comments connection with each comment's body and its originating
   review's commit binding — i.e. the first comment's
   `pullRequestReview { commit { oid } }` — the field the review-round
   state machine's tally store (item 2) is built from.
   `reviewThreads(first: 100)` is the API MAXIMUM, not "all" — a PR past
   100 threads needs pagination or the harvest silently truncates. REST issue
   comments MISS inline bot threads (Copilot, Bugbot); a REST-only read is the
   canonical way to falsely conclude "no comments". Worked failure 2026-07-02:
   two REST comments were triaged as "noise" while four unresolved Copilot
   threads and a failed Sonar gate sat unread.
2. **Issue comments and reviews** — full bodies, never truncated skims, AND
   each review's own `commit.oid` retained alongside its body (compare the
   FULL oid to the tip by prefix: GraphQL's `abbreviatedOid` is seven
   characters and a poll that waits on it can wait on nothing, 2026-09-2x;
   silence from a wait is never "no review") (the paged
   `reviews` connection carries both) — the binding the state machine's
   tally (item 2) buckets body findings by; a Sonar gate summary or a bot
   capability notice lives here. Read this surface UNFILTERED, every time
   (owner, 2026-08-12, verbatim: "never ever filter reviews, ever. That means
   accepting some noise about exhausted quotas, so be it, better that than
   missing feedback"): no login filter, no state filter, no tip filter on any
   review read at any point in a drive — a read selected on one bot's login
   left four changes-requested reviews under a colleague's identity invisible
   until the merge ruleset bounced the merge. A narrow read is lawful only
   AFTER an unfiltered read in the same breath has enumerated the full set.
   And the suppressed block is harvested as if it were the review body,
   every round: two suppressed findings left silent on one PR came back as a
   headline comment on the merged PR two weeks later and were raised again on
   its successor (2026-09-02). The dual of item 1's REST-only failure: a
   reviewThreads-ONLY harvest also structurally undercounts — Copilot's
   "suppressed low-confidence findings" live only in review submission
   bodies with no thread state, and those suppressed findings have run real
   at a striking rate. A thread never auto-outdates when its fix lands in a
   DIFFERENT file than the anchored line — reply with the actual fix
   location and resolve manually, or it reads unaddressed forever. Read
   the reviews surface unfiltered, every time (owner, 2026-08-12: "never
   ever filter reviews, ever"): no login, state or tip filter on any
   review read; a narrow read is lawful only after an unfiltered read in
   the same breath has enumerated the full set.
3. **All checks** — `gh pr checks`, including the external ones (SonarCloud,
   CodeQL, Vercel, Cursor Bugbot, Codex). A failed check's _first_ failure is
   the root to chase: a 20-second `install` failure cascades into skipped
   builds and a failed deployment — fix the root, not the echoes. CodeQL
   alert reads are ref-scoped: the per-number GET returns `state=null` when
   no default-branch instance exists; the authoritative read passes
   `?ref=refs/pull/N/merge`, and any recorded verdict names the ref it was
   read against in the same sentence. GraphQL `statusCheckRollup` can show
   a STALE "Vercel pending" long after the deployment finished — the
   commit-status REST API is the ground truth for status-context checks.
4. **Sonar quality gate** — when it fails, pull the ACTUAL issues
   (`search_sonar_issues_in_projects` with `pullRequestId`, per the
   `sonarqube-mcp-instructions` rule) and read each flagged site. The gate
   summary names conditions; only the issue list names the work. Sonar on
   this repository is automatic analysis (server-side, fired by the push
   webhook; no CI scan step), so the required "SonarCloud Code Analysis"
   check can stay absent forever when the webhook drops: the ruleset shows
   it "expected", the merge endpoint refuses, and everything else is green
   (PR #465, 2026-07-21). Docs-only PRs are analysed too, so absence never
   means not-applicable. A settle watch therefore checks BOTH that no check
   is pending AND that Sonar's public API reports a verdict for the PR
   (`api/qualitygates/project_status` with the pull-request key returning a
   status other than NONE); a checks-only watch calls "settled" too early.
   The cure for a dropped trigger is an empty commit pushed to re-fire the
   webhook; analysis follows within minutes.
