# Capability Foundations

The Capability Foundations are our own algorithms and data structures, and the parts they are built from. Each part is small, is finished and proved alone, and is composed with others to build something larger. [ADR-230](../../docs/architecture/architectural-decisions/230-own-built-algorithm-and-data-structure-foundations.md) is the decision to build and maintain them.

This folder holds them in layers. A layer is built only from more general layers, and the lowest rests on nothing but the language. The order keeps each proof worth having: what is proved of a part stays proved in everything built from it, because nothing beneath can come to depend on what is above.

A validator holds the layers, and the folders inside them. It runs in `pnpm check` and in CI, as `pnpm --filter @oaknational/agent-tools validate-foundations-workspace-shape`. When it refuses something, it prints the name of a rule and a link to the section below that says how the thing is mended. Its rules of packages and folders are in the sections that follow. These are its three rules of the layers:

| Rule                                   | What it refuses                                                                                                                                                           | What it protects                                                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `foundations-layers-import-downward`   | A layer that lists its own package, or that of a layer later in the list                                                                                                  | Generality: a part is built only from what is more general than itself, so a lower proof is never repeated above it |
| `foundations-entered-by-the-top-layer` | A package of the rest of the repository that lists any package of the foundations but the top layer's                                                                     | One way in: what is inside can change without changing any consumer                                                 |
| `foundations-nothing-leaves`           | A dependency on anything outside the foundations, a development tool that is not on the closed list, and a dependency on `test-support` or `proofs` where none is allowed | Independence: the foundations rest on nothing but the language                                                      |

The lint of each package holds what a manifest does not show: what a file imports, and what it reads. It reports in the editor, in `pnpm lint` and in CI, with the same links:

| Rule                                 | What it refuses                                                                                                                                     | What it protects                                                                              |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `foundations-one-interface-a-folder` | An import by a path, but for a file of the same folder and the interface of a folder directly inside it; and in a test, every path but `./index.js` | One way into each folder: nothing reaches beside it, past an interface or into its own parent |
| `foundations-divisions-stay-apart`   | In a layer or in `test-support`, an import of the file's own package                                                                                | That no element of a layer rests on another, so a division of a layer never hides a layer     |
| `foundations-nothing-leaves`         | In a source file of a layer or of `test-support`, an import of a Node built-in, and a read of the clock, the locale or chance                       | Independence, as above                                                                        |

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

Every folder of `packages/foundations` is a package: a layer's, `test-support` or `proofs`. It is registered under `packages` in [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml), because nothing builds, lints or tests a folder that file leaves out, and no other check would say so. Its manifest gives its name, which is its folder's as above, and its class, `"workspaceClass": "capability-foundations"`. [ADR-041](../../docs/architecture/architectural-decisions/041-workspace-structure-option-a.md) places the class's workspaces under `packages/foundations`; the validator holds that placement and the declaration to each other, so a package here that does not state the class is refused, and so is a manifest anywhere else that states it.

The names are the foundations' own: a package anywhere else in the repository that takes one is refused.

A package has one manifest, at its root. The validator refuses a `package.json` anywhere else under this folder (`foundations-packages-are-the-list`), because no rule of the layers would judge it. Remove it: what its folder holds is an element of the package around it, or belongs in a package of its own that the list names.

A new layer is a new name at its place in the list and a new package. It renames nothing.

The lint configuration reads the same list, to know which layer a package is and which layer is the top. A package in a folder the list does not name cannot be linted: the configuration stops with the reason.

## When the gate refuses an import

The validator reads manifests and no import: it sees what a package is given by name. An import that goes by a path shows in no manifest. dependency-cruiser refuses one that enters the foundations from outside, and the lint refuses one from a layer into another. A layer may list the packages of layers earlier in the list. It may not list its own, or one later.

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

**A file imports what its manifest lists.** The lint refuses an import, of a type or of a value, from a package the manifest does not list as the table asks (`import-x/no-extraneous-dependencies`): a layer's source imports its dependencies, and its tests and tool configuration import what is listed for development too. A package that is listed nowhere is not installed for the importer, so the compiler refuses it.

