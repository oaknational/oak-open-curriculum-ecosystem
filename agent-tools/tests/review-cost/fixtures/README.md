# review-cost fixtures

REST recordings of three pull requests of `oaknational/oak-open-curriculum-ecosystem` that the
review-cost ledger (`.agent/memory/operational/review-cost-ledger.md`) priced when the gate read
GitHub's GraphQL API. `rest-pricing.integration.test.ts` reads each through the REST harvest and
expects the ledger's price. Tests never call GitHub or git.

Each file holds two things, recorded on 2026-12-10 after every pull request had merged:

- `requests`: GitHub's answer to each `gh api -X GET <path> -f <key>=<value> …` read the harvest
  makes (`pulls/{n}`; `pulls/{n}/commits`, `pulls/{n}/reviews` and `pulls/{n}/comments`, page by
  page; `git/matching-refs/heads/{base}`), keyed as `rest-replay.ts` keys it. Each answer is
  projected to the fields the harvest reads (`number`, `head`, `base`, `sha`, `ref`, `body`,
  `commits`, `commit`, `committer`, `date`, `id`, `node_id`, `user`, `login`, `state`,
  `commit_id`, `pull_request_review_id`, `in_reply_to_id`, `object`) and otherwise unedited.
- `diffs`: what the gate's own diff reader (`gitDiffStat` in `src/review-cost/git.ts`) gave for
  each push the gate measures, run over the pull request's head fetched into this checkout.

One edit: the ledger row for #1199 was read from the gate's hold at the push, before the seat's
reply on a review thread (review comment `4826294238`, 13:52 UTC on 2026-12-07) was posted. That
reply is removed from the recording, so the recording is what GitHub held when the ledger's price
was read. Read with the reply, #1199 prices at 144.16. #1112 and #1207 are unedited, and price at
their ledger rows' numbers as recorded.
