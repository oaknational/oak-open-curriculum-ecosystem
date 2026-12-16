import { ASTUtils, type TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';

/**
 * Refuses what can reject: an async function of any form, `await`, the name
 * `Promise` wherever it is written, and a call of a member named `then`.
 *
 * @remarks
 * The foundations answer a failure as a value. A rejection is a second way to
 * fail, which no type declares.
 */
export const foundationsNoAsyncRule: RuleWithReappraisingMessages<'asyncRefused'> = {
  meta: {
    type: 'problem',
    docs: { description: 'Refuse what can reject in the capability foundations.' },
    schema: [],
    messages: {
      asyncRefused: createMessage({
        prohibition:
          'foundations-no-async: {{construct}} is refused in the foundations, where nothing may reject.',
        reappraisal:
          'Write the element as plain synchronous code; what must wait belongs to a tool or a library above the foundations. How: packages/foundations/README.md#no-exception-inside',
      }),
    },
  },
  create(context) {
    const refuse = (node: TSESTree.Node, construct: string): void => {
      context.report({ node, messageId: 'asyncRefused', data: { construct } });
    };
    const refuseAsync = (node: TSESTree.FunctionLike): void => {
      if (node.async) {
        refuse(node, 'an async function');
      }
    };
    return {
      FunctionDeclaration: refuseAsync,
      FunctionExpression: refuseAsync,
      ArrowFunctionExpression: refuseAsync,
      AwaitExpression(node) {
        refuse(node, 'await');
      },
      'ForOfStatement[await=true]'(node: TSESTree.ForOfStatement) {
        refuse(node, 'for await');
      },
      "VariableDeclaration[kind='await using']"(node: TSESTree.VariableDeclaration) {
        refuse(node, 'await using');
      },
      "Identifier[name='Promise']"(node: TSESTree.Identifier) {
        refuse(node, 'Promise');
      },
      'CallExpression > MemberExpression.callee'(node: TSESTree.MemberExpression) {
        if (ASTUtils.getPropertyName(node, context.sourceCode.getScope(node)) === 'then') {
          refuse(node, 'a call of then');
        }
      },
    };
  },
};
