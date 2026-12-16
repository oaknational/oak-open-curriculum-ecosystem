/**
 * The conditions of the strict subset that are read from types: what a value is
 * declared to be, and where that declaration is.
 */
import type { ParserServicesWithTypeInformation, TSESTree } from '@typescript-eslint/utils';
import ts from 'typescript';

/**
 * A file of a package of the foundations, in source or as its declarations are built.
 * An installed package is none: pnpm links it, and its path resolves outside this folder.
 */
const IN_THE_FOUNDATIONS = /\/packages\/foundations\//u;

const NAMED_TYPES = new Set([
  ts.SyntaxKind.InterfaceDeclaration,
  ts.SyntaxKind.ClassDeclaration,
  ts.SyntaxKind.TypeAliasDeclaration,
]);

function isOurs(declaration: ts.Node): boolean {
  return IN_THE_FOUNDATIONS.test(declaration.getSourceFile().fileName);
}

/** Whether a symbol is an interface, a type alias or a class declared in the foundations. */
function isNamedHere(symbol: ts.Symbol | undefined): boolean {
  const declarations = symbol?.declarations ?? [];
  return (
    declarations.length > 0 && declarations.every((one) => NAMED_TYPES.has(one.kind) && isOurs(one))
  );
}

function isOfTheFoundations(type: ts.Type): boolean {
  return (
    isNamedHere(type.aliasSymbol) ||
    (type.isUnion() ? type.types.every(isOfTheFoundations) : isNamedHere(type.getSymbol()))
  );
}

/** What the rule asks of the types in one file. */
export interface TypeConditions {
  /** Whether a value is a number, and no type parameter that stands for one. */
  isNumber(node: TSESTree.Expression): boolean;
  /** Whether a value is an array, open to change or not. */
  isArray(node: TSESTree.Expression): boolean;
  /** Whether a value's type, as declared or as narrowed, has a name the foundations declare. */
  hasNamedType(node: TSESTree.Expression): boolean;
  /** Whether a parameter is declared `unknown`, whatever it has been narrowed to. */
  isDeclaredUnknown(parameter: TSESTree.Identifier): boolean;
  /** Whether a function declares a parameter `unknown`, and so tests what it is given. */
  isPredicate(callee: TSESTree.Identifier): boolean;
  /** Whether a class is `Error`, or comes from it. */
  isErrorClass(node: TSESTree.Identifier): boolean;
}

export function typeConditions(services: ParserServicesWithTypeInformation): TypeConditions {
  const checker = services.program.getTypeChecker();

  const isUnknown = (symbol: ts.Symbol): boolean =>
    (checker.getTypeOfSymbol(symbol).flags & ts.TypeFlags.Unknown) !== 0;

  const isError = (symbol: ts.Symbol): boolean =>
    symbol.name === 'Error' ||
    (checker.getDeclaredTypeOfSymbol(symbol).getBaseTypes() ?? []).some((base) =>
      isError(base.symbol),
    );

  return {
    isNumber: (node) =>
      (checker.getBaseTypeOfLiteralType(services.getTypeAtLocation(node)).flags &
        ts.TypeFlags.NumberLike) !==
      0,
    isArray: (node) => checker.isArrayType(services.getTypeAtLocation(node)),
    hasNamedType: (node) => {
      const symbol = services.getSymbolAtLocation(
        node.type === 'MemberExpression' ? node.property : node,
      );
      return (
        isOfTheFoundations(services.getTypeAtLocation(node)) ||
        (symbol !== undefined && isOfTheFoundations(checker.getTypeOfSymbol(symbol)))
      );
    },
    isDeclaredUnknown: (parameter) => {
      const symbol = services.getSymbolAtLocation(parameter);
      return symbol !== undefined && isUnknown(symbol);
    },
    isPredicate: (callee) =>
      services
        .getTypeAtLocation(callee)
        .getCallSignatures()
        .some((signature) => signature.parameters.some(isUnknown)),
    isErrorClass: (node) => {
      const symbol = services.getSymbolAtLocation(node);
      return symbol !== undefined && isError(symbol);
    },
  };
}
