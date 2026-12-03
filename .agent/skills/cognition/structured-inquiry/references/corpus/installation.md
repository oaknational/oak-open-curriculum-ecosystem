---
title: Install and integrate the Parallax skill
skill: structured-inquiry
version: "0.1.0"
status: evaluation-ready
empirical_validation: not-yet-validated
last_updated: "2026-08-02"
licensing: host-repository-governs
---

# Install and integrate the Parallax skill

## Package contract

Parallax is one canonical skill, in one folder under the cognition concern, `.agent/skills/cognition/structured-inquiry/`:

- `SKILL-CANONICAL.md` — the canonical, deliberately non-discoverable definition: the orchestrator and the routing section;
- `references/stages/` — one file per stage, with each stage's focused references in `references/<stage>/`;
- `references/corpus/` — theory, architecture, protocols, manifests, diagrams, and sources (this corpus);
- `assets/`, `scripts/`, `evals/` — artifact templates, the two plan validators and the graph-to-Mermaid tool with their tests, and the skill's authored cases;
- `evaluations/` — authored cross-stage integration suites.

It contains no vendor-specific adapters, no generated evaluation results, and no Practice memory writes.

## Safe merge

Do **not** replace the host repository's `.agent` root wholesale. It may contain the Practice, memory, directives, other skills, and governance that Parallax is designed to use.

1. Extract the ZIP into a temporary directory.
2. Review collisions before copying.
3. Merge only this subtree into its corresponding host location:

   ```text
   .agent/skills/cognition/structured-inquiry/
   ```

4. Preserve host files outside that target.
5. If the host already contains a Parallax version, compare manifests and changelogs/Practice decisions; do not overwrite local changes blindly.
6. Apply the host repository's normal review, ownership, and decision-record process.

```mermaid
flowchart LR
    Z[Extracted ZIP in temporary directory]
    C{Review collisions and host policy}
    M[Merge the Parallax skill folder]
    V[Validate canonical bundle]
    E[Run authored evals against baselines]
    G[Use host adapter generator]
    D[Validate generated discoverable adapters]

    Z --> C
    C -->|approved| M --> V --> E --> G --> D
    C -->|conflict| C
```

The loop at collision review means resolve or intentionally reconcile the conflict before merge; it does not authorise repeated overwrites.

## Validate the canonical package

Structural validation is owned by the host repository's own gates: the
adapter generator/checker walks the corpus and fails loudly on skipped,
duplicate, drifted, or missing entries, and the portability validator
checks canonical frontmatter. (The bundle-era standalone validator
retired with the bundle shape.)

Render a graph projection for inspection with:

```bash
python3 .agent/skills/cognition/structured-inquiry/scripts/render_graph.py \
  .agent/skills/cognition/structured-inquiry/references/corpus/graphs/invocation.json
```

The renderer writes Mermaid source to standard output. Rendering does not prove the graph's epistemic adequacy.

## Run evaluations

The bundled `evals.json` and trigger sets are authored but not executed evidence. Use clean contexts and the host's evaluation harness to compare:

- the current skill versus a no-skill baseline;
- the current skill versus the prior version after the first release;
- different consuming agents/clients where relevant;
- representative core, standard, and deep costs;
- real or simulated world-return/reopening events.

Store generated outputs, timing, grading, benchmarks, and reviewer feedback in a separate workspace, not in the installable skill, apart from a host's own recorded results folder.

## Generate vendor adapters

After canonical validation and review, use the host repository's documented adapter generator. The generator should project `.agent/skills/cognition/structured-inquiry/SKILL-CANONICAL.md` and its supporting directories into the host's discoverable vendor surfaces, preserve ownership metadata, and validate drift according to the Practice.

Do not hand-author vendor adapters inside this bundle and do not rename canonical files to `SKILL.md` under `.agent/skills/cognition/`; canonical non-discoverability is intentional.

Where the host exposes the standards reference validator, validate the generated standards-compliant adapter as well. Adapter success does not replace behavioural trigger and output evaluation.

## Practice memory binding

Installation MUST NOT create or update `.agent/memory`. During use, stages emit Learning Signals or memory intents; the host Practice decides whether and where to capture, distil, graduate, or enforce them. Review [practice-memory-and-learning.md](practice-memory-and-learning.md) before integrating automated improvement workflows.

## Installation completion criteria

- the skill folder is merged without unrelated `.agent` replacement;
- canonical validation passes;
- local modifications and host-specific decisions are reviewed;
- authored evals have a recorded execution plan and are not described as passed until actually run;
- the host adapter generator produces the discoverable adapter without drift;
- the generated adapter passes format validation;
- no memory, external action, user exposure, or deployment occurred merely because the bundle was installed.