**A source file reads nothing of its host.** In a layer and in `test-support` it imports no Node built-in. An answer made from the clock, the locale, chance or the process is not made from the arguments alone, and no test can hold it still. So the lint refuses the names that reach them: `Date`, `Intl`, `performance`, `crypto`, `process`, `globalThis` and `global`; `Math.random`; and the members `localeCompare`, `toLocaleString`, `toLocaleDateString`, `toLocaleTimeString`, `toLocaleUpperCase` and `toLocaleLowerCase`. Take the value as a parameter, and let the caller read it.

**No tool rests on a foundation.** Some of the tools are packages of this repository. If one of them came to depend on a foundation, itself or through a package it lists, the foundation could not be built before its tool, nor the tool before the foundation. So the validator follows what those packages list, and refuses a tool that reaches a package of the foundations. The message gives the chain of names that leads there. Remove the dependency from the tool.

## A folder at its limit

A folder holds at most five TypeScript files, seven files of any kind, and seven folders. The limits bind every folder here, `packages/foundations` and the root of each package among them, and they count what git tracks. A test is a TypeScript file, and so is a declaration file.

The root of a package is full from its birth. It holds `package.json`, `README.md`, `eslint.config.ts`, `tsconfig.json`, `tsconfig.build.json`, `vitest.config.ts` and `stryker.config.json`, and no other file. What else a tool needs goes in `package.json`, as the options of `tsup` do, and everything else belongs in a folder.

Any other folder at its limit that needs one thing more holds more than one idea. Divide along conceptual boundaries. Each boundary is a folder, and each folder has one strictly defined interface. So find where the ideas part, name each for what it is, and give each its folder. Files moved into a folder to bring a count down leave the ideas where they were.

**An element is divided into parts.** Here an element that arranged values and also moved one of them along a path has become two parts, and its own interface:

```text
an-element/
  index.ts               offers the names it offered before
  index.unit.test.ts
  arrangement/
    index.ts
    index.unit.test.ts
  path/
    index.ts
    index.unit.test.ts
```

Nothing that imports the element changes, because its `index.ts` goes on offering the same names. A part holds files and no folder: a part that needs parts of its own has an interface worth declaring, so it is an element.

**A layer is divided into folders of elements.** Such a folder is a division, and holds elements and no file of its own. A layer holds seven elements at its root. The eighth brings the first division: every element moves into a folder named for the idea it shares with the others there.

```text
a-layer/
  answers/
    a-result/
    an-error/
  places/
    a-tree/
```

The package's `exports` then names each element under its division, `./answers/a-result`, and every import of the layer's elements changes with it, in the same pull request.

## A layer divided

Within a layer, nothing is more general than anything else. So no element imports another element of its own layer, and no part of `test-support` imports another part. That holds in a layer whose elements all sit at its root, and it holds between the folders of a layer that has been divided by idea: dividing a layer makes nothing lawful that was refused before.

The lint refuses an import of a file's own package by its name, which is how one element of a layer would reach another. When one element needs another, one of the two belongs to another layer. Ask of each what the most specific thing is that its contract names, and place it by the answer. If both name the same thing, look for a smaller complete unit that both could be built from, and draw it out beneath them.

## One interface a folder

An element is a folder that offers one thing. It sits at the root of its package, or one folder down where the package is divided, and it may be divided into parts, each a folder of its own. Every element and every part has exactly one interface file, `index.ts`, and beside it at least one test file, whose name ends `.test.ts`.

The interface declares what the folder offers, or offers by name what the folder's other files and its parts declare. Whatever is outside the folder imports the interface and no other file of it, so what is inside can change freely.

A test enters through the interface too: it imports `./index.js`, and no other file of its folder. Code that a test cannot reach that way is code no caller can reach. The validator sees that the test file is there, and the lint refuses in it every path but `./index.js`.

A package is entered through its `exports`, which names each of its elements by the path of its folder, and nothing else:

```json
{
  "./an-element": {
    "types": "./dist/an-element/index.d.ts",
    "import": "./dist/an-element/index.js"
  }
}
```

There is no `.` entry: an importer names the element it composes. No `main` and no `publishConfig` opens another way in. An element joins `exports` when it arrives, and leaves it when it goes.

