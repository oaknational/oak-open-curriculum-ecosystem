/**
 * The one list: the constructs an element below the top layer is written in, as
 * far as syntax decides, with the conditions read from types asked of the judge.
 */
import { ASTUtils, type TSESLint, type TSESTree } from '@typescript-eslint/utils';

import type { TypeConditions } from './foundations-strict-subset-types.js';

/** What judges a file: the conditions read from types, and the two ways to refuse. */
export interface Judge extends TypeConditions {
  readonly sourceCode: Readonly<TSESLint.SourceCode>;
  /** Reports a construct the list does not name. */
  refuse(node: TSESTree.Node, construct: string): void;
  /** Reports a test of what a value is, or a call of a function that makes one. */
  refuseTest(node: TSESTree.Node): void;
}

/** The kinds that hold types alone, which are gone before the code runs. */
export const TYPES_ALONE: ReadonlySet<string> = new Set([
  'TSTypeAnnotation',
  'TSTypeParameterDeclaration',
  'TSTypeParameterInstantiation',
  'TSInterfaceDeclaration',
  'TSTypeAliasDeclaration',
  'TSClassImplements',
  'TSAbstractPropertyDefinition',
]);

/** The kinds that are on the list without a condition, each for what it holds. */
export const ADMITTED: ReadonlySet<string> = new Set([
  'BlockStatement',
  'BreakStatement',
  'ClassBody',
  'ConditionalExpression',
  'ExportNamedDeclaration',
  'ExportSpecifier',
  'ExpressionStatement',
  'ForStatement',
  'IfStatement',
  'ImportSpecifier',
  'ObjectExpression',
  'RestElement',
  'ReturnStatement',
  'TSSatisfiesExpression',
  'WhileStatement',
]);

/** What may stand at module level, beside the kinds that hold types alone. */
const AT_MODULE_LEVEL: ReadonlySet<string> = new Set([
  'ClassDeclaration',
  'ExportNamedDeclaration',
  'FunctionDeclaration',
  'ImportDeclaration',
  'TSDeclareFunction',
  'VariableDeclaration',
]);

const OVER_NUMBERS: ReadonlySet<string> = new Set('+ - * / % >>> >> << & | ^ < <= > >='.split(' '));
const TESTS: ReadonlySet<string> = new Set(['Number.isNaN', 'Array.isArray']);

function definitionOf(node: TSESTree.Node, { sourceCode }: Judge) {
  return ASTUtils.isIdentifier(node)
    ? ASTUtils.findVariable(sourceCode.getScope(node), node)?.defs.at(-1)
    : undefined;
}

/** Whether a name is of no function that is still being declared: so none comes back to itself. */
export function isOfNothingOpen(node: TSESTree.Identifier, judge: Judge): boolean {
  const { sourceCode } = judge;
  const variable = ASTUtils.findVariable(sourceCode.getScope(node), node);
  const isUse = variable?.references.some(({ identifier }) => identifier === node) ?? false;
  const definition = variable?.defs.at(-1);
  return (
    !isUse ||
    node.parent.type === 'ExportSpecifier' ||
    definition?.type !== 'FunctionName' ||
    definition.node.range[1] < node.range[0]
  );
}

/** Whether a name is a parameter of the function it is in: what a caller gave. */
export function isGiven(node: TSESTree.Node, judge: Judge): boolean {
  return definitionOf(node, judge)?.type === 'Parameter';
}

/** Whether a name is the rest of what a caller gave. */
export function isRest(node: TSESTree.Node, judge: Judge): boolean {
  const definition = definitionOf(node, judge);
  return definition?.type === 'Parameter' && definition.name.parent.type === 'RestElement';
}

/** Whether a name is a variable of a function that can be written again, or a parameter. */
function isLocal(node: TSESTree.Node, judge: Judge): boolean {
  const definition = definitionOf(node, judge);
  return (
    definition?.type === 'Parameter' ||
    (definition?.type === 'Variable' && definition.parent.kind === 'let')
  );
}

export function isAtModuleLevel(node: TSESTree.Node): boolean {
  const holder = node.parent?.type === 'ExportNamedDeclaration' ? node.parent.parent : node.parent;
  return holder?.type === 'Program';
}

export function judgeModule(program: TSESTree.Program, judge: Judge): void {
  for (const statement of program.body) {
    if (!AT_MODULE_LEVEL.has(statement.type) && !TYPES_ALONE.has(statement.type)) {
      judge.refuse(statement, 'this statement, at module level,');
    }
  }
}

/** The name of a member of one of the language's own objects, such as `Number.isNaN`. */
function ownMember(node: TSESTree.Node, judge: Judge): string {
  return node.type === 'MemberExpression' &&
    ASTUtils.isIdentifier(node.object) &&
    definitionOf(node.object, judge) === undefined
    ? judge.sourceCode.getText(node)
    : '';
}

/** A read or a write of a row by a number. */
export function isPlaceOfARow(node: TSESTree.Node, judge: Judge): boolean {
  return (
    node.type === 'MemberExpression' &&
    node.computed &&
    judge.isArray(node.object) &&
    judge.isNumber(node.property)
  );
}

/** A read of a tuple at a place it has, written as a number. */
export function isPlaceOfATuple(node: TSESTree.MemberExpression, judge: Judge): boolean {
  const { object, property } = node;
  return (
    property.type === 'Literal' &&
    typeof property.value === 'number' &&
    property.value < judge.lengthOfTuple(object)
  );
}

