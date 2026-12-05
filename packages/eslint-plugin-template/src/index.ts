import processors, { createProcessor } from './processors';
import altText, { RULE_NAME as altTextRuleName } from './rules/alt-text';
import attributesOrder, {
  RULE_NAME as attributesOrderRuleName,
} from './rules/attributes-order';
import bananaInBox, {
  RULE_NAME as bananaInBoxRuleName,
} from './rules/banana-in-box';
import buttonHasType, {
  RULE_NAME as buttonHasTypeRuleName,
} from './rules/button-has-type';
import clickEventsHaveKeyEvents, {
  RULE_NAME as clickEventsHaveKeyEventsRuleName,
} from './rules/click-events-have-key-events';
import conditionalComplexity, {
  RULE_NAME as conditionalComplexityRuleName,
} from './rules/conditional-complexity';
import cyclomaticComplexity, {
  RULE_NAME as cyclomaticComplexityRuleName,
} from './rules/cyclomatic-complexity';
import elementsContent, {
  RULE_NAME as elementsContentRuleName,
} from './rules/elements-content';
import eqeqeq, { RULE_NAME as eqeqeqRuleName } from './rules/eqeqeq';
import i18n, { RULE_NAME as i18nRuleName } from './rules/i18n';
import interactiveSupportsFocus, {
  RULE_NAME as interactiveSupportsFocusRuleName,
} from './rules/interactive-supports-focus';
import labelHasAssociatedControl, {
  RULE_NAME as labelHasAssociatedControlRuleName,
} from './rules/label-has-associated-control';
import mouseEventsHaveKeyEvents, {
  RULE_NAME as mouseEventsHaveKeyEventsRuleName,
} from './rules/mouse-events-have-key-events';
import noAny, { RULE_NAME as noAnyRuleName } from './rules/no-any';
import noAutofocus, {
  RULE_NAME as noAutofocusRuleName,
} from './rules/no-autofocus';
import noCallExpression, {
  RULE_NAME as noCallExpressionRuleName,
} from './rules/no-call-expression';
import preferBuiltInPipes, {
  RULE_NAME as preferBuiltInPipesRuleName,
} from './rules/prefer-built-in-pipes';
import noDistractingElements, {
  RULE_NAME as noDistractingElementsRuleName,
} from './rules/no-distracting-elements';
import noDuplicateAttributes, {
  RULE_NAME as noDuplicateAttributesRuleName,
} from './rules/no-duplicate-attributes';
import noEmptyControlFlow, {
  RULE_NAME as noEmptyControlFlowRuleName,
} from './rules/no-empty-control-flow';
import noInlineStyles, {
  RULE_NAME as noInlineStylesRuleName,
} from './rules/no-inline-styles';
import noInterpolationInAttributes, {
  RULE_NAME as noInterpolationInAttributesRuleName,
} from './rules/no-interpolation-in-attributes';
import noMultiTokenClassKey, {
  RULE_NAME as noMultiTokenClassKeyRuleName,
} from './rules/no-multi-token-class-key';
import noNegatedAsync, {
  RULE_NAME as noNegatedAsyncRuleName,
} from './rules/no-negated-async';
import noNestedTags, {
  RULE_NAME as noNestedTagsRuleName,
} from './rules/no-nested-tags';
import noNonNullAssertion, {
  RULE_NAME as noNonNullAssertionRuleName,
} from './rules/no-non-null-assertion';
import noOuterHtml, {
  RULE_NAME as noOuterHtmlRuleName,
} from './rules/no-outerhtml';
import noPositiveTabindex, {
  RULE_NAME as noPositiveTabindexRuleName,
} from './rules/no-positive-tabindex';
import preferNgsrc, {
  RULE_NAME as preferNgsrcRuleName,
} from './rules/prefer-ngsrc';
import preferAtElse, {
  RULE_NAME as preferAtElseRuleName,
} from './rules/prefer-at-else';
import preferAtEmpty, {
  RULE_NAME as preferAtEmptyRuleName,
} from './rules/prefer-at-empty';
import preferAtSwitch, {
  RULE_NAME as preferAtSwitchRuleName,
} from './rules/prefer-at-switch';
import preferClassBinding, {
  RULE_NAME as preferClassBindingRuleName,
} from './rules/prefer-class-binding';
import preferContextualForVariables, {
  RULE_NAME as preferContextualForVariablesRuleName,
} from './rules/prefer-contextual-for-variables';
import preferControlFlow, {
  RULE_NAME as preferControlFlowRuleName,
} from './rules/prefer-control-flow';
import preferLetForAsyncPipe, {
  RULE_NAME as preferLetForAsyncPipeRuleName,
} from './rules/prefer-let-for-async-pipe';
import preferSelfClosingTags, {
  RULE_NAME as preferSelfClosingTagsRuleName,
} from './rules/prefer-self-closing-tags';
import preferStaticStringProperties, {
  RULE_NAME as preferStaticStringPropertiesRuleName,
} from './rules/prefer-static-string-properties';
import preferStyleBinding, {
  RULE_NAME as preferStyleBindingRuleName,
} from './rules/prefer-style-binding';
import preferTemplateLiteral, {
  RULE_NAME as preferTemplateLiteralRuleName,
} from './rules/prefer-template-literal';
import requireSwitchDefault, {
  RULE_NAME as requireSwitchDefaultRuleName,
} from './rules/require-switch-default';
import roleHasRequiredAria, {
  RULE_NAME as roleHasRequiredAriaRuleName,
} from './rules/role-has-required-aria';
import tableScope, {
  RULE_NAME as tableScopeRuleName,
} from './rules/table-scope';
import useTrackByFunction, {
  RULE_NAME as useTrackByFunctionRuleName,
} from './rules/use-track-by-function';
import validAria, { RULE_NAME as validAriaRuleName } from './rules/valid-aria';

