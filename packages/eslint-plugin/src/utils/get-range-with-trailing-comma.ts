import type { TSESLint, TSESTree } from '@typescript-eslint/utils';
import { ASTUtils } from '@typescript-eslint/utils';

/**
 * Returns the range of a node, extended to the comma that directly follows it.
 */
export function getRangeWithTrailingComma(
  sourceCode: Readonly<TSESLint.SourceCode>,
  node: TSESTree.Node,
): Readonly<TSESTree.Range> {
  const tokenAfter = sourceCode.getTokenAfter(node);
  return tokenAfter && ASTUtils.isCommaToken(tokenAfter)
    ? [node.range[0], tokenAfter.range[1]]
    : node.range;
}
