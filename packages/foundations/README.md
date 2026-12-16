# Capability Foundations

The Capability Foundations are our own algorithms and data structures, and the parts they are built from. Each part is small, is finished and proved alone, and is composed with others to build something larger. [ADR-230](../../docs/architecture/architectural-decisions/230-own-built-algorithm-and-data-structure-foundations.md) is the decision to build and maintain them.

This folder holds them in layers. A layer is built only from more general layers, and the lowest rests on nothing but the language. The order keeps each proof worth having: what is proved of a part stays proved in everything built from it, because nothing beneath can come to depend on what is above.

A validator holds the layers. It runs in `pnpm check` and in CI, as `pnpm --filter @oaknational/agent-tools validate-foundations-workspace-shape`. When it refuses something, it prints the name of a rule and a link to the section below that says how the thing is mended. These are its three rules of the layers:

| Rule                                   | What it refuses                                                                                                                                                           | What it protects                                                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `foundations-layers-import-downward`   | A layer that lists its own package, or that of a layer later in the list                                                                                                  | Generality: a part is built only from what is more general than itself, so a lower proof is never repeated above it |
| `foundations-entered-by-the-top-layer` | A package of the rest of the repository that lists any package of the foundations but the top layer's                                                                     | One way in: what is inside can change without changing any consumer                                                 |
| `foundations-nothing-leaves`           | A dependency on anything outside the foundations, a development tool that is not on the closed list, and a dependency on `test-support` or `proofs` where none is allowed | Independence: the foundations rest on nothing but the language                                                      |

## The layers and their packages

[`layers.json`](layers.json) names the layers from the bottom up, and is the one place their order is stated. A layer is named for what its elements know. One question places an element: what is the most specific thing its contract names?

| Layer        | The most specific thing an element's contract names                                                 |
| ------------ | --------------------------------------------------------------------------------------------------- |
| `parts`      | Values, and places among them: what a value is, how it is made, where a place lies, how two compare |
| `steps`      | An act over values that someone else holds: one path walked, one answer carried further, one fold   |
| `structures` | A structure: what holds of it after every operation, how large it may be, what it answers           |
| `top`        | A caller from outside: what is admitted, what is answered, and what is refused                      |

Each layer is one package, in the folder of its name. The package is named `@oaknational/foundations-` and then the layer's name. The last layer in the list is the top layer, and its package is `@oaknational/foundations` alone. A layer has its package from its first element, so a name in the list can stand for a package that is not here yet.

Two packages are no layer. `@oaknational/foundations-test-support`, in `test-support`, holds what only tests import. `@oaknational/foundations-proofs`, in `proofs`, holds what proves the others. Each arrives with the first thing it holds.

The names are the foundations' own: a package anywhere else in the repository that takes one is refused.

A package has one manifest, at its root. The validator refuses a `package.json` anywhere else under this folder (`foundations-packages-are-the-list`), because no rule of the layers would judge it. Remove it: what its folder holds is an element of the package around it, or belongs in a package of its own that the list names.

A new layer is a new name at its place in the list and a new package. It renames nothing.

## When the gate refuses an import

The validator reads manifests and no import: it sees what a package is given by name. An import that goes by a path shows in no manifest. dependency-cruiser refuses one that enters the foundations from outside, and one from a layer into another is for the review of a pull request. A layer may list the packages of layers earlier in the list. It may not list its own, or one later.

A refusal is a signal to step back and look at the design. Ask three questions of the import refused:

1. **Does the importing element hold two things of different generality?** Divide it where they part.
2. **Is the target something that more than one element above needs, sitting too high?** It moves down, to the layer its contract gives. If only a part of it is that general, draw that part out and move it alone.
3. **Is the target a public face?** Then what the importer needs of it is an element below the top layer, and the face goes on composing that element.

Three answers are closed, because each is a way around the layers:

- moving the importing element up, to make its import lawful;
- a public face that offers a name its capability's contract does not state;
- an exemption in a rule. The rules have no list of exceptions.

The validator refuses a wrong direction. Two things are for the review of a pull request: that an element sits in the layer its contract gives, and that a public face offers only the names its capability's contract states.

## The top layer

The top layer is the one external interface of the foundations. Its elements are the public faces, and each is the one place its capability checks what a caller hands in. Beneath it a value has been admitted, and is trusted.

A package outside this folder, the repository's root among them, may list `@oaknational/foundations` and no other package of the foundations. List that package, and import the public face you need by its subpath. If no face offers what you need, the capability's design is where that is settled: an inner package is never the way to it.

Nothing inside the foundations imports a public face, since the top layer is last in the list.

## Nothing leaves

The foundations rest on nothing but the language. This is what each manifest may list:

| The manifest of    | As a dependency                         | For development alone                                                          |
| ------------------ | --------------------------------------- | ------------------------------------------------------------------------------ |
| A layer            | The packages of earlier layers          | Those, `@oaknational/foundations-test-support`, and the tools of every package |
| `test-support`     | Nothing                                 | The tools of every package, and its own                                        |
| Any package at all | Never `@oaknational/foundations-proofs` | Never `@oaknational/foundations-proofs`                                        |

`proofs` lists the layers it proves. The validator holds its manifest to the last row alone.

- **A tool is listed outside `devDependencies`.** Move it there: it is for development alone, as `test-support` is.
- **A layer needs something from outside.** Remove the dependency, or build what is needed as an element.
- **`test-support` needs something from a layer.** It depends on no layer. The test that uses the helper hands it the values it needs.
- **Something needs `proofs`.** A proof is run by its own task and imported by nothing.

**The tools are one closed list**, the constant `TOOLS` of [`foundations-scope.ts`](../../agent-tools/src/validators/foundations-workspace-shape/foundations-scope.ts): what lints, compiles, builds, tests and mutates a package. A tool joins it with its reason, in the pull request that first needs it.

**No tool rests on a foundation.** Some of the tools are packages of this repository. If one of them came to depend on a foundation, itself or through a package it lists, the foundation could not be built before its tool, nor the tool before the foundation. So the validator follows what those packages list, and refuses a tool that reaches a package of the foundations. The message gives the chain of names that leads there. Remove the dependency from the tool.

## What the checker reads

The validator reads what git tracks, as it is written, and nothing that a build makes. It must be able to read all of it, or a breach could hide in what it could not read. `foundations-read-whole` refuses:

- **`layers.json` or this README, when it is not tracked**, and a `layers.json` that is not a JSON array of the layers' names, each once. While the list cannot be read, no other rule is judged.
- **A `package.json`, anywhere in the repository, that is not a JSON object** whose dependency fields are objects of strings.
- **A dependency listed by anything but a version or a range**, alone or after `workspace:`, in any manifest of the repository. The rules know a package by its name, and an alias, a path, an address or a tag can put another package behind that name. List the package by its own name, with a version or with `workspace:*`.
- **An override in `pnpm-workspace.yaml` that names a package of the foundations**, or a folder of theirs, and one that puts another package behind the name of a tool on the closed list. It would change what a name installs in every manifest at once. Remove it, or give the tool a version or a range. An override of anything else is not judged.
- **A symbolic link or a submodule**, at `packages/foundations` or under it. Track the file itself.
- **A link to a section this README does not have**, in the source of the validator, of the shared lint plugin, [`packages/core/oak-eslint`](../core/oak-eslint/README.md), or of `.dependency-cruiser.mjs`. Every refusal says where its mend is explained, so a section and the links to it change together.