/** An assignment in a constructor of a parameter to a field, as its own statement. */
export function isFieldSet(node: TSESTree.Node, judge: Judge): boolean {
  return (
    node.type === 'AssignmentExpression' &&
    node.left.type === 'MemberExpression' &&
    !node.left.computed &&
    node.left.object.type === 'ThisExpression' &&
    node.parent.parent?.parent?.type === 'FunctionExpression' &&
    isGiven(node.right, judge)
  );
}

/** An assignment to a local variable, a place of a row, or a field in a constructor. */
export function isAssignment(node: TSESTree.AssignmentExpression, judge: Judge): boolean {
  if (node.operator === '=') {
    return isLocal(node.left, judge) || isPlaceOfARow(node.left, judge) || isFieldSet(node, judge);
  }
  return (
    ['+=', '-='].includes(node.operator) &&
    (isLocal(node.left, judge) || isPlaceOfARow(node.left, judge)) &&
    judge.isNumber(node.left) &&
    judge.isNumber(node.right)
  );
}

/** A read by a name: a row's length, or a property of a type the foundations declare. */
export function isNamedRead(node: TSESTree.MemberExpression, judge: Judge): boolean {
  return (
    node.property.type === 'Identifier' &&
    !node.computed &&
    (judge.isArray(node.object)
      ? node.property.name === 'length'
      : judge.isDeclaredHere(node.property))
  );
}

/** An operator of the list, on what it takes. */
export function isOperation(node: TSESTree.BinaryExpression, judge: Judge): boolean {
  if (node.left.type === 'PrivateIdentifier' || ['===', '!=='].includes(node.operator)) {
    return node.left.type !== 'PrivateIdentifier';
  }
  return OVER_NUMBERS.has(node.operator) && judge.isNumber(node.left) && judge.isNumber(node.right);
}

/** A name that is imported, or of a constant of this module that stands above its use. */
function isNameOfAConstant(node: TSESTree.Node, judge: Judge): boolean {
  const definition = definitionOf(node, judge);
  return (
    definition?.type === 'ImportBinding' ||
    (definition?.type === 'Variable' && definition.node.range[1] < node.range[0])
  );
}

/** A literal, or arithmetic on literals and on constants by their names. */
export function isConstant(node: TSESTree.Node, judge: Judge): boolean {
  if (node.type === 'UnaryExpression') {
    return node.operator === '-' && isConstant(node.argument, judge);
  }
  return node.type === 'BinaryExpression'
    ? [node.left, node.right].every(
        (side) => isConstant(side, judge) || isNameOfAConstant(side, judge),
      )
    : node.type === 'Literal';
}

/** `Object.freeze` of an object written in place, which holds constants or objects so frozen. */
export function isFrozenConstant(node: TSESTree.Node, judge: Judge): boolean {
  if (node.type !== 'CallExpression' || ownMember(node.callee, judge) !== 'Object.freeze') {
    return false;
  }
  const [given, ...others] = node.arguments;
  return (
    given?.type === 'ObjectExpression' &&
    others.length === 0 &&
    given.properties.every(
      (one) =>
        one.type === 'Property' &&
        (isConstant(one.value, judge) ||
          isNameOfAConstant(one.value, judge) ||
          isFrozenConstant(one.value, judge) ||
          judge.sourceCode.getText(one.value) === 'undefined'),
    )
  );
}

/** Whether a call is the value of a constant of the module, or stands in that value's object. */
function isInAConstant({ parent }: TSESTree.Node): boolean {
  const holder = parent?.parent;
  if (parent?.type === 'Property') {
    return holder?.parent !== undefined && isInAConstant(holder.parent);
  }
  return parent?.type === 'VariableDeclarator' && holder !== undefined && isAtModuleLevel(holder);
}

/** Judges a test of what a value is, which asks it of a parameter declared `unknown` alone. */
export function judgeTest(
  node: TSESTree.Node,
  tested: TSESTree.Node | undefined,
  judge: Judge,
): void {
  if (
    tested?.type !== 'Identifier' ||
    !isGiven(tested, judge) ||
    !judge.isDeclaredUnknown(tested)
  ) {
    judge.refuseTest(node);
  }
}

function judgeNamedCall(callee: TSESTree.Identifier, judge: Judge): void {
  const definition = definitionOf(callee, judge);
  if (definition?.type === 'Parameter') {
    return;
  }
  if (definition?.type !== 'ImportBinding' && definition?.type !== 'FunctionName') {
    judge.refuse(callee, 'a call of what is neither imported, declared nor given');
  } else if (judge.isPredicate(callee)) {
    judge.refuseTest(callee);
  }
}

function isRowCall(callee: TSESTree.Node, judge: Judge): boolean {
  return (
    callee.type === 'MemberExpression' &&
    callee.property.type === 'Identifier' &&
    !callee.computed &&
    ['push', 'pop'].includes(callee.property.name) &&
    judge.isArray(callee.object)
  );
}

export function judgeCall(node: TSESTree.CallExpression, judge: Judge): void {
  const { callee } = node;
  if (callee.type === 'Identifier') {
    judgeNamedCall(callee, judge);
  } else if (TESTS.has(ownMember(callee, judge))) {
    judgeTest(node, node.arguments[0], judge);
  } else if (
    callee.type !== 'Super' &&
    !isRowCall(callee, judge) &&
    !(isFrozenConstant(node, judge) && isInAConstant(node))
  ) {
    judge.refuse(node, 'a call of this member');
  }
}