A package's root holds folders and the files that configure its tools. Its only TypeScript files are `eslint.config.ts` and `vitest.config.ts`; a source file there belongs in an element.

Everything is written in TypeScript. A JavaScript file is refused, because no type check would read it.

`proofs` holds what proves the others and offers nothing, so this section does not bind it, and a fixture there may be JavaScript.

## Where an element sits

In the top layer, a public face sits in the folder of the capability it is the face of, and never at the package's root. Its specifier is then `@oaknational/foundations/<capability>/<face>` from its birth, and no later face changes it. The folder of a capability holds faces and no file of its own.

In every other package that holds elements, they all sit at the root, or they all sit in divisions. A package with some of each has two ways to look for an element. When a layer is first divided, every element moves ("A folder at its limit", above).

The name of an element, and of the folder that holds it, is part of the specifier an importer writes. So it is lower-case letters, digits and hyphens, and opens with a letter, as a layer's is.

## One configuration for every package

Every package here is linted by one configuration, with nothing ignored but what a build makes. Its `eslint.config.ts` is this text, to the byte:

```ts
import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';

export default createFoundationsWorkspaceConfig({ dir: import.meta.dirname });
```

Its `lint` script is `eslint --max-warnings 0 .`. A package holds no other ESLint configuration, in any folder, because ESLint takes a file's configuration from the folder nearest to it. And nothing is tracked in the folders the configuration ignores at a package's root, `dist`, `coverage`, `reports`, `.turbo`, `.stryker-tmp` and `node_modules`, nor in a `node_modules` anywhere, because no rule would read it.

When the lint refuses something, mend the code. A rule that is wrong for every package here is changed once, in the shared configuration.

## What the checker reads

The validator reads what git tracks, as it is written, and nothing that a build makes. It must be able to read all of it, or a breach could hide in what it could not read. `foundations-read-whole` refuses:

- **`layers.json` or this README, when it is not tracked**, and a `layers.json` that is not a JSON array of the layers' names, each once. While the list cannot be read, no other rule is judged.
- **A `package.json`, anywhere in the repository, that is not a JSON object** whose dependency fields are objects of strings.
- **A dependency listed by anything but a version or a range**, alone or after `workspace:`, in any manifest of the repository. The rules know a package by its name, and an alias, a path, an address or a tag can put another package behind that name. List the package by its own name, with a version or with `workspace:*`.
- **An override in `pnpm-workspace.yaml` that names a package of the foundations**, or a folder of theirs, and one that puts another package behind the name of a tool on the closed list. It would change what a name installs in every manifest at once. Remove it, or give the tool a version or a range. An override of anything else is not judged.
- **A symbolic link or a submodule**, at `packages/foundations` or under it. Track the file itself.
- **A link to a section this README does not have**, in the source of the validator, of the shared lint plugin, [`packages/core/oak-eslint`](../core/oak-eslint/README.md), or of `.dependency-cruiser.mjs`. Every refusal says where its mend is explained, so a section and the links to it change together.

## A function or a file over its value

Every file of the foundations is small enough to read whole. These are the nine values, and a test keeps them as its source does:

| What is measured                                          | At most |
| --------------------------------------------------------- | ------- |
| The paths through a function (`complexity`)               | 4       |
| How deep its blocks nest (`max-depth`)                    | 2       |
| Its statements (`max-statements`)                         | 10      |
| Its lines, blank lines and comments among them            | 25      |
| Its parameters                                            | 3       |
| How hard it is to follow (`sonarjs/cognitive-complexity`) | 6       |
| How deep functions nest (`sonarjs/no-nested-functions`)   | 2       |
| The logical and conditional operators of one expression   | 3       |
| The lines of a file, blank lines and comments among them  | 100     |

A value passed says that the thing holds more than one idea. Find where the ideas part, and divide it there:

- **A function** becomes two, each named for what it answers.
- **A file** becomes two files of its folder. Where one of them is an idea that stands alone, it becomes a folder of its own, with its interface and its tests.

Cutting a function at its twenty-fifth line, or packing its parameters into an object, passes the check and leaves the two ideas in one place.

A value changes in one way. Where an element's form cannot meet it, a row of the ledger in [the plan of these workspaces](../../.agent/plans/delivery/reliable-atoms-workspace-shape.plan.md#edge-case-ledger) gives the form and the measured reason, and the owner decides.

