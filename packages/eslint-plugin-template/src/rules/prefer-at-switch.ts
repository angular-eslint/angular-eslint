import {
  AST,
  ASTWithSource,
  Binary,
  Block as HtmlBlock,
  Element as HtmlElement,
  Expansion as HtmlExpansion,
  HtmlParser,
  ParseTreeResult,
  PropertyRead,
  RecursiveAstVisitor,
  SafePropertyRead,
  Text as HtmlText,
  TmplAstIfBlock,
  TmplAstIfBlockBranch,
  Unary,
} from '@angular-eslint/bundled-angular-compiler';
import { getTemplateParserServices } from '@angular-eslint/utils';
import { ReportFixFunction } from '@typescript-eslint/utils/ts-eslint';
import {
  areEquivalentASTs,
  AreEquivalentASTsOptions,
} from '../utils/are-equivalent-asts';
import { containsPipe } from '../utils/contains-pipe';
import { createESLintRule } from '../utils/create-eslint-rule';
import {
  isLiteralPrimitive,
  isStringLiteralPrimitive,
  isTemplateLiteral,
} from '../utils/literal-primitive';
import { toRange } from '../utils/to-range';
import { unwrapParenthesizedExpression } from '../utils/unwrap-parenthesized-expression';

export type Options = [{ readonly minimumCases: number }];
export type MessageIds = 'preferAtSwitch';
export const RULE_NAME = 'prefer-at-switch';

const DEFAULT_MINIMUM_CASES = 3;

