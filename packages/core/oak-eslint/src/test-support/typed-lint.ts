/**
 * Lints a text with type information, from a program built in memory.
 *
 * @remarks
 * The compiler's host is written here by hand and answers from the texts it is
 * given and the prelude below. To any other path it answers that there is no
 * such file, so a typed case reads nothing from the disk and starts no process.
 * The virtual paths are laid out as the repository is, since a rule may ask in
 * which of its folders a type is declared.
 */
import * as parser from '@typescript-eslint/parser';
import { Linter } from '@typescript-eslint/utils/ts-eslint';
import type { TSESLint } from '@typescript-eslint/utils';
import ts from 'typescript';

import { diskRulesOff } from '../configs/test-helpers/lint-fixture.js';

const ROOT = '/estate';

/** The virtual folder that holds the packages of the foundations. */
export const FOUNDATIONS = `${ROOT}/packages/foundations`;

/** The language's own names, as far as the cases use them. */
const PRELUDE = `
interface Object {}
interface Function {}
interface CallableFunction extends Function {}
interface NewableFunction extends Function {}
interface IArguments {}
interface RegExp {}
interface Boolean {}
interface String { readonly length: number }
interface Number { toFixed(): string }
interface BigInt {}
interface Symbol {}
interface SymbolConstructor { (description?: string): symbol; readonly iterator: unique symbol }
declare var Symbol: SymbolConstructor;
interface NumberConstructor { isNaN(value: unknown): boolean }
declare var Number: NumberConstructor;
interface ObjectConstructor { freeze<T>(value: T): Readonly<T> }
declare var Object: ObjectConstructor;
interface Promise<T> {}
interface PromiseConstructor { resolve(): Promise<void> }
declare var Promise: PromiseConstructor;
interface IteratorResult<T> { readonly done: boolean; readonly value: T }
interface Iterator<T, R = unknown, N = unknown> { next(): IteratorResult<T> }
interface Iterable<T, R = unknown, N = unknown> { [Symbol.iterator](): Iterator<T, R, N> }
interface IterableIterator<T, R = unknown, N = unknown> extends Iterator<T, R, N> { [Symbol.iterator](): IterableIterator<T, R, N> }
interface ReadonlyArray<T> { readonly length: number; readonly [index: number]: T; map<U>(fn: (item: T) => U): U[]; [Symbol.iterator](): IterableIterator<T> }
interface Array<T> { length: number; [index: number]: T; push(...items: T[]): number; pop(): T | undefined; map<U>(fn: (item: T) => U): U[]; [Symbol.iterator](): IterableIterator<T> }
interface ReadonlyMap<K, V> { readonly size: number }
interface ArrayConstructor { isArray(value: unknown): value is unknown[] }
declare var Array: ArrayConstructor;
interface ErrorOptions { cause?: unknown }
interface Error { name: string; message: string; cause?: unknown }
interface ErrorConstructor { new (message?: string, options?: ErrorOptions): Error }
declare var Error: ErrorConstructor;
type Readonly<T> = { readonly [K in keyof T]: T[K] };
`;

const PRELUDE_FILE = `${ROOT}/prelude.d.ts`;

const OPTIONS: ts.CompilerOptions = {
  noLib: true,
  types: [],
  strict: true,
  noUncheckedIndexedAccess: true,
  exactOptionalPropertyTypes: true,
  target: ts.ScriptTarget.ES2023,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  noEmit: true,
  paths: {
    '@oaknational/foundations/*': [`${FOUNDATIONS}/top/*`],
    '@oaknational/foundations-*': [`${FOUNDATIONS}/*`],
  },
};

type Texts = ReadonlyMap<string, string>;

function hostOf(texts: Texts): ts.CompilerHost {
  return {
    fileExists: (path) => texts.has(path),
    readFile: (path) => texts.get(path),
    getSourceFile: (path, options) => {
      const text = texts.get(path);
      return text === undefined ? undefined : ts.createSourceFile(path, text, options, true);
    },
    getDefaultLibFileName: () => PRELUDE_FILE,
    getCurrentDirectory: () => ROOT,
    getCanonicalFileName: (path) => path,
    getNewLine: () => '\n',
    useCaseSensitiveFileNames: () => true,
    writeFile: () => undefined,
  };
}

/** The program over some texts, by their absolute virtual paths, and the prelude. */
export function programOf(
  files: Readonly<Record<string, string>>,
  options: ts.CompilerOptions = {},
): ts.Program {
  const texts = new Map([[PRELUDE_FILE, PRELUDE], ...Object.entries(files)]);
  return ts.createProgram({
    rootNames: [...texts.keys()],
    options: { ...OPTIONS, ...options },
    host: hostOf(texts),
  });
}

/** The path of an element's interface, in one of the foundations' folders. */
export function elementAt(folder: string, element: string): string {
  return `${FOUNDATIONS}/${folder}/${element}/index.ts`;
}

export interface TypedLintInput {
  readonly config: TSESLint.FlatConfig.ConfigArray;
  /** Every text of the program, by its absolute virtual path. */
  readonly files: Readonly<Record<string, string>>;
  /** The path of the one text to lint. */
  readonly lint: string;
  /** What the compiler is told otherwise than the foundations tell it. */
  readonly options?: ts.CompilerOptions;
}

/** Lints one text of a program, from the root of the package it is in. */
export function typedLint(input: TypedLintInput): readonly TSESLint.Linter.LintMessage[] {
  const { config, files, lint, options } = input;
  const [folder = ''] = lint.slice(`${FOUNDATIONS}/`.length).split('/');
  const linter = new Linter({ configType: 'flat', cwd: `${FOUNDATIONS}/${folder}` });
  const typed: TSESLint.FlatConfig.Config = {
    files: ['**/*.ts'],
    languageOptions: {
      parser,
      parserOptions: { programs: [programOf(files, options)], tsconfigRootDir: ROOT },
    },
  };
  return linter.verify(files[lint] ?? '', [...config, typed, diskRulesOff(config)], {
    filename: lint,
  });
}
