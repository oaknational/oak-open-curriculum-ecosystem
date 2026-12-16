import { ASTUtils, type TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';

/** The members that make a property by other means than writing it. */
const DEFINERS = ['defineProperty', 'defineProperties', '__defineGetter__', '__defineSetter__'];

const CREATE = 'Object.create with a second argument, or not called where it is named,';

function isObject(node: TSESTree.Node): boolean {
  return node.type === 'MemberExpression'
    ? ASTUtils.getPropertyName(node) === 'Object'
    : ASTUtils.isIdentifier(node) && node.name === 'Object';
}

/** A second argument of `Object.create` describes properties; a spread may hold one. */
function describesNothing(node: TSESTree.CallExpression): boolean {
  return node.arguments.length < 2 && node.arguments.every((one) => one.type !== 'SpreadElement');
}

/** `Object.create`, but where it is called at once with a prototype alone. */
function isCreateThatMayDescribe(node: TSESTree.MemberExpression): boolean {
  const { parent } = node;
  return (
    ASTUtils.getPropertyName(node) === 'create' &&
    isObject(node.object) &&
    !(parent.type === 'CallExpression' && parent.callee === node && describesNothing(parent))
  );
}

/** `create` taken out of `Object` by its name. */
function takesCreate(node: TSESTree.Property): boolean {
  const holder = node.parent.parent;
  return (
    ASTUtils.getPropertyName(node) === 'create' &&
    holder?.type === 'VariableDeclarator' &&
    holder.init !== null &&
    isObject(holder.init)
  );
}

/**
 * Refuses a property that runs code when it is read: the declaration of an
 * accessor, what defines a property by its descriptor, and the name `Proxy`.
 */
export const foundationsNoAccessorRule: RuleWithReappraisingMessages<'accessorRefused'> = {
  meta: {
    type: 'problem',
    docs: { description: 'Refuse a property that runs code when read, in the foundations.' },
    schema: [],
    messages: {
      accessorRefused: createMessage({
        prohibition:
          'foundations-no-accessor: {{construct}} is refused in the foundations, where reading a property runs no code.',
        reappraisal:
          'Declare a data property, or a function that is called by name. A read of a value the foundations made must not be able to throw. How: packages/foundations/README.md#no-exception-inside',
      }),
    },
  },
  create(context) {
    const refuse = (node: TSESTree.Node, construct: string): void => {
      context.report({ node, messageId: 'accessorRefused', data: { construct } });
    };
    const refuseDefiner = (node: TSESTree.MemberExpression | TSESTree.Property): void => {
      const name = ASTUtils.getPropertyName(node, context.sourceCode.getScope(node));
      if (name !== null && DEFINERS.includes(name)) {
        refuse(node, name);
      }
    };
    return {
      ':matches(MethodDefinition, TSAbstractMethodDefinition, Property, TSMethodSignature)[kind=/^[gs]et$/]'(
        node: TSESTree.Node,
      ) {
        refuse(node, 'a get or set member');
      },
      ':matches(AccessorProperty, TSAbstractAccessorProperty)'(node: TSESTree.Node) {
        refuse(node, 'an accessor field');
      },
      MemberExpression(node) {
        refuseDefiner(node);
        if (isCreateThatMayDescribe(node)) {
          refuse(node, CREATE);
        }
      },
      'ObjectPattern > Property'(node: TSESTree.Property) {
        refuseDefiner(node);
        if (takesCreate(node)) {
          refuse(node, CREATE);
        }
      },
      "Identifier[name='Proxy']"(node: TSESTree.Identifier) {
        refuse(node, 'Proxy');
      },
    };
  },
};