export = {
  createProcessor,
  processors,
  rules: {
    [altTextRuleName]: altText,
    [attributesOrderRuleName]: attributesOrder,
    [bananaInBoxRuleName]: bananaInBox,
    [buttonHasTypeRuleName]: buttonHasType,
    [clickEventsHaveKeyEventsRuleName]: clickEventsHaveKeyEvents,
    [conditionalComplexityRuleName]: conditionalComplexity,
    [cyclomaticComplexityRuleName]: cyclomaticComplexity,
    [elementsContentRuleName]: elementsContent,
    [eqeqeqRuleName]: eqeqeq,
    [i18nRuleName]: i18n,
    [interactiveSupportsFocusRuleName]: interactiveSupportsFocus,
    [labelHasAssociatedControlRuleName]: labelHasAssociatedControl,
    [mouseEventsHaveKeyEventsRuleName]: mouseEventsHaveKeyEvents,
    [noAnyRuleName]: noAny,
    [noAutofocusRuleName]: noAutofocus,
    [noCallExpressionRuleName]: noCallExpression,
    [preferBuiltInPipesRuleName]: preferBuiltInPipes,
    [noDistractingElementsRuleName]: noDistractingElements,
    [noDuplicateAttributesRuleName]: noDuplicateAttributes,
    [noEmptyControlFlowRuleName]: noEmptyControlFlow,
    [noInlineStylesRuleName]: noInlineStyles,
    [noInterpolationInAttributesRuleName]: noInterpolationInAttributes,
    [noMultiTokenClassKeyRuleName]: noMultiTokenClassKey,
    [noNegatedAsyncRuleName]: noNegatedAsync,
    [noNestedTagsRuleName]: noNestedTags,
    [noNonNullAssertionRuleName]: noNonNullAssertion,
    [noOuterHtmlRuleName]: noOuterHtml,
    [noPositiveTabindexRuleName]: noPositiveTabindex,
    [preferAtElseRuleName]: preferAtElse,
    [preferAtEmptyRuleName]: preferAtEmpty,
    [preferAtSwitchRuleName]: preferAtSwitch,
    [preferClassBindingRuleName]: preferClassBinding,
    [preferContextualForVariablesRuleName]: preferContextualForVariables,
    [preferControlFlowRuleName]: preferControlFlow,
    [preferLetForAsyncPipeRuleName]: preferLetForAsyncPipe,
    [preferNgsrcRuleName]: preferNgsrc,
    [preferSelfClosingTagsRuleName]: preferSelfClosingTags,
    [preferStaticStringPropertiesRuleName]: preferStaticStringProperties,
    [preferStyleBindingRuleName]: preferStyleBinding,
    [preferTemplateLiteralRuleName]: preferTemplateLiteral,
    [requireSwitchDefaultRuleName]: requireSwitchDefault,
    [roleHasRequiredAriaRuleName]: roleHasRequiredAria,
    [tableScopeRuleName]: tableScope,
    [useTrackByFunctionRuleName]: useTrackByFunction,
    [validAriaRuleName]: validAria,
  },
};
