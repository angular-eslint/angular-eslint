import { createESLintRule } from '../utils/create-eslint-rule';
import { AST_NODE_TYPES, TSESLint, TSESTree } from '@typescript-eslint/utils';

export type Options = [];
export type MessageIds = 'computedMissingReturn';
export const RULE_NAME = 'computed-must-return';

export default createESLintRule<[], MessageIds>({
  name: RULE_NAME,
  meta: {
    type: 'problem',
    docs: {
      description: `Ensures that computed() returns a value. Omitting the value is likely a mistake.`,
    },
    schema: [],
    messages: {
      computedMissingReturn: 'computed() is missing a return value',
    },
    defaultOptions: [],
  },
  create(context) {
    // One entry per code path being traversed, the innermost last, so that a
    // `return` counts only for the function it leaves, never for an outer one.
    const codePathStack: { hasReturnWithValue: boolean }[] = [];

    function onCodePathEnd(codePath: TSESLint.CodePath, node: TSESTree.Node) {
      const hasReturnWithValue = codePathStack.pop()?.hasReturnWithValue;

      if (
        isBlockBodiedComputedCallback(node) &&
        !hasReturnWithValue &&
        canCompleteNormally(codePath)
      ) {
        context.report({
          node: node.parent,
          messageId: 'computedMissingReturn',
        });
      }
    }

    return {
      onCodePathStart() {
        codePathStack.push({ hasReturnWithValue: false });
      },

      // `RuleListener` types every listener as taking one node, and leaves the
      // code path ones to an assertion:
      // https://github.com/typescript-eslint/typescript-eslint/issues/6993
      onCodePathEnd: onCodePathEnd as unknown as TSESLint.RuleFunction,

      ReturnStatement(node: TSESTree.ReturnStatement) {
        const codePathInfo = codePathStack.at(-1);

        if (node.argument && codePathInfo) {
          codePathInfo.hasReturnWithValue = true;
        }
      },
    };
  },
});

/**
 * Whether the node is an inline callback of `computed()` whose value comes
 * from `return` statements. An arrow function with an expression body is left
 * out: its body is its value.
 */
function isBlockBodiedComputedCallback(
  node: TSESTree.Node,
): node is TSESTree.ArrowFunctionExpression | TSESTree.FunctionExpression {
  return (
    (node.type === AST_NODE_TYPES.FunctionExpression ||
      (node.type === AST_NODE_TYPES.ArrowFunctionExpression &&
        !node.expression)) &&
    node.parent.type === AST_NODE_TYPES.CallExpression &&
    node.parent.callee.type === AST_NODE_TYPES.Identifier &&
    node.parent.callee.name === 'computed' &&
    node.parent.arguments[0] === node
  );
}

/**
 * Whether the function body can finish without throwing, by a `return` or by
 * running off its end. A body that always throws, or loops forever, has no
 * path a `return` could be missing from.
 *
 * The segments are filtered because ESLint keeps an unreachable one in
 * `returnedSegments` for a `return` whose `finally` block always throws.
 */
function canCompleteNormally(codePath: TSESLint.CodePath): boolean {
  return codePath.returnedSegments.some((segment) => segment.reachable);
}

export const RULE_DOCS_EXTENSION = {
  rationale:
    "`computed()` is used to transform signal values. If no value is returned from `computed()`, it's likely a mistake. A callback that never finishes normally, for example one that always throws, has no value to return and is not reported. The rule does not use type information, so it still reports a callback that only the types show never finishes: one that ends in a call to a function returning `never`, where `return fail()` passes, or one whose `switch` throws from every case of a union but has no `default`. A callback that returns a value on some paths and runs off its end on others is not reported: TypeScript's `noImplicitReturns` covers it.",
};
