import { ESLintUtils, type TSESLint, type TSESTree } from '@typescript-eslint/utils';

import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';
import {
  ADMITTED,
  isAssignment,
  isAtModuleLevel,
  isConstant,
  isFieldSet,
  isFrozenConstant,
  isGiven,
  isNamedRead,
  isOfNothingOpen,
  isOperation,
  isPlaceOfARow,
  isPlaceOfATuple,
  isRest,
  judgeCall,
  judgeModule,
  judgeTest,
  TYPES_ALONE,
  type Judge,
} from './foundations-strict-subset-list.js';
import { typeConditions } from './foundations-strict-subset-types.js';

type MessageIds = 'notOnTheList' | 'testsAValue';

/** A kind of node in words: `SwitchStatement` is "this switch statement". */
function inWords(kind: string): string {
  const words = kind.replace(/^TS/u, '').replaceAll(/(?<=[a-z])(?=[A-Z])/gu, ' ');
  return `this ${words.toLowerCase()}`;
}

/** The type that `satisfies` or `as` gives a value. */
function isTypeOfAValue({ parent, type }: TSESTree.Node): boolean {
  return (
    (parent?.type === 'TSSatisfiesExpression' || parent?.type === 'TSAsExpression') &&
    type === parent.typeAnnotation.type
  );
}

/** A constructor passes its arguments to `super` and sets fields, and does nothing else. */
function isConstructor(node: TSESTree.MethodDefinition, judge: Judge): boolean {
  const statements = node.value.body?.body ?? [];
  return (
    node.kind === 'constructor' &&
    statements.every((statement) => {
      const made = statement.type === 'ExpressionStatement' ? statement.expression : statement;
      const isSuper = made.type === 'CallExpression' && made.callee.type === 'Super';
      return isSuper || isFieldSet(made, judge);
    })
  );
}

/** Whether a field is given its value: by its class, or as `cause` is by `Error`. */
function isSet({ declare, definite, key }: TSESTree.PropertyDefinition): boolean {
  return !definite && (!declare || (key.type === 'Identifier' && key.name === 'cause'));
}

function judgeVariables(node: TSESTree.VariableDeclaration, judge: Judge): void {
  if (node.kind !== 'const' && (node.kind !== 'let' || isAtModuleLevel(node))) {
    judge.refuse(node, `${node.kind}, here,`);
  }
  if (isAtModuleLevel(node)) {
    for (const { init, id } of node.declarations) {
      if (init === null || !(isConstant(init, judge) || isFrozenConstant(init, judge))) {
        judge.refuse(
          init ?? id,
          'a value made when the module loads, which is no literal, no arithmetic on constants and no frozen object of them,',
        );
      }
    }
  }
}

/** An operator with one operand: a test, a negation, or a number's sign. */
function judgeUnary(node: TSESTree.UnaryExpression, judge: Judge): void {
  if (node.operator === 'typeof') {
    judgeTest(node, node.argument, judge);
  } else if (node.operator !== '!' && !(node.operator === '-' && judge.isNumber(node.argument))) {
    judge.refuse(node, `the operator ${node.operator}, here,`);
  }
}

/** A read of a member. What is called or assigned to is judged by its call or its assignment. */
function isRead(node: TSESTree.MemberExpression, judge: Judge): boolean {
  const { parent } = node;
  return (
    (parent.type === 'CallExpression' && parent.callee === node) ||
    (parent.type === 'AssignmentExpression' && parent.left === node) ||
    isPlaceOfARow(node, judge) ||
    isPlaceOfATuple(node, judge) ||
    isNamedRead(node, judge)
  );
}

/** A spread of a rest parameter into what a caller gave, called or made. */
function isGivenOn({ argument, parent }: TSESTree.SpreadElement, judge: Judge): boolean {
  return (
    (parent.type === 'CallExpression' || parent.type === 'NewExpression') &&
    isGiven(parent.callee, judge) &&
    isRest(argument, judge)
  );
}

/** Without the option a read of a row is typed as if it always found something. */
const UNCHECKED_INDEX =
  'foundations-strict-subset reads from the types that an index may miss. Turn on noUncheckedIndexedAccess in the tsconfig of the package. How: packages/foundations/README.md#no-exception-inside';

/** Admits a kind of node under a condition, and refuses it by name without it. */
type Admit = <N extends TSESTree.Node>(
  construct: string,
  condition: (node: N) => boolean,
) => (node: N) => void;

/** The kinds of the list that make a module, a function and a class, each with its condition. */
function declarations(judge: Judge, admit: Admit): TSESLint.RuleListener {
  return {
    Program: (node) => {
      judgeModule(node, judge);
    },
    VariableDeclaration: (node) => {
      judgeVariables(node, judge);
    },
    ImportDeclaration: admit('an import of no name', (node) => node.specifiers.length > 0),
    FunctionDeclaration: admit(
      'a function inside a function, an async function or a generator',
      (node) => isAtModuleLevel(node) && !node.async && !node.generator,
    ),
    TSDeclareFunction: admit('a function declared elsewhere', (node) => !node.declare),
    ClassDeclaration: admit(
      'a class inside a function, or one that extends no Error,',
      (node) =>
        isAtModuleLevel(node) &&
        node.superClass?.type === 'Identifier' &&
        judge.isErrorClass(node.superClass),
    ),
    PropertyDefinition: admit(
      'a field whose value is no literal, or that is only said to be there,',
      (node) =>
        !node.computed && isSet(node) && (node.value === null || isConstant(node.value, judge)),
    ),
    MethodDefinition: admit('a method, or a constructor that does more than its part,', (node) =>
      isConstructor(node, judge),
    ),
    FunctionExpression: admit(
      'a function written as a value',
      (node) => node.parent.type === 'MethodDefinition',
    ),
    Super: admit('super, here,', (node) => node.parent.type === 'CallExpression'),
    ThisExpression: admit(
      'this, here,',
      ({ parent }) => parent.parent !== undefined && isFieldSet(parent.parent, judge),
    ),
    VariableDeclarator: admit('a variable only said to be set', (node) => !node.definite),
    ForOfStatement: admit(
      'a loop over what no caller gave, or into what is there already,',
      ({ left, right }) => left.type === 'VariableDeclaration' && isGiven(right, judge),
    ),
  };
}

