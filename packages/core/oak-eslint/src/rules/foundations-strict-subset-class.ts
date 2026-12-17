/**
 * The classes of the one list: a class that comes from `Error`, and a sealed
 * class, which holds its state in private fields and offers functions over it.
 *
 * @remarks
 * A private field can be read only on an object its class made: on any other the
 * read throws. So in a sealed class `this` stands in front of a private name and
 * nowhere else, a method is never a value that could be called without its
 * object, and nothing but setting fields runs before an object is whole.
 */
import type { TSESTree } from '@typescript-eslint/utils';

import { isConstant, isFieldSet, type Judge } from './foundations-strict-subset-list.js';

/** The class a node is in, where that class extends nothing. */
function sealedClassOf(node: TSESTree.Node | undefined): TSESTree.ClassDeclaration | undefined {
  if (node?.type === 'ClassDeclaration') {
    return isSealed(node) ? node : undefined;
  }
  return node && sealedClassOf(node.parent);
}

/** Whether a class extends nothing, and is made as it stands. */
export function isSealed(node: TSESTree.ClassDeclaration): boolean {
  return node.superClass === null && !node.abstract && !node.declare;
}

/** What a private name written after `this` names, in the sealed class it is in. */
function ownMember(node: TSESTree.Node): TSESTree.ClassElement | undefined {
  if (
    node.type !== 'MemberExpression' ||
    node.object.type !== 'ThisExpression' ||
    node.property.type !== 'PrivateIdentifier'
  ) {
    return undefined;
  }
  const { name } = node.property;
  return sealedClassOf(node)?.body.body.find(
    (member) =>
      'key' in member && member.key.type === 'PrivateIdentifier' && member.key.name === name,
  );
}

/** A private field of this object. */
export function isOwnField(node: TSESTree.Node): boolean {
  return ownMember(node)?.type === 'PropertyDefinition';
}

/** A private method of this object, declared above the method that calls it. */
export function isEarlierMethod(node: TSESTree.Node): boolean {
  const member = ownMember(node);
  return member?.type === 'MethodDefinition' && member.range[1] < node.range[0];
}

/** A private name of a sealed class. A read of it from another object is refused as a read. */
export function isOwnName(node: TSESTree.PrivateIdentifier): boolean {
  return sealedClassOf(node) !== undefined;
}

/** `this`, in front of a private name or of a field its constructor sets. */
export function isThisInPlace({ parent }: TSESTree.ThisExpression, judge: Judge): boolean {
  return (
    ownMember(parent) !== undefined ||
    (parent.parent !== undefined && isFieldSet(parent.parent, judge))
  );
}

/** Whether a field is given its value: by its class, or as `cause` is by `Error`. */
function isSet({ declare, definite, key }: TSESTree.PropertyDefinition): boolean {
  return !definite && (!declare || (key.type === 'Identifier' && key.name === 'cause'));
}

/** A field that holds a literal or what its constructor sets, and is private in a sealed class. */
export function isField(node: TSESTree.PropertyDefinition, judge: Judge): boolean {
  const isPrivate = node.key.type === 'PrivateIdentifier' && !node.static;
  return (
    !node.computed &&
    isSet(node) &&
    (node.value === null || isConstant(node.value, judge)) &&
    (sealedClassOf(node) === undefined || isPrivate)
  );
}

/** A constructor passes its arguments to `super` and sets fields, and does nothing else. */
function isConstructor(node: TSESTree.MethodDefinition, judge: Judge): boolean {
  const statements = node.value.body?.body ?? [];
  return statements.every((statement) => {
    const made = statement.type === 'ExpressionStatement' ? statement.expression : statement;
    const isSuper = made.type === 'CallExpression' && made.callee.type === 'Super';
    return isSuper || isFieldSet(made, judge);
  });
}

/** A constructor, or a method of a sealed class. */
export function isClassFunction(node: TSESTree.MethodDefinition, judge: Judge): boolean {
  if (node.kind === 'constructor') {
    return isConstructor(node, judge);
  }
  const { async, generator } = node.value;
  return (
    node.kind === 'method' &&
    sealedClassOf(node) !== undefined &&
    ![node.static, node.computed, async, generator].includes(true)
  );
}