## An interface with many names

An interface offers ten names at most, types among them. The lint counts the distinct names each `index.ts` exports, as `foundations-interface-names`. The overloads of a function are one name, and so are a value and a type that share one.

An interface that offers many names holds more than one idea. Step back and ask where the ideas part:

- Where the element holds two ideas, divide it into two elements.
- Where its names share something smaller than any of them, draw that out as a complete unit in a lower layer, and build the element from it.

Moving names to a second file that the interface exports again changes nothing: they are counted where they are offered.

## No exception inside

A failure that a caller can meet is a value, in the return type. So nothing in the foundations throws or rejects of its own, and reading a property runs no code. These rules of the lint hold it:

| Rule                        | What it refuses                                                                                                                                                                                                                                                                                            | Where                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `no-throw-statement`        | A `throw`                                                                                                                                                                                                                                                                                                  | Every file of every package                    |
| `foundations-no-async`      | An async function of any form, `await`, the name `Promise`, and a call of a member named `then`                                                                                                                                                                                                            | Every file of the layers and of `test-support` |
| `foundations-no-accessor`   | A `get` or `set` member in a class, an object or a type; an `accessor` field; `defineProperty`, `defineProperties`, `__defineGetter__` and `__defineSetter__`; `Object.create` with a second argument, or read from `Object` without being called there, or unpacked from it in a declaration; and `Proxy` | Every file of the layers                       |
| `foundations-strict-subset` | Every construct but those of the list below                                                                                                                                                                                                                                                                | Every source file of every layer but the last  |

Tests and the files that configure a tool are held as source is. `proofs` starts processes, so it may wait for one. `test-support` may watch the reads of a row, which needs a `Proxy`. Nothing imports either in source.

- **Something must wait.** Waiting belongs to a tool or a library above the foundations. Let it wait there, and hand the element the value.
- **A property is computed.** Compute it once and store it as a data property, or offer a function that is called by name.
- **Something can fail.** Return the failure as a value, in a type that names it.
- **A construct is not on the list.** Write it with those that are. If the element cannot be written so, step back: it holds something that belongs to a public face, or to an element not yet drawn out.

### The list

Below the top layer, an element is written with these constructs, each under its condition. The conditions are read from types, with `noUncheckedIndexedAccess` on, so that the type of a read by index says it may find nothing. The rule fails the run without it.

- **Names and functions.** Imports and exports of names. Function declarations, at module level. `const`, and `let` inside a function.
- **Statements.** `if`, `while`, `for`, `break` and `return`. The update of a `for` may hold a comma.
- **Values.** Number, string and boolean literals, `null`, `undefined`, the conditional expression, an object literal of named properties and an array literal.
- **Assignment.** `=`, `+=` and `-=`, to a local variable or to a place of a row by its index.
- **Operators.** `+ - * / %`, the shifts, `& | ^`, `< <= > >=`, each on numbers alone, and the sign of a negative number. `=== !==`, `&& || !` on any value.
- **A row**, which is an array. A read by index, `.length`, `.push(` and `.pop(`. And a tuple, read at a place it has, by a number the types know: one written there, or a constant.
- **A read of a property** by its name, where the foundations declare the property: in an interface, a class or a type written there. A property the language declares can run code when it is read, as the `size` of a `Map` does. A property whose value is a function, or may be one, is read only as the callee of a call the list names.
- **A call** of a function that is imported, or declared earlier in the same file, or of a private method of a sealed class on `this`, declared above the method that calls it. A function is named only after its end, whether to call it or to hand it on. So no function calls itself, and no two call each other. Any other call of a member is refused, but for `.push(` and `.pop(` on a row, `Object.freeze` in a constant at module level, and `Number.isNaN` and `Array.isArray` on a parameter declared `unknown`. So a method of a class is called only from the top layer.
- **What a caller gives.** A call of a function given as a parameter, a `new` of a class given as one, and a `for…of` over an iterable given as one. A rest parameter, and its spread into such a call or `new`.
- **A test of what a value is**, on a parameter declared `unknown` (next section).
- **At module level.** Types, functions and classes. A `const` whose value is a literal, arithmetic on literals and on constants by their names, or `Object.freeze` of an object literal. That object holds literals, such arithmetic, constants by their names, `undefined`, and objects frozen in the same way. A constant is one that is imported, or that stands higher in the same file.
- **A class that extends an `Error` class**, with fields of literal values, `declare` on the field `cause` alone, and a constructor that passes its arguments to `super` and sets fields from its parameters.
- **A sealed class**, which extends nothing and is neither abstract nor declared. Its fields are private and not static, each of a literal value or set by its constructor from a parameter, and its constructor does nothing else. Its methods are plain: not static, async, a generator, an accessor or of a computed name. `this` stands only before one of its private names, or in the constructor's setting of a field, so a method never hands its object on, and a private name is read on `this` alone.

