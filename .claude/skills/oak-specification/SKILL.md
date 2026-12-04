---
name: oak-specification
description: "Write or revise a specification: a thing's obligations, what it must do, preserve or permit, or can promise. Test whether two specified things can be relied on together: do a provider's guarantees meet a consumer's assumptions? Judge whether a specification and its evidence justify a named use or are ready to rely on. Not for cross-scale or audit work (structured-inquiry's frame and audit stages)."
metadata:
  modes: "references/write.md references/connect.md references/assess.md"
---

<!-- Generated from `.agent/skills/specification/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Specification

## Applicability

One skill for the three questions that are asked of a specification, each answered by its own mode. Write: define, repair or revise a bounded specification of a named subject (a service, product, API, component, data set, agent behaviour or exploratory project), stating what it must do, preserve or permit, under which conditions, on whose authority, with what evidence. Connect: determine whether two individually specified things can be relied on together, whether the provider's guarantees meet the consumer's assumptions, and what the connection itself must guarantee. Assess: judge whether a specification and its evidence, at an exact revision, justify a named use, and issue one scoped disposition. Good: the mode chosen from the question asked, one mode run alone, and its return naming the next mode only where a new fact earns it. Bad: a specification written during an assessment, an endpoint's obligations rewritten while testing a connection, or readiness awarded for a use that was not assessed. Not for deciding whether something is useful (user-value), scheduling delivery (plan), implementing a settled contract (engineering methods), an inference between scales (the bridge claims of structured-inquiry's frame stage), or an evidence audit under Parallax's dispositions (structured-inquiry's audit stage).

A specification is an attributable, versioned account of what an intended subject must do, preserve
or permit, and what stays free, under stated conditions. Conformance is not usefulness: `user-value`
says what a consumer could use a provision to accomplish; this skill makes the provision's
commitments precise, tests whether reliance survives interaction, and judges adequacy for a named
reliance. No mode certifies the next.

## Choose the mode

Admit on the requested operation and the artefact's condition, not on the words "specification",
"contract" or "requirement". Ask which question is being put, then read that mode's reference in
full and run that mode alone.

| Mode | The question | With in hand | Read |
| --- | --- | --- | --- |
| **Write** | "What must this thing do, preserve or permit?" or "this claim or condition changed; what does it alter?" | The subject, its purpose, the intended use, the authoritative material | [`references/write.md`](../../../.agent/skills/specification/references/write.md) |
| **Connect** | "Can these individually defined things work together?" | Both endpoints identified, each with its contract already written, and their revisions | [`references/connect.md`](../../../.agent/skills/specification/references/connect.md) |
| **Assess** | "Does this evidence justify this use of this specification?" or "is this revision ready for X?" | The record at an exact revision, the reliance, the evidence | [`references/assess.md`](../../../.agent/skills/specification/references/assess.md) |

Each mode's reference opens with its own admission test, which is the authority where this table is
too short.

- **One request, one mode.** A request to assess does not repair the record; a request to connect
  does not rewrite an endpoint; a request to write does not award readiness. When a mode finds work
  that belongs to another, it returns the finding and names that mode as a handoff. It does not start
  it.
- **A handoff carries a new fact.** A return from one mode to another names a concrete missing
  obligation, a named seam with its endpoints and revisions, or a revision ready to be judged.
  "Needs more detail" never bounces between two modes.
- **The record must exist to be connected or assessed.** If an endpoint's own obligations are the
  question, or the record does not yet exist or must change, the mode is write.
- **A contract between two things that is not yet written is a subject to write.** "Define the
  mapping contract between the API and the tool" or "specify the interface" asks what the contract
  must say. That is the write mode, with the mapping or interface as its subject; it names the seam
  and hands the seam's analysis to connect. Connect begins only when what each side owes is already
  written down.
- **A request to fix a record that failed assessment is a repair, so the mode is write.** The
  repaired revision is never presented as having passed: it needs its own assessment, and evidence
  that does not exist is named as missing.
- **No pass at all** for a settled small implementation whose existing comment and tests already say
  what it does, or for a trivial and uncontested edge: a sentence in the owning record suffices.

Route away from the skill when the question is who could use the thing and why (`user-value`), how
to deliver a selected change (`plan`), an inference that crosses scales or conceptual bases
(the `frame` stage), or an evidence conflict or an inquiry's design (the `audit` stage,
the `synthesise` stage, the `design-inquiry` stage). Those four are stages of the `structured-inquiry` skill.

## The shared definitions

The modes read these and never copy them:

- [The specification record](../../../.agent/skills/specification/references/specification-record.md): vocabulary, coordinates, the common
  record, the grammar of an obligation, the treatment of an unknown.
- [Profiles](../../../.agent/skills/specification/references/profiles.md) and [lifecycle and change](../../../.agent/skills/specification/references/lifecycle-and-change.md).
- [Assurance](../../../.agent/skills/specification/references/assurance.md): the four questions, the warrant each claim needs, the
  acceptance profile.
- [The connection method](../../../.agent/skills/specification/references/connection-method.md): relations and their contracts, the seam
  record, the composition test.
- [Assessment criteria](../../../.agent/skills/specification/references/assessment-criteria.md).

## Boundaries

No mode manufactures value evidence, implements software, approves deployment, accepts risk, or
awards readiness for a use it did not assess. Readiness is always for a named use. A specification,
a seam or an assessment is reopened when the revision, a material dependency, the shared context,
the authority or the intended reliance changes; an assessment of revision N is not evidence about
revision N+1.
