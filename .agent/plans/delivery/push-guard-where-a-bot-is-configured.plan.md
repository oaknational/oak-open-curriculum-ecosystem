---
id: push-guard-where-a-bot-is-configured
node_type: delivery
name: "An agent's plain push is refused where the checkout names a bot"
overview: "The command guard refuses a push that an agent runs with plain git, and names the bot's commands, only in a checkout whose own configuration names a merge bot. A checkout with no bot is untouched. The guard's matcher, its refusal text and its policy file each need an addition before the entry can be written."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: organisational-identity-below-the-tree
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-11-28
---

# An agent's plain push is refused where the checkout names a bot

The evidence and the proposal this node builds are in the exploration report
[`unguarded-acts-and-stale-entry-points-exploration-2026-11-28.md`](../../reports/unguarded-acts-and-stale-entry-points-exploration-2026-11-28.md).
The owner decided the shape on 2026-11-28, by question prompt, and the decision is recorded in
the thread record `continuity-memory-and-knowledge-flow`.

## Goal

In a checkout whose configuration names a merge bot, an agent that runs `git push` itself in
that repository is refused at the tool call, and the refusal names the two commands that push
as the bot. In a checkout with no such configuration, nothing changes. In neither is a push
the owner types refused, nor the push the bot's own tool makes, nor a push aimed at another
repository.

## The problem

- **The gap.** The rule
  [`bot-identity-on-third-party-systems`](../../rules/bot-identity-on-third-party-systems.md)
  says a push goes "through the transport the estate's identity contract names", and "where
  that is the bot", through `merge-bot push`. In this estate the contract names the bot. The
  plain push still succeeds, under the operator's own sign-in, from every agent shell.
- **The evidence.** Two seats, two days apart, pushed plainly. Each was found by a reviewer
  afterwards, and three written homes of the lesson stood between the first and the second.
  On the day of the second, every act that a guard refused went right at the first refusal.
- **Who it costs.** The operator, whose name appears on writes an agent made, and the
  colleagues who read that log.
- **The mechanism, as the report's hypothesis.** A seat makes its first push from what it
  knows about git, at a moment when no text of the estate is in front of it.
- **The constraint.** The owner, 2026-11-28: "A checkout on another machine may have
  different Oak bots, on another it may use non-Oak bots, on many it could use no bot at all,
  the bots are not mandatory because that would prevent the repo being useful open source
  software for other people and organisations. We must always distinguish between repo general
  guidance and instance specific guidance". A tracked entry that refused every plain push
  would break a checkout with no bot. Asked which form to build, the owner chose the entry
  that is tracked and applies only where the checkout's identity configuration names a bot.

## User groups and value

- **The operator of a checkout with a bot** sees only their own writes under their own name.
- **A seat arriving fresh** is refused at its first wrong act, with the right command in the
  message. It does not need to have read the skill that holds the route.
- **The operator of a checkout with no bot** sees no change: a push works as git intends.
- **Readers of the forge's activity log** can tell an agent's push from a person's.

## The guard's condition is wider than the rule's

This is the sentence the owner is asked to read before ratifying. The rule's condition is the
estate's identity contract naming the bot as the push transport. The guard's condition, as
decided, is the clone's merge-bot configuration being present. In this estate the two are the
same thing. They differ in two cases the rule allows:

- an estate whose contract routes pushes to the operator's shared identity while a merge-bot
  configuration exists for the bot's other writes;
- a maintainer's personal bot wired as the ambient push credential, where a plain push is
  already a bot push.

In both, the guard as decided refuses a push the rule permits. This node builds the decision
as given and names the consequence. If either case is wanted, the configuration gains a
declared value for it in the pull request that needs it, and this node does not design that
value.

## Mechanism

What exists, read from the code on 2026-11-28 and checked by this node's reviewer. The
implementer reads it again before relying on it.

- The guard evaluates a shell command against `hooks.preToolUse.blocked_patterns` in
  `.agent/hooks/policy.json`, through `evaluateBashCommand` in
  `agent-tools/src/hook-policy/evaluate.ts`. Evaluation is a pure function of the command and
  the entries. The loader reads the sections it knows and ignores any other.
- An entry can match one invocation by its parsed arguments. A pattern of that kind must name
  an option or an operand: `readArguments` in `argv-pattern.ts` returns nothing for a pattern
  that names only the subcommand. So "any push" cannot be written today, and neither can "any
  push that lacks the dry-run option", because the grammar holds required options only.
- The refusal text for an entry with a concept ends by telling the reader not to swap in a
  sibling command (`blocked-patterns.ts`). A refusal whose purpose is to name the replacement
  commands contradicts that ending.
- The evaluator knows one fact about the checkout today, and only for written content: a
  content group may set `excludes_other_repositories`, and the dispatcher resolves whether a
  file lies in another repository at a seam, through the injected probe of
  `repository-identity.ts`, by file reads and with no process.
- A checkout names its bot in `.github/merge-bot.json` at the clone's primary checkout. The
  file is untracked. `agent-tools/src/merge-bot/repo-config.ts` reads and validates it, and
  does not tell an absent file from an unreadable one. The tool finds the primary checkout by
  a git process.
- `validate-policy-reappraisal` reads the two existing sections and no other.

What is added.

1. **A pattern form for a subcommand with any arguments, less the invocations that write
   nothing.** It reads the same parsed invocation the two forced-push entries read.
2. **A refusal form that names replacement commands**, for an entry whose cure is another
   command and not a reappraisal of the act.
