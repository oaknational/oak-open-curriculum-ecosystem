---
classification: situational
description: Where does a new capability land? Ordered decision procedure — audience set first, then payload shape × disclosure need, trigger recognisability, companion pairs, the family test, and the vendoring gate. Apply when landing, converting, or re-homing any skill, rule, subagent, hook, or validator; not for content edits within an already-landed home. Worked pair — complex-merge (skill) and pre-merge-divergence-analysis (rule) share one trigger; payload shape decides (invariant → rule, procedure → skill). Failure shapes it exists to prevent — two landing conventions authored concurrently; an improvised cross-lever binding outside the companion-pair pattern.
trigger: surface:lever-authoring — Landing, converting, or re-homing a capability; not landed-home edits
globs:
  - .agent/rules/**
  - .agent/skills/**
  - .agent/sub-agents/**
  - .claude/agents/**
  - .agent/hooks/**
---

# Capability Landing Decision Procedure

Where does a new capability land? This procedure answers at authoring
time the question the estate used to answer by tacit knowledge — the
consumer that runs at every landing is the landing decision itself.
It is R2 of
the WS0 skills-estate recommendation (an OCE report, 2026-08-02),
adopted at the owner's full ruling 2026-08-02; it succeeds the
interim landing guidance, whose sunset fired at that ruling.

The Practice's agentic levers form one disclosure-and-hardness
gradient: always-loaded directives and rules → trigger-loaded rules →
summoned skills → dispatched subagents → zero-context hooks and
validators. Every summonable lever exposes the same interface to the
one constant routing consumer, the what-applies-now decision: a name
and a description (the bar:
[skill-naming-and-description-quality](skill-naming-and-description-quality.md)
§Scope), a binding mode, and a trigger. Hooks and validators sit past
the interface's end — zero-context by design, enforced rather than
routed. This procedure places a capability on the gradient; the
estate's metabolism moves it later — a placement is a starting point,
not a life sentence.

## Trigger

Fires when landing new standing capability into the estate — a
skill, rule, subagent, hook, or validator — and when converting or
re-homing an existing one. The recognisable surfaces: creating files
under `.agent/rules/`, `.agent/skills/`, or a subagent definition
directory; editing hook or validator configuration; and the moment a
capability's home is being chosen. It does not fire for content
edits within an already-landed home.

## Source channels (owner ruling 2026-08-03)

Verbatim (given in OCE): "no skills should be vendored, we have Oak skills, we have
skills installed with npx skills add or pnpm skills add that is
it." (the commands as the owner typed them, in prose) Read host-neutrally: an estate's own skills, and skills the installer
manages. Exactly two legitimate skill channels exist: **repo-authored
skills in-repo**, and **installer-managed Vendor skills** via
`pnpx skills add`, whose lifecycle (provenance, updates, drift)
belongs to the external skills machinery. Content copied into the
estate outside those channels is out-of-policy: it is removed or
re-homed through the installer, never grandfathered. Installer-managed
payloads are not locally patched (a local edit forks unmanaged
content) — defects route upstream. This ruling bounds
SOURCES; it does not waive
[`third-party-skills-require-security-review`](third-party-skills-require-security-review.md),
which still fires at every adoption moment.

The installer channel is for a skill that no official plugin or connector
carries (owner ruling 2026-12-01, given in OCE, verbatim: "Any skill that
could come from an official plugin or connector should be removed"). Where a
vendor publishes its skills through a harness vendor's official marketplace
or connector, each contributor installs that plugin or connector, the estate
tracks no copy, and the host's contributor documentation lists the suggested
ones (OCE: `docs/engineering/mcp-servers-for-contributors.md` §Vendor skills).

## Overlap and de-duplication (owner ruling 2026-08-03)

Rules, skills, and subagents can overlap in intent and content. When
a disambiguation or de-duplication question arises between them, the
skill is favoured as the single source of truth — the owner's
operative words: "if a question of disambiguation or de-duplication
arises, favour skills as the SSOT, with evals". The ground is
mechanical, not stylistic: of the three levers only skills natively
support evals, so substance homed in a skill is substance the estate
can test and iterate against measured behaviour. The other levers
point rather than duplicate — consistent with step 5's companion
pair, where the rule half carries the invariant and the pointer
while the procedure's substance homes in the skill.

## The procedure, in order

1. **Audience set first.** Which audience does this capability
   serve? `.agent/skills` is the Practice skills corpus — about
   creating the repo, its contents and mechanisms, and enabling
   future mechanisms, not about the product's content (owner
   partition, 2026-08-02, given in OCE). Product- and end-user-facing
   capability is a separate domain, audience, and delivery mechanism
   (OCE's first version was its plugin marketplace manifest; since
   2026-10-21 its plugins are released from oaknational/oak-ai-plugins). A
   capability that fits no existing audience set does not stretch one — a new set
   lands deliberately, recorded in the audience-set registry in
   [the Practice skills corpus README](../skills/README.md).

2. **Payload shape.** Is the payload a standing invariant small
   enough to afford in always-loaded context, or a multi-step
   procedure that is not? Do not reason from the tier gloss "rules
   are the always-loaded tier" — RULES_INDEX carries both always-on
   and trigger-loaded rows, so lever choice does not follow from
   loading mode alone.

3. **Disclosure need.** Always in force, loaded on a trigger, or
   consulted at dispatch? Cross this with payload shape: an
   invariant on a trigger is a trigger-loaded rule; a procedure on a
   trigger is a skill. The corpus's own hard case is the worked
   adjudication: `complex-merge` (skill) and
   `pre-merge-divergence-analysis` (rule) fire on the SAME trigger —
   100+ files changed or 10+ dry-run conflicts — and payload shape
   decides them: the rule carries the invariant (always analyse
   before merging), the skill carries the procedure (how). The
   remaining disclosure arms complete the table: judgement consulted
   at dispatch — a fresh context applying a lens at a decision
   moment — lands as a subagent; enforcement that must hold with
   zero context lands as a hook or validator, a check in the gate
   chain rather than prose, landed with its covering test.

4. **Who recognises the trigger?** A trigger-bound landing is sound
   only when the *loader* — a path match, a tool-call match, a
   session-shape flag, or an always-invoked ceremony skill — can
   recognise the moment. When recognition depends on the agent
   noticing "I am now in situation X", the agent must already
   remember the capability to know to load it, which is the failure
   it exists to prevent; land it always-on or bind it to a loader
   that fires mechanically.

5. **Companion pair.** Procedure-shaped content that must always be
   in force lands as a skill plus a paired rule, declared as one
   landing, each half carrying a pointer to the other. Never
   improvise the binding. The estate's current always-active
   bindings (`commit`, `napkin` — frontmatter improvisations on the
   retiring `classification` field) are this step's harm evidence,
   not its exemplar: each converges to a declared pair at its next
   touch.

6. **Individual or family** (skills only). A family bundle exists
   only on the mechanical test: two or more skills sharing bundled
   files that are not independently usable. Everything else lands
   flat. A collection is a marker, not a test.

7. **Owned or installer-managed.** External capability arrives only
   through the installer channel (§Source channels) into the adapter
   tier (`.claude/skills/`, `.agents/skills/`) in the installer's own
   layout, never into the canonical corpus. The
   adoption gate applies:
   [third-party-skills-require-security-review](third-party-skills-require-security-review.md)
   for the security review, and
   [skill-naming-and-description-quality](skill-naming-and-description-quality.md)
   §Trigger for recording description quality at the gate.

## Landing checks

- **Name and description** meet
  [skill-naming-and-description-quality](skill-naming-and-description-quality.md)
  — the bar binds skills, rules, and subagents alike.
- **Current requirements only**: a rule or a skill describes what is
  required now, never how the requirement came about. The owner's
  words: "Regarding history in rules, there should be none of that,
  same for skills, they must describe current requirements, not the
  evolution that arrived at them." Dated incidents, worked instances
  and the record of earlier rulings belong in the napkin, a report or
  a decision record, not in the payload.
- **True of every checkout**: the payload states what holds for anyone
  who clones the repository, on any machine, in any organisation
  (`principles.md` §Any User, Any Machine). Which bot a checkout pushes
  as, whether it has one, which credential, which named model a
  subscription offers and what a remote or branch is called are facts
  about one checkout or one operator; the payload names the role and
  the route ("the route this checkout's identity configuration names",
  "the default branch", "the most capable model available"), and the
  instance fact lives in untracked per-checkout configuration or the
  operator profile.
- **Status-independence**: the payload's operative prose must not
  depend on a terminal status that can die silently (a ticket state,
  a "current" pointer, an in-force marker). Restate it
  status-independent, or bind the dependence to the surface that
  owns the status
  ([no-moving-targets-in-permanent-docs](no-moving-targets-in-permanent-docs.md)).
- **Consumer with element**: every organisational element the
  landing introduces (a directory shape, an annotation, an index
  entry) lands WITH its mechanical consumer in the same motion —
  organisations decay without consumers.
- **Rules land whole**: a rule mint lands its canonical file with
  its frontmatter declaration and the four forms rendered from it
  (the three platform adapters and its RULES_INDEX row,
  `pnpm portability:fix`) in one commit; a trigger-loaded landing
  with no loader entry is a deleted rule.

## Falsifier

Runnable at every landing: landing-convention divergence recurring
after adoption — two conventions authored concurrently again, or a
cross-lever binding improvised outside the companion-pair pattern —
means this procedure failed its one job. Route the instance to the
Director with both artefacts named.