/** The kinds of the list that make a value, each with its condition. */
function values(judge: Judge, admit: Admit): TSESLint.RuleListener {
  return {
    Literal: admit(
      'a regular expression or a bigint',
      (node) => !('regex' in node) && !('bigint' in node),
    ),
    ArrayExpression: admit('a gap in an array', (node) => !node.elements.includes(null)),
    Property: admit('a property whose name is computed', (node) => !node.computed),
    SequenceExpression: admit(
      'a comma, here,',
      (node) => node.parent.type === 'ForStatement' && node.parent.update === node,
    ),
    AssignmentExpression: admit('this assignment', (node) => isAssignment(node, judge)),
    BinaryExpression: admit('this operator, on these values,', (node) => isOperation(node, judge)),
    LogicalExpression: admit('the operator ??', (node) => node.operator !== '??'),
    UnaryExpression: (node) => {
      judgeUnary(node, judge);
    },
    Identifier: admit('a function named before its end', (node) => isOfNothingOpen(node, judge)),
    MemberExpression: (node) => {
      if (!isRead(node, judge)) {
        judge.refuse(
          node,
          node.computed
            ? 'a read by this key'
            : 'a read of a property the foundations do not declare',
        );
      }
    },
    CallExpression: (node) => {
      judgeCall(node, judge);
    },
    NewExpression: admit('a new of a class that no caller gave', (node) =>
      isGiven(node.callee, judge),
    ),
    SpreadElement: admit('this spread', (node) => isGivenOn(node, judge)),
    TSAsExpression: admit(
      'a type assertion',
      (node) => judge.sourceCode.getText(node.typeAnnotation) === 'const',
    ),
  };
}

/**
 * Admits what the one list names and reports every other construct, in a source
 * file of a layer below the top: so what is written there completes, on the
 * types it is given.
 *
 * @remarks
 * A construct that is refused is reported once, and what it holds is not judged.
 * The rule reads types, and fails the run where there are none.
 */
export const foundationsStrictSubsetRule: RuleWithReappraisingMessages<MessageIds> = {
  meta: {
    type: 'problem',
    docs: { description: 'Admit in an element of the foundations only what completes.' },
    schema: [],
    messages: {
      notOnTheList: createMessage({
        prohibition:
          'foundations-strict-subset: {{construct}} is not among the constructs an element below the top layer is written in.',
        reappraisal:
          'Write it with the constructs the list names, each of which completes on the types it is given. If the element cannot be written so, step back: it holds something that belongs to a public face or to an element not yet drawn out. How: packages/foundations/README.md#no-exception-inside',
      }),
      testsAValue: createMessage({
        prohibition:
          'foundations-strict-subset: only a public face tests what a value is; inside the foundations a value is typed and trusted.',
        reappraisal:
          'Take a typed parameter, and let the public face that receives the value test it. How: packages/foundations/README.md#validation-runs-in-a-public-face',
      }),
    },
  },
  create(context) {
    /** The nodes whose insides are not judged: types, and what is refused already. */
    const closed = new Set<TSESTree.Node>();
    // The parent of a program is null when the linter walks it, whatever its type says.
    const isClosed = (node: TSESTree.Node | null | undefined): boolean =>
      node ? closed.has(node) || isClosed(node.parent) : false;
    const report = (node: TSESTree.Node, messageId: MessageIds, construct = ''): void => {
      if (!isClosed(node)) {
        closed.add(node);
        context.report({ node, messageId, data: { construct } });
      }
    };
    const services = ESLintUtils.getParserServices(context);
    if (services.program.getCompilerOptions().noUncheckedIndexedAccess !== true) {
      throw new Error(UNCHECKED_INDEX);
    }
    const judge: Judge = {
      ...typeConditions(services),
      sourceCode: context.sourceCode,
      refuse: (node, construct) => {
        report(node, 'notOnTheList', construct);
      },
      refuseTest: (node) => {
        report(node, 'testsAValue');
      },
    };
    const admit: Admit = (construct, condition) => (node) => {
      if (!isClosed(node) && !condition(node)) {
        judge.refuse(node, construct);
      }
    };
    const listed = { ...declarations(judge, admit), ...values(judge, admit) };
    return {
      ...listed,
      // Runs for a node before the listener of its kind, and before any node inside it: so what
      // is closed here is closed by the time its insides are walked.
      '*'(node: TSESTree.Node) {
        if (TYPES_ALONE.has(node.type) || isTypeOfAValue(node)) {
          closed.add(node);
        } else if (!ADMITTED.has(node.type) && !Object.hasOwn(listed, node.type)) {
          judge.refuse(node, inWords(node.type));
        }
      },
    };
  },
};
