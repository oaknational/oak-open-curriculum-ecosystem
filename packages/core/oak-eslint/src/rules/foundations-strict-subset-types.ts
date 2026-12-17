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

function isOurs(declaration: ts.Node): boolean {
  return IN_THE_FOUNDATIONS.test(declaration.getSourceFile().fileName);
}

/** Whether a parameter takes what follows it as a row. */
function isRest(symbol: ts.Symbol): boolean {
  const declaration = symbol.valueDeclaration;
  return (
    declaration !== undefined &&
    ts.isParameter(declaration) &&
    declaration.dotDotDotToken !== undefined
  );
}

/** What the rule asks of the types in one file. */
export interface TypeConditions {
  /** Whether a value is a number, and no type parameter that stands for one. */
  isNumber(node: TSESTree.Expression): boolean;
  /** Whether a value is an array, open to change or not. */
  isArray(node: TSESTree.Expression): boolean;
  /** Whether a read is of a tuple, at a place it has by a number the types know. */
  isPlaceOfATuple(node: TSESTree.MemberExpression): boolean;
  /** Whether a property is declared in the foundations, wherever its value's type is. */
  isDeclaredHere(property: TSESTree.Identifier): boolean;
  /** Whether a parameter is declared `unknown`, whatever it has been narrowed to. */
  isDeclaredUnknown(parameter: TSESTree.Identifier): boolean;
  /**
   * Whether a function declares a parameter `unknown`, and so tests what it is given:
   * in an overload, in its implementation where the program holds that, or as a rest.
   */
  isPredicate(callee: TSESTree.Expression): boolean;
  /** Whether a value, or one it can be, is a function: a method read so has lost its object. */
  isCallable(node: TSESTree.Expression): boolean;
  /** Whether a class is `Error`, or comes from it. */
  isErrorClass(node: TSESTree.Identifier): boolean;
}

export function typeConditions(services: ParserServicesWithTypeInformation): TypeConditions {
  const checker = services.program.getTypeChecker();

  const isTuple = (type: ts.Type): type is ts.TupleTypeReference => checker.isTupleType(type);

  const isUnknown = (symbol: ts.Symbol): boolean => {
    const type = checker.getTypeOfSymbol(symbol);
    const isRow = isRest(symbol) && !type.isTypeParameter();
    const given = isRow ? checker.getIndexTypeOfType(type, ts.IndexKind.Number) : type;
    return given !== undefined && (given.flags & ts.TypeFlags.Unknown) !== 0;
  };

  // A class made from an expression can have a base whose type has no symbol.
  const isError = (symbol: ts.Symbol | undefined): boolean =>
    symbol !== undefined &&
    (symbol.name === 'Error' ||
      (checker.getDeclaredTypeOfSymbol(symbol).getBaseTypes() ?? []).some((base) =>
        isError(base.getSymbol()),
      ));

  return {
    isNumber: (node) =>
      (checker.getBaseTypeOfLiteralType(services.getTypeAtLocation(node)).flags &
        ts.TypeFlags.NumberLike) !==
      0,
    isArray: (node) => checker.isArrayType(services.getTypeAtLocation(node)),
    isPlaceOfATuple: ({ object, property }) => {
      const row = services.getTypeAtLocation(object);
      const place = services.getTypeAtLocation(property);
      return isTuple(row) && place.isNumberLiteral() && place.value < row.target.fixedLength;
    },
    isDeclaredHere: (property) => {
      const declarations = services.getSymbolAtLocation(property)?.declarations ?? [];
      return declarations.length > 0 && declarations.every(isOurs);
    },
    isDeclaredUnknown: (parameter) => {
      const symbol = services.getSymbolAtLocation(parameter);
      return symbol !== undefined && isUnknown(symbol);
    },
    isPredicate: (callee) =>
      (services.getTypeAtLocation(callee).getSymbol()?.declarations ?? [])
        .filter((one) => ts.isFunctionLike(one))
        .some((one) => checker.getSignatureFromDeclaration(one)?.parameters.some(isUnknown)),
    isCallable: (node) => {
      const type = services.getTypeAtLocation(node);
      return (type.isUnion() ? type.types : [type]).some(
        (one) => one.getCallSignatures().length > 0,
      );
    },
    isErrorClass: (node) => isError(services.getSymbolAtLocation(node)),
  };
}