export default createESLintRule<Options, MessageIds>({
  name: RULE_NAME,
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: {
      description:
        'Prefer using `@switch` instead of `@if` branches that compare the same expression to different values.',
    },
    schema: [
      {
        type: 'object',
        properties: {
          minimumCases: {
            type: 'integer',
            minimum: 1,
            description:
              'The minimum number of `@if` and `@else if` branches before the `@if` is reported, which is the number of `@case` blocks its `@switch` has. The `@else` does not count, and a branch with several values (`a === 1 || a === 2`) counts once. At `1`, a single branch followed by `@else` is reported only when every value that it compares to is a string literal: quoted, or a template literal without substitutions.',
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      preferAtSwitch:
        'Prefer `@switch` over `@if` branches that compare the same expression to different values. A `@switch` with a `@case` for every value can end with `@default never;` to be checked for exhaustiveness (assign the expression to a `@let` first if it is a call or a property of an object whose type is a union).',
    },
    defaultOptions: [{ minimumCases: DEFAULT_MINIMUM_CASES }],
  },
  create(context, [{ minimumCases }]) {
    const parserServices = getTemplateParserServices(context);
    const { text } = context.sourceCode;

    function getSourceText(ast: AST): string {
      const { start, end } = unwrapParentheses(ast).sourceSpan;
      return text.slice(start, end);
    }

    let blocksBeforeKeptWhitespace: ReadonlySet<number> | undefined;

    /**
     * Checks whether whitespace that Angular keeps follows the `@if`. The
     * template is read for it once, when the first `@if` is about to be fixed.
     */
    function isBeforeKeptWhitespace({ sourceSpan }: TmplAstIfBlock): boolean {
      blocksBeforeKeptWhitespace ??= findBlocksBeforeKeptWhitespace(text);
      return blocksBeforeKeptWhitespace.has(sourceSpan.end.offset);
    }

    function getFix(
      node: TmplAstIfBlock,
      chain: ComparisonChain,
    ): ReportFixFunction | null {
      const blocks = getSwitchBlocks(chain);
      if (
        !blocks ||
        // A `@switch` evaluates its expression once, where the `@if`
        // evaluates it in every condition that it gets to. That is one run
        // of a pipe instead of several, and one subscription for `| async`.
        containsPipe(chain.expression.ast) ||
        // A block inside a translated message is a placeholder that is named
        // after the block, so a `@switch` there is a different message that
        // the existing translations do not match.
        node.branches.some((branch) => branch.i18n) ||
        // The parser drops the whitespace after an `@if` while it looks for
        // an `@else`, and not after a `@switch`, which would show it.
        isBeforeKeptWhitespace(node)
      ) {
        return null;
      }

      // The text between two branches is not rendered, but it can hold a
      // comment. A comment stays where it is, unless the blocks around it
      // change places, because it would then describe the wrong block.
      const gaps = getGaps(node, text);
      const hasCommentBetweenBranches = gaps.some((gap) => gap.trim() !== '');
      const isReordered = blocks.some(
        ({ branch }, index) => branch !== node.branches[index],
      );

      if (
        (isReordered && hasCommentBetweenBranches) ||
        node.branches.some((branch) => hasCommentInCondition(branch, text))
      ) {
        return null;
      }

      // The contents of the branches are copied as they are, so each `@case`
      // goes at the indentation of the `@if` to stay aligned with them.
      const ifBlockText = text.slice(
        node.sourceSpan.start.offset,
        node.sourceSpan.end.offset,
      );
      const lineBreak = ifBlockText.includes('\r\n') ? '\r\n' : '\n';
      const separator = ifBlockText.includes('\n')
        ? `${lineBreak}${getIndentation(text, node.sourceSpan.start.offset)}`
        : ' ';

      let replacement = `@switch (${getSourceText(chain.expression.ast)}) {`;
      blocks.forEach(({ values, branch }, index) => {
        const gap = gaps[index - 1]?.trim() ? gaps[index - 1] : separator;
        const name = values.length
          ? values
              .map((value) => `@case (${getSourceText(value)})`)
              .join(separator)
          : '@default';
        const content = text.slice(
          getOpeningBraceOffset(branch),
          branch.sourceSpan.end.offset,
        );
        replacement += `${gap}${name} ${content}`;
      });
      replacement += `${separator}}`;

      return (fixer) =>
        fixer.replaceTextRange(toRange(node.sourceSpan), replacement);
    }

    return {
      IfBlock(node: TmplAstIfBlock) {
        const chain = getComparisonChain(node);

        if (
          chain &&
          chain.branches.length >= minimumCases &&
          isParsedInFull(node, text)
        ) {
          context.report({
            loc: parserServices.convertNodeSourceSpanToLoc(node.nameSpan),
            messageId: 'preferAtSwitch',
            fix: getFix(node, chain),
          });
        }
      },
    };
  },
});

/**
 * An `@if` whose conditions all compare the same expression to some values.
 */
interface ComparisonChain {
  readonly expression: ComparedExpression;
  /** The `@if` and `@else if` branches. */
  readonly branches: readonly ComparisonBranch[];
  readonly elseBranch: TmplAstIfBlockBranch | undefined;
}

/**
 * An expression that the conditions may all compare to their values.
 */
interface ComparedExpression {
  readonly ast: AST;
  /** Checks whether a side of a comparison is this expression. */
  isSameAs(other: AST): boolean;
}

interface ComparisonBranch {
  readonly branch: TmplAstIfBlockBranch;
  readonly values: readonly AST[];
  /**
   * Whether the branch is shown when the expression is none of the values
   * (`a !== 1 && a !== 2`) instead of one of them (`a === 1 || a === 2`).
   */
  readonly isNegated: boolean;
}

/**
 * A block of a `@switch` with the branch that its contents come from.
 */
interface SwitchBlock {
  /** The values of the `@case`s of the block. A `@default` has none. */
  readonly values: readonly AST[];
  readonly branch: TmplAstIfBlockBranch;
}

interface Condition {
  readonly comparisons: readonly Binary[];
  readonly isNegated: boolean;
}

function getComparisonChain(node: TmplAstIfBlock): ComparisonChain | undefined {
  if (
    // A lone `@if` does not choose between several contents. An `@if` that
    // does not compile can come without any branch (`suppressParseErrors`).
    node.branches.length < 2 ||
    // A `@case` cannot declare an alias.
    node.branches.some((branch) => branch.expressionAlias)
  ) {
    return undefined;
  }

  const lastBranch = node.branches[node.branches.length - 1];
  const elseBranch = lastBranch.expression ? undefined : lastBranch;
  const conditionalBranches = elseBranch
    ? node.branches.slice(0, -1)
    : node.branches;

  const conditions: Condition[] = [];
  for (const [index, branch] of conditionalBranches.entries()) {
    const condition = getCondition(
      branch,
      // Only the last condition can be negated: a branch after a negated
      // condition is reached for the values of that condition alone.
      index === conditionalBranches.length - 1,
    );
    if (!condition) {
      return undefined;
    }
    conditions.push(condition);
  }

  const expression = findComparedExpression(
    conditions.flatMap(({ comparisons }) => comparisons),
  );
  if (!expression) {
    return undefined;
  }

  const branches = conditions.map(({ comparisons, isNegated }, index) => ({
    branch: conditionalBranches[index],
    values: comparisons.map(({ left, right }) =>
      expression.isSameAs(left) ? right : left,
    ),
    isNegated,
  }));

  // A single branch that tests for a number, a boolean, `null` or the value
  // of another expression is a yes-or-no question. Only a string names one
  // of several states, where the `@else` covers all the others unseen.
  if (branches.length === 1 && !branches[0].values.every(isStringLiteral)) {
    return undefined;
  }

  return { expression, branches, elseBranch };
}

/**
 * Checks whether the parser read the whole `@if`. With `suppressParseErrors`,
 * it hands over what it could recover from a template that does not compile:
 * a block without a condition and a parameter that it does not know are left
 * out, and a condition can lack a part. What is left is not what the author
 * is writing, so the rule neither reports it nor rewrites it.
 */
function isParsedInFull(node: TmplAstIfBlock, text: string): boolean {
  return (
    hasEveryBlock(node, text) &&
    node.branches.every((branch) => hasEveryParameter(branch, text))
  );
}

/**
 * Whitespace and comments, which are all that a template that compiles
 * holds between two branches. A comment cannot contain `-->`, so a run of
 * comments matches in one way only: with `<!--[\s\S]*?-->`, the matcher
 * would try every way to group the comments before it gave up on a run that
 * is not followed by `@else`, which takes time exponential in their number.
 */
const BLANK = String.raw`(?:\s|<!--(?:(?!-->)[\s\S])*-->)*`;
const ONLY_BLANK = new RegExp(`^${BLANK}$`);
const ELSE_AFTER_BLANK = new RegExp(`^${BLANK}@else\\b`);

function hasEveryBlock(node: TmplAstIfBlock, text: string): boolean {
  return (
    // Without the `@if` itself, the branches start at an `@else if`.
    node.branches[0].startSourceSpan.start.offset ===
      node.startSourceSpan.start.offset &&
    // An `@else if` that is left out is still in the text between the
    // branches around it, or after the last of them.
    getGaps(node, text).every((gap) => ONLY_BLANK.test(gap)) &&
    !ELSE_AFTER_BLANK.test(text.slice(node.sourceSpan.end.offset))
  );
}

function hasEveryParameter(
  branch: TmplAstIfBlockBranch,
  text: string,
): boolean {
  const { expression, nameSpan } = branch;
  const parametersEnd = getOpeningBraceOffset(branch);

  if (!expression) {
    // An `@else` takes no parameters.
    return text.slice(nameSpan.end.offset, parametersEnd).trim() === '';
  }

  return (
    expression instanceof ASTWithSource &&
    expression.errors.length === 0 &&
    // Only a `;` can follow the condition, apart from an
    // alias, which the branch holds when there is one.
    /^\s*;?\s*\)\s*$/.test(text.slice(expression.sourceSpan.end, parametersEnd))
  );
}

/**
 * Reads the text between every two consecutive branches.
 */
function getGaps(node: TmplAstIfBlock, text: string): string[] {
  return node.branches
    .slice(1)
    .map((branch, index) =>
      text.slice(
        node.branches[index].sourceSpan.end.offset,
        branch.sourceSpan.start.offset,
      ),
    );
}

/**
 * The start source span of a branch ends with its opening brace.
 */
function getOpeningBraceOffset(branch: TmplAstIfBlockBranch): number {
  return branch.startSourceSpan.end.offset - 1;
}

/**
 * Lists the blocks of the `@switch` that shows the same as the `@if`, or
 * returns `undefined` when that takes more than moving the branches.
 */
function getSwitchBlocks({
  branches,
  elseBranch,
}: ComparisonChain): SwitchBlock[] | undefined {
  const lastBranch = branches[branches.length - 1];

  if (!lastBranch.isNegated) {
    return [...branches, ...(elseBranch ? [toDefault(elseBranch)] : [])];
  }

  const earlierBranches = branches.slice(0, -1);
  const earlierValues = earlierBranches.flatMap(({ values }) => values);

  if (
    // Without an `@else`, nothing is shown for the values of the negated
    // condition, which would take an empty `@case` to say.
    !elseBranch ||
    // A value that an earlier branch compares to never gets to the `@else`,
    // so the `@case` written for it there would never be reached.
    lastBranch.values.some((value) =>
      earlierValues.some((earlierValue) => isSameValue(value, earlierValue)),
    )
  ) {
    return undefined;
  }

  // `@else if (a !== 1) { A } @else { B }` shows `B` for `1` and `A` for
  // everything else, so the `@else` becomes the `@case` and the negated
  // branch the `@default`.
  return [
    ...earlierBranches,
    { values: lastBranch.values, branch: elseBranch },
    toDefault(lastBranch.branch),
  ];
}

/**
 * Checks whether two branches compare to the same value. A string is the
 * same in any quotes (`'x'` and `` `x` ``). `name` and `this.name` count as
 * the same value here, which errs on the side of leaving the `@if` as it is.
 */
function isSameValue(value: AST, other: AST): boolean {
  const stringValue = getStringLiteralValue(value);
  return stringValue === undefined
    ? areEquivalentASTs(value, other, {
        matchParenthesesAndTemplateLiterals: true,
      })
    : stringValue === getStringLiteralValue(other);
}

function toDefault(branch: TmplAstIfBlockBranch): SwitchBlock {
  return { values: [], branch };
}

/**
 * Reads a condition that a `@switch` can express: strict equality
 * comparisons joined by `||` or, where a negated condition is allowed,
 * strict inequality comparisons joined by `&&`.
 */
function getCondition(
  branch: TmplAstIfBlockBranch,
  canBeNegated: boolean,
): Condition | undefined {
  if (!(branch.expression instanceof ASTWithSource)) {
    return undefined;
  }

  const { ast } = branch.expression;
  const equalities = getComparisons(ast, '===', '||');
  if (equalities) {
    return { comparisons: equalities, isNegated: false };
  }

  const inequalities = canBeNegated
    ? getComparisons(ast, '!==', '&&')
    : undefined;
  return inequalities && { comparisons: inequalities, isNegated: true };
}

function getComparisons(
  ast: AST,
  comparisonOperator: string,
  logicalOperator: string,
): Binary[] | undefined {
  ast = unwrapParentheses(ast);

  if (!(ast instanceof Binary)) {
    return undefined;
  }

  if (ast.operation === comparisonOperator) {
    return [ast];
  }

  if (ast.operation === logicalOperator) {
    const left = getComparisons(ast.left, comparisonOperator, logicalOperator);
    const right = getComparisons(
      ast.right,
      comparisonOperator,
      logicalOperator,
    );
    return left && right && [...left, ...right];
  }

  return undefined;
}

/**
 * Finds the one expression that takes part in every comparison. A literal
 * is never that expression, because it is always the value compared to.
 */
function findComparedExpression(
  comparisons: readonly Binary[],
): ComparedExpression | undefined {
  let candidates = [comparisons[0].left, comparisons[0].right]
    .filter((candidate) => !isLiteral(candidate))
    .map(toComparedExpression);

  for (const { left, right } of comparisons) {
    candidates = candidates.filter(
      (candidate) => candidate.isSameAs(left) || candidate.isSameAs(right),
    );
  }

  // With two candidates left, there is no telling which
  // side is the expression and which is the value.
  return candidates.length === 1 ? candidates[0] : undefined;
}

function toComparedExpression(ast: AST): ComparedExpression {
  const propertyNames = new PropertyNameCollector();
  ast.visit(propertyNames);

  const options: AreEquivalentASTsOptions = {
    // `name` reads a template local (for example a `@let` declaration) when
    // there is one, and `this.name` never does. The rule does not know the
    // template locals, so it takes every name in the expression for one,
    // which keeps `name` and `this.name` apart for all of them.
    templateLocals: propertyNames.names,
    // Parentheses do not change what is compared.
    matchParenthesesAndTemplateLiterals: true,
  };

  // `areEquivalentASTs` keeps the parentheses around an optional chain,
  // which end it inside a longer expression (`(a?.b).c`). Around a whole
  // side of a comparison there is nothing after them to end, so they go.
  const unwrapped = unwrapParentheses(ast);
  return {
    ast,
    isSameAs: (other) =>
      areEquivalentASTs(unwrapped, unwrapParentheses(other), options),
  };
}

/**
 * Collects the name of every property that an expression
 * reads: `a`, `b` and `c` in `a.b?.c`.
 */
class PropertyNameCollector extends RecursiveAstVisitor {
  readonly names = new Set<string>();

  override visitPropertyRead(ast: PropertyRead, context: unknown): void {
    this.names.add(ast.name);
    super.visitPropertyRead(ast, context);
  }

  override visitSafePropertyRead(
    ast: SafePropertyRead,
    context: unknown,
  ): void {
    this.names.add(ast.name);
    super.visitSafePropertyRead(ast, context);
  }
}

/**
 * Checks whether an expression is a value written out. A sign makes the
 * parser wrap the literal in a `Unary` (`-1`), which is still a value.
 */
function isLiteral(ast: AST): boolean {
  const unwrapped = unwrapParentheses(ast);
  return (
    isLiteralPrimitive(unwrapped) ||
    (unwrapped instanceof Unary &&
      isLiteralPrimitive(unwrapParentheses(unwrapped.expr))) ||
    isStringLiteral(unwrapped)
  );
}

function isStringLiteral(ast: AST): boolean {
  return getStringLiteralValue(ast) !== undefined;
}

/**
 * Reads a string that is written out: in quotes, or as a template literal
 * without substitutions (`` `chart` ``). The parser has resolved the escape
 * sequences of both, so the same string has the same value in either form.
 */
function getStringLiteralValue(ast: AST): string | undefined {
  const unwrapped = unwrapParentheses(ast);

  if (isStringLiteralPrimitive(unwrapped)) {
    return unwrapped.value;
  }

  return isTemplateLiteral(unwrapped) && unwrapped.expressions.length === 0
    ? unwrapped.elements.map(({ text }) => text).join('')
    : undefined;
}

/**
 * Removes all the parentheses around an expression (`((a))`), where
 * `unwrapParenthesizedExpression` removes one pair.
 */
function unwrapParentheses(ast: AST): AST {
  const unwrapped = unwrapParenthesizedExpression(ast);
  return unwrapped === ast ? ast : unwrapParentheses(unwrapped);
}

/**
 * Checks whether the parameters of a branch hold more than its condition.
 * Angular allows a `//` comment at the end of an expression, and the
 * `@case` written from the condition would not carry it over.
 */
function hasCommentInCondition(
  { expression }: TmplAstIfBlockBranch,
  text: string,
): boolean {
  return (
    expression instanceof ASTWithSource &&
    text
      .slice(expression.ast.sourceSpan.end, expression.sourceSpan.end)
      .trim() !== ''
  );
}

function getIndentation(text: string, offset: number): string {
  const lineStart = text.lastIndexOf('\n', offset - 1) + 1;
  return /^[ \t]*/.exec(text.slice(lineStart, offset))?.[0] ?? '';
}

/**
 * The characters that Angular takes for whitespace when it removes
 * whitespace (`WS_CHARS` of the compiler). A no-break space is not one.
 */
const WS_CHARS = String.raw` \f\n\r\t\v\u1680\u180e\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff`;
const NOT_WHITESPACE = new RegExp(`[^${WS_CHARS}]`);
const WHITESPACE_RUN = new RegExp(`[${WS_CHARS}]{2,}`, 'g');

/**
 * The character that the parser reads `&ngsp;` as (`NGSP_UNICODE` of the
 * compiler). It is not whitespace either, and Angular makes a space of it.
 */
const NGSP = String.fromCharCode(0xe500);

/**
 * An escape sequence of a string. An inline template that is written as a
 * template literal is linted as it is written, and the compiler reads its
 * escape sequences: `\u00a0` is a no-break space to it, and `\n` a line break.
 */
const ESCAPE_SEQUENCE =
  /\\(?:u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|[0-7]{1,3}|[\s\S])/g;
const NO_BREAK_SPACE = String.fromCharCode(0xa0);

/**
 * Reads every escape sequence in a text as a no-break space, which Angular
 * keeps and `findConnectedBlocks` takes for blank. A text that holds nothing
 * else but whitespace then counts as whitespace that Angular keeps, whatever
 * its escape sequences stand for and whether or not the template is a
 * template literal, which the rule cannot tell.
 */
function readEscapeSequencesAsNoBreakSpaces(value: string): string {
  return value.replace(ESCAPE_SEQUENCE, NO_BREAK_SPACE);
}

/**
 * The elements whose whitespace Angular never removes (`SKIP_WS_TRIM_TAGS`
 * of the compiler). A block can only be in the first two: the parser reads
 * the content of the others as text.
 */
const WHITESPACE_KEEPING_ELEMENTS = new Set([
  'pre',
  'template',
  'textarea',
  'script',
  'style',
]);

function keepsWhitespace({ name, attrs }: HtmlElement): boolean {
  return (
    WHITESPACE_KEEPING_ELEMENTS.has(name) ||
    attrs.some((attribute) => attribute.name === 'ngPreserveWhitespaces')
  );
}

type HtmlNode = ParseTreeResult['rootNodes'][number];

/**
 * Finds the blocks that are followed by whitespace which Angular keeps, and
 * returns the offsets at which they end. An `@if` hides such whitespace and
 * a `@switch` shows it, which is down to two steps of the compiler.
 *
 * Its `WhitespaceVisitor` removes a text that holds nothing but whitespace,
 * unless the text is inside an element that keeps its whitespace, or next to
 * a plural or select expression inside an element or a block. In a text
 * that it leaves, it makes a space of two or more characters of whitespace.
 * A no-break space is not whitespace to it, so a text with one stays.
 *
 * Its `findConnectedBlocks` then looks for the blocks that belong to a block,
 * such as the `@else` of an `@if`, among the nodes after it: it skips the
 * comments and drops every text that is empty once trimmed, which a text
 * with a no-break space is as well, until another node comes. A `@switch`
 * has no such blocks, so a text stays after it.
 */
function findBlocksBeforeKeptWhitespace(text: string): Set<number> {
  const blockEnds = new Set<number>();

  // The package exports the class of a comment as a type only.
  const isComment = ({ sourceSpan }: HtmlNode): boolean =>
    text.startsWith('<!--', sourceSpan.start.offset);

  function visit(
    nodes: readonly HtmlNode[],
    isRoot: boolean,
    isWhitespaceKept: boolean,
  ): void {
    // Reads a text as `WhitespaceVisitor` leaves it, which is `undefined`
    // for a text that it removes. It visits the root nodes without their
    // siblings, so it sees no plural or select expression next to them.
    const getKeptValue = (
      text: HtmlText,
      index: number,
    ): string | undefined => {
      const value = readEscapeSequencesAsNoBreakSpaces(text.value);
      if (isWhitespaceKept) {
        return value;
      }
      const isNextToExpansion =
        !isRoot &&
        (nodes[index - 1] instanceof HtmlExpansion ||
          nodes[index + 1] instanceof HtmlExpansion);
      return NOT_WHITESPACE.test(value) || isNextToExpansion
        ? value.replaceAll(NGSP, ' ').replace(WHITESPACE_RUN, ' ')
        : undefined;
    };

    // Goes on from a block as `findConnectedBlocks` does, to the first node
    // that is neither a comment nor a text that was removed before.
    const hasKeptWhitespaceAfter = (blockIndex: number): boolean => {
      for (let index = blockIndex + 1; index < nodes.length; index++) {
        const node = nodes[index];
        if (isComment(node)) {
          continue;
        }
        if (!(node instanceof HtmlText)) {
          return false;
        }
        const value = getKeptValue(node, index);
        if (value !== undefined) {
          return value.trim() === '';
        }
      }
      return false;
    };

    nodes.forEach((node, index) => {
      if (node instanceof HtmlBlock) {
        if (hasKeptWhitespaceAfter(index)) {
          blockEnds.add(node.sourceSpan.end.offset);
        }
        visit(node.children, false, isWhitespaceKept);
      } else if (node instanceof HtmlElement) {
        visit(node.children, false, isWhitespaceKept || keepsWhitespace(node));
      }
    });
  }

  // The options with which the compiler parses a template.
  const { rootNodes } = new HtmlParser().parse(text, '', {
    tokenizeExpansionForms: true,
    tokenizeBlocks: true,
    tokenizeLet: true,
  });
  visit(rootNodes, true, false);

  return blockEnds;
}

export const RULE_DOCS_EXTENSION = {
  rationale:
    'An `@if` whose branches all compare the same expression to different values is a `@switch` written out by hand: the reader has to check that every condition tests the same expression and work out which values are left for the `@else`. A `@switch` names the expression once and lists what is shown for each value. With a `@case` for every member of a union type, it can end with `@default never;`, and the template type-checker then reports a member that has no `@case`.\n\nFor `@default never;`, assign the expression to a `@let` first (`@let currentView = view(); @switch (currentView) { ... }`) if it is a call, such as a signal read, or a property of an object whose type is a union (`item.kind`). The type-check block evaluates the expression again in the `@default`, where TypeScript does not narrow the result of a call, and has narrowed such an object to `never`, so that reading its property fails. A field of the component, a template variable and a property of an object whose type is not a union (`row.status`) need no `@let`.\n\nThe fix makes the template evaluate the expression once instead of once for every condition, which is the same for an expression without side effects, as a template expression is expected to be. An expression that uses a pipe is reported without a fix.\n\nAngular drops the whitespace that follows an `@if` while it looks for an `@else`, and shows the whitespace that follows a `@switch` wherever it keeps whitespace. An `@if` that is followed by such whitespace is therefore reported without a fix: by any whitespace inside a `<pre>`, a `<template>` or an element with `ngPreserveWhitespaces`, by a no-break space (`&nbsp;`) or an `&ngsp;` with no text next to it, or by whitespace right before a plural or select expression inside an element or a block. The rule cannot see `preserveWhitespaces: true`, which a component or the compiler options can set: there, the fix shows the whitespace that follows the `@switch`.',
};
