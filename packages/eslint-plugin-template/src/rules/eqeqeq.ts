import type { AST, Binary } from '@angular-eslint/bundled-angular-compiler';
import {
  ASTWithSource,
  LiteralPrimitive,
} from '@angular-eslint/bundled-angular-compiler';
import { ensureTemplateParser } from '@angular-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';
import { createESLintRule } from '../utils/create-eslint-rule';
import { getNearestNodeFrom } from '../utils/get-nearest-node-from';
import {
  isLiteralPrimitive,
  isStringLiteralPrimitive,
} from '../utils/literal-primitive';

export type Options = [{ readonly allowNullOrUndefined?: boolean }];
export type MessageIds = 'eqeqeq' | 'suggestStrictEquality';
export const RULE_NAME = 'eqeqeq';
const DEFAULT_OPTIONS: Options[0] = { allowNullOrUndefined: false };

export default createESLintRule<Options, MessageIds>({
  name: 'eqeqeq',
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Requires `===` and `!==` in place of `==` and `!=`',
      recommended: 'recommended',
    },
    hasSuggestions: true,
    fixable: 'code',
    schema: [
      {
        type: 'object',
        properties: {
          allowNullOrUndefined: {
            type: 'boolean',
            default: DEFAULT_OPTIONS.allowNullOrUndefined,
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      eqeqeq:
        'Expected `{{expectedOperation}}` but received `{{actualOperation}}`',
      suggestStrictEquality:
        'Replace `{{actualOperation}}` with `{{expectedOperation}}`',
    },
    defaultOptions: [DEFAULT_OPTIONS],
  },
  create(context, [{ allowNullOrUndefined }]) {
    ensureTemplateParser(context);
    const sourceCode = context.sourceCode;

    return {
      'Binary[operation=/^(==|!=)$/]'(node: Binary) {
        const {
          left,
          operation,
          right,
          sourceSpan: { start, end },
        } = node;

        if (allowNullOrUndefined && (isNilValue(left) || isNilValue(right))) {
          return;
        }

        const data = {
          actualOperation: operation,
          expectedOperation: `${operation}=`,
        } as const;
        context.report({
          loc: {
            start: sourceCode.getLocFromIndex(start),
            end: sourceCode.getLocFromIndex(end),
          },
          messageId: 'eqeqeq',
          data,
          ...(isStringNonNumericValue(left) || isStringNonNumericValue(right)
            ? {
                fix: (fixer) => getFix({ node, sourceCode, fixer }),
              }
            : {
                suggest: [
                  {
                    messageId: 'suggestStrictEquality',
                    fix: (fixer) => getFix({ node, sourceCode, fixer }),
                    data,
                  },
                ],
              }),
        });
      },
    };
  },
});

const getFix = ({
  node,
  sourceCode,
  fixer,
}: {
  node: Binary;
  sourceCode: Readonly<TSESLint.SourceCode>;
  fixer: TSESLint.RuleFixer;
}): TSESLint.RuleFix | null => {
  const result = getNearestNodeFrom(node, isASTWithSource);

  // Angular computes the source spans of an expression from where its value
  // starts. For property bindings and interpolations that offset includes the
  // value's leading whitespace, but for event bindings it skips it, so their
  // spans run ahead of the template text by the length of that whitespace.
  let offset = 0;
  if (result) {
    const {
      source,
      sourceSpan: { start },
    } = result;

    if (!source) return null;

    if (!sourceCode.text.startsWith(source, start)) {
      const trimmedSource = source.trimStart();
      if (sourceCode.text.startsWith(trimmedSource, start)) {
        offset = source.length - trimmedSource.length;
      }
    }
  }

  // Only whitespace can separate the operator from its operands. Anything else
  // means the spans don't line up with the template text (for example when
  // the value contains HTML entities), so there is nothing safe to change.
  const { left, operation, right } = node;
  const operatorRegionStart = left.sourceSpan.end - offset;
  const operatorRegion = sourceCode.text.slice(
    operatorRegionStart,
    right.sourceSpan.start - offset,
  );
  if (operatorRegion.trim() !== operation) return null;

  const operatorEnd =
    operatorRegionStart + operatorRegion.indexOf(operation) + operation.length;

  return fixer.insertTextAfterRange([operatorEnd, operatorEnd], '=');
};

function isASTWithSource(node: unknown): node is ASTWithSource {
  return node instanceof ASTWithSource;
}

function isNumeric(value: unknown): value is number | string {
  return (
    !Number.isNaN(Number.parseFloat(String(value))) &&
    Number.isFinite(Number(value))
  );
}

function isStringNonNumericValue(
  ast: AST,
): ast is LiteralPrimitive & { value: string } {
  return isStringLiteralPrimitive(ast) && !isNumeric(ast.value);
}

function isNilValue(
  ast: AST,
): ast is LiteralPrimitive & { value: null | undefined } {
  return (
    isLiteralPrimitive(ast) && (ast.value === null || ast.value === undefined)
  );
}

export const RULE_DOCS_EXTENSION = {
  rationale:
    'The == and != operators perform type coercion before comparison, which can lead to unexpected and confusing results. For example, "0" == 0 is true, [] == false is true, and null == undefined is true. These implicit conversions make code harder to understand and can hide bugs. The strict equality operators === and !== compare both value and type without coercion, making comparisons predictable and explicit. This is a widely accepted JavaScript/TypeScript best practice that Angular templates should follow for consistency with TypeScript code. The rule can optionally allow == and != when comparing to null or undefined, as this is a common pattern for checking if a value exists.',
};
