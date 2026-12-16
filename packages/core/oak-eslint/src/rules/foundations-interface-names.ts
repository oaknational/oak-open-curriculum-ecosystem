import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';

function nameOf(node: TSESTree.Identifier | TSESTree.StringLiteral): string {
  return node.type === 'Identifier' ? node.name : node.value;
}

/** The names an exported declaration makes: each variable's, or the one of the rest. */
function declaredNames(
  node: TSESTree.NamedExportDeclarations,
  sourceCode: Readonly<TSESLint.SourceCode>,
): readonly string[] {
  if (node.type === 'VariableDeclaration') {
    return sourceCode.getDeclaredVariables?.(node).map((variable) => variable.name) ?? [];
  }
  return node.id === null ? [] : [sourceCode.getText(node.id)];
}

/** The names one statement of a file exports. */
function exportedNames(
  node: TSESTree.ProgramStatement,
  sourceCode: Readonly<TSESLint.SourceCode>,
): readonly string[] {
  if (node.type === 'ExportDefaultDeclaration') {
    return ['default'];
  }
  if (node.type === 'ExportAllDeclaration') {
    return node.exported === null ? [] : [nameOf(node.exported)];
  }
  if (node.type !== 'ExportNamedDeclaration') {
    return [];
  }
  return node.declaration === null
    ? node.specifiers.map((specifier) => nameOf(specifier.exported))
    : declaredNames(node.declaration, sourceCode);
}

/**
 * Counts the distinct names a file exports, types among them, and refuses more
 * than its limit. The names of an `export *` are stated in another file and are
 * not counted: the shared configuration refuses that form in every file.
 */
export const foundationsInterfaceNamesRule: RuleWithReappraisingMessages<
  'manyNames',
  [{ readonly limit: number }]
> = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Limit the names an interface of the foundations offers.' },
    schema: [
      {
        type: 'object',
        properties: { limit: { type: 'integer', minimum: 1 } },
        required: ['limit'],
        additionalProperties: false,
      },
    ],
    messages: {
      manyNames: createMessage({
        prohibition:
          'foundations-interface-names: this interface offers {{count}} names; the limit is {{limit}}.',
        reappraisal:
          'An interface that offers many names holds more than one idea. Step back: divide the element where the ideas part, or draw a smaller complete unit out beneath it. How: packages/foundations/README.md#an-interface-with-many-names',
      }),
    },
  },
  create(context) {
    const [{ limit }] = context.options;
    return {
      Program(node) {
        const names = node.body.flatMap((statement) =>
          exportedNames(statement, context.sourceCode),
        );
        const count = new Set(names).size;
        if (count > limit) {
          context.report({ node, messageId: 'manyNames', data: { count, limit } });
        }
      },
    };
  },
};