### Why that is enough

Arithmetic and ordering of numbers cannot throw. A read of an array by index answers a value or `undefined`. A read of a property of a value the foundations made runs no code, because no file of a layer declares an accessor or makes a property by any means but writing it. A write by index, `.push(` and `.pop(` complete on an ordinary array that is open to change and holds fewer than the most places a row can have, which each element's stated domain keeps. A call cannot throw if what it calls cannot, and what it calls is declared before it: in a lower layer, in a part of the same element, higher in the same file or higher in its class. So the argument ends. A private field is read only on `this`, in a method that is called on its object and is never a value, so the object is one its class made, and the read finds the field.

The argument rests on the declared types being true. The list refuses what sets a type aside in place: an assertion, `!`, and a field or a variable that is only said to be set. Three false types pass it, and the author keeps them out: a type predicate whose test does not show what it says, an overload that promises more than its implementation answers, and a row passed where a row of a wider type may be written to.

It is an argument about exceptions alone. That a loop ends is proved by tests.

### What a caller hands in

An element that takes a function, a class or an iterable from its caller runs the caller's code. A value of a foundations type that a caller made by hand can run the caller's code when it is read. The element adds no failure to what that code throws and catches none, so it reaches the caller that wrote it, unchanged. Running out of memory or of stack is outside the argument.

## Validation runs in a public face

The top layer is the one place where a value is tested at run time. Each public face tests what it is given at the head of the operation that takes it. Inside, a value is typed and trusted, so it is tested once and the layers beneath do no work twice.

`foundations-strict-subset` holds this below the top layer, from declared types:

- A call of a function that declares a parameter of type `unknown`, or a rest of them, is refused, and so is a call of a private method that declares one. Such a function tests a value it knows nothing of, and a public face is what calls it. A function given as a parameter is another matter: what it does is its caller's to choose, so a call of it is admitted whatever it takes.
- `typeof`, `Number.isNaN` and `Array.isArray` are admitted on a parameter declared `unknown`, in the function that declares it, and nowhere else. Any other value has a type already.

Take a typed parameter, and let the public face that receives the value test it. The test itself can be an element of a lower layer, which a face calls.

## What the lint refuses

Every package here is linted by one configuration, `createFoundationsWorkspaceConfig` of [the shared lint plugin](../core/oak-eslint/README.md). It is the repository's strict configuration, the values above, and rules of clarity: how a name is written, one way to say each thing, and how far control flow nests. It binds tests and the files that configure a tool as it binds source. Below the top layer, the four rules that ask for `??`, `?.`, `for…of` over a row and `.at(` are off, because [the list](#the-list) holds another form for each. A number in a source file has a name, but for -1, 0 and 1; a test writes its numbers where it uses them.

Four of the rules read types, and hold a file to what its types say:

- A `switch` over a closed set of names covers every one of them, or has a `default`.
- A condition is a boolean. A value that may be absent is compared with `undefined` or `null`, so that 0 and the empty string are never taken for absence.
- A condition that can only go one way is refused. A read by index may find nothing, and the types say so, so the test for `undefined` after one stays.
- A private field that is never written again is `readonly`.

A report gives the rule and the line. Write the line as the rule asks.

No comment loosens a rule, and no package does. A comment that tries is itself refused, and so is one that quiets the compiler, with a reason or without. Where a form cannot be written as a rule asks, step back and report it: either the form is wrong, or the rule is wrong for every package here, and then it is changed once, in the configuration.