3. **A section of the policy file whose entries apply only where this clone names a merge
   bot.** The section carries the condition. No entry carries one, so no set of conditions
   exists to grow.
4. **The fact**, resolved once and only when a push invocation asks for it, at a seam beside
   the existing one, through the same injected probe. It has three values, and each is
   decided here: the file is present, readable or not, and the section applies; the file is
   absent, and it does not; presence cannot be read, and it does not, because this guard
   routes an identity and must never stop a checkout with no bot from pushing.
5. **The primary checkout, found by file reads.** The guard climbs to the repository's common
   git directory as `repository-identity.ts` does, and a test pins that this names the
   directory the tool's git call names, for a worktree.
6. **Which repository.** The entry applies to a push in the session's own repository. A push
   aimed at another repository, by `-C` or after a change of directory, is outside it, as
   content written into another repository is outside a content group that says so.
7. **The reappraisal validator reads the new section**, and a validator beside it fails if a
   push entry sits in the section that applies everywhere.
8. **One entry** in the new section: a push, with its concept, the rule as its citation, and
   `merge-bot push` and `merge-bot retire` as its replacements.

A build that has not been rebuilt ignores the new section, so the entry binds a checkout only
after its rebuild and can never bind one without its condition.

The rule
[`hook-policy-substring-discipline`](../../rules/hook-policy-substring-discipline.md) says a
change to an enforcement surface is made from a fresh context, with a first-hand probe of what
fires and what does not. This lane opens in one.

## Acceptance criteria (each with a proof)

1. With the configuration file present, whether or not its content can be read, a push with
   `-C` to the session's own repository, a push after `&&` or `;`, and a delete made by a
   push are each denied, and the message names both bot commands and does not tell the reader
   to avoid a replacement. `repo-safe`: unit tests of evaluation with the fact injected,
   written first and seen to fail.
2. With the file absent, or with its presence impossible to read, each of those commands is
   allowed. With the file present, a push with the dry-run option, a push aimed at another
   repository, and a command whose text only mentions the words are allowed too. `repo-safe`:
   the same suite.
3. The fact reads present, absent and cannot-tell correctly, from a primary checkout and from
   a worktree. `repo-safe`: unit tests over an injected probe, as
   `repository-identity.unit.test.ts` does. No test touches the disk.
4. The canonical policy holds a push entry only in the conditional section, and every entry
   there has its replacement text. `repo-safe`: the two validators of addition 7 in the
   chain, each predicate unit-tested on injected entries.
5. The forced-push and staging entries behave as before. `repo-safe`: the existing suites
   unchanged and passing.
6. In a checkout with a bot, `merge-bot push` run by an agent completes with the guard built,
   and a push the owner types is not refused. `owner-held`, because both are observations of
   a running session in one checkout: the implementing seat verifies the first and the owner,
   who types the command, the second, each recorded, dated, in the pull request's working
   notes.
7. The lifecycle skill, which already states the route conditionally, and the merge-bot
   reference pages say that the guard exists and where it applies. `repo-safe`: the diff and
   the link validator.
8. The first push made by the next seat that works in a guarded checkout, on a host whose
   adapter enforces the policy, is the bot's. `owner-held`: that seat reads the forge's log
   after its first push and records the one observation in the thread record
   `continuity-memory-and-knowledge-flow`. This is the report's own return contract, and it
   is one observation.

## Todos

1. Before any code, in one sitting with the owner present for one typed command: what the
   guard sees of a typed command and of the tool's child process. The result opens the first
   pull request's description. If the guard sees the tool's own push, the node returns to
   sketch.
2. First pull request: the pattern form and the refusal form (additions 1 and 2), with their
   tests. No policy entry changes, so no command is newly refused.
3. Second pull request: the section, the fact, the two validators, the entry and the pages
   (additions 3 to 8). A code-expert read before execution, and a Copilot review requested,
   since it is guard tooling.

## Out of scope

- A step in git's own pre-push hook. The report gives the reason: that hook cannot tell the
  owner's typed push from the agent's.
- A policy file kept per checkout. The owner chose the tracked, conditional entry.
- The other acts the report found unguarded: the sweep before a merge, the napkin, a promise
  to the owner.
- Any change to which forced-push or staging commands are refused.
- Hosts whose adapters do not enforce the policy. The policy file's `platform_support` says
  which do, and parity for Codex is the node
  [`codex-pretooluse-guard-parity`](codex-pretooluse-guard-parity.plan.md).
- The rule `deletions-never-ride-a-push`, which tells every agent to delete a remote branch
  with the bot's tool and so cannot be met in a checkout with no bot. It is a rule's text and
  is routed to the next doctrine pull request.

## First-principles check

Shape: the tests prove this repository's matcher, evaluator and seam over injected inputs,
never git, the platform or the disk; the two observations no test can make are typed
`owner-held` and say who makes them. Landing path: the guard runs from the built output, so
the change binds a checkout after its rebuild; the two validators join the chain that
`pnpm repo-validators:check` runs. Vendor literals: `.github/merge-bot.json`, the
parsed-argument kinds and `excludes_other_repositories` were read from the code on
2026-11-28; what the guard sees of a typed command was not verified and is todo 1.
Optionality: the section's place, the three values of the fact and the repository it applies
to are decided above; the one matter left to the owner has its own section. Record consumer:
no ledger or register is added. Rules tier: the testing directive's ban on disk and process
in tests shapes criteria 3 and 4, and the wider condition is stated, not smoothed over.
