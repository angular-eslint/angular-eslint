export const COMPONENT_OR_DIRECTIVE_CLASS_DECORATOR =
  'ClassDeclaration > Decorator[expression.callee.name=/^(Component|Directive)$/]';

export const COMPONENT_CLASS_DECORATOR =
  'ClassDeclaration > Decorator[expression.callee.name="Component"]';

export const DIRECTIVE_CLASS_DECORATOR =
  'ClassDeclaration > Decorator[expression.callee.name="Directive"]';

export const PIPE_CLASS_DECORATOR =
  'ClassDeclaration > Decorator[expression.callee.name="Pipe"]';

export const INJECTABLE_CLASS_DECORATOR =
  'ClassDeclaration > Decorator[expression.callee.name="Injectable"]';

export const SERVICE_CLASS_DECORATOR =
  'ClassDeclaration > Decorator[expression.callee.name="Service"]';

export const MODULE_CLASS_DECORATOR =
  'ClassDeclaration > Decorator[expression.callee.name="NgModule"]';

export const INPUT_DECORATOR = 'Decorator[expression.callee.name="Input"]';

export const OUTPUT_DECORATOR = 'Decorator[expression.callee.name="Output"]';

export const HOST_BINDING_DECORATOR =
  'Decorator[expression.callee.name="HostBinding"]';
export const HOST_LISTENER_DECORATOR =
  'Decorator[expression.callee.name="HostListener"]';

export const LITERAL_OR_TEMPLATE_ELEMENT = ':matches(Literal, TemplateElement)';

export const ALIAS_PROPERTY_VALUE = `ObjectExpression > Property[key.name='alias'] ${LITERAL_OR_TEMPLATE_ELEMENT}`;

export function decoratorDefinition(decoratorName: RegExp): string;
export function decoratorDefinition<TDecoratorName extends string>(
  decoratorName: TDecoratorName,
): `ClassDeclaration:has(Decorator[expression.callee.name=${TDecoratorName}])`;
export function decoratorDefinition(decoratorName: RegExp | string): string {
  return `ClassDeclaration:has(Decorator[expression.callee.name=${decoratorName}])`;
}

export function metadataProperty(key: RegExp): string;
export function metadataProperty<TKey extends string>(
  key: TKey,
): `Property:matches([key.name=${TKey}][computed=false], [key.value=${TKey}], [key.quasis.0.value.raw=${TKey}])`;
export function metadataProperty(key: RegExp | string): string {
  return `Property:matches([key.name=${key}][computed=false], [key.value=${key}], [key.quasis.0.value.raw=${key}])`;
}

export function methodDefinition(key: RegExp): string;
export function methodDefinition<TKey extends string>(
  key: TKey,
): `MethodDefinition:matches([key.name=${TKey}][computed=false], [key.value=${TKey}], [key.quasis.0.value.raw=${TKey}])`;
export function methodDefinition(key: RegExp | string): string {
  return `MethodDefinition:matches([key.name=${key}][computed=false], [key.value=${key}], [key.quasis.0.value.raw=${key}])`;
}

export const COMPONENT_SELECTOR_LITERAL = `${COMPONENT_CLASS_DECORATOR} ${metadataProperty(
  'selector',
)} ${LITERAL_OR_TEMPLATE_ELEMENT}`;

export const DIRECTIVE_SELECTOR_LITERAL = `${DIRECTIVE_CLASS_DECORATOR} ${metadataProperty(
  'selector',
)} ${LITERAL_OR_TEMPLATE_ELEMENT}`;

export const COMPONENT_OR_DIRECTIVE_SELECTOR_LITERAL = `:matches(${COMPONENT_SELECTOR_LITERAL}, ${DIRECTIVE_SELECTOR_LITERAL})`;

export const INPUTS_METADATA_PROPERTY_LITERAL = `${COMPONENT_OR_DIRECTIVE_CLASS_DECORATOR} ${metadataProperty(
  'inputs',
)} > ArrayExpression ${LITERAL_OR_TEMPLATE_ELEMENT}`;

export const INPUT_ALIAS = [
  `:matches(PropertyDefinition, MethodDefinition[kind='set']) ${INPUT_DECORATOR} > CallExpression > Literal`,
  `:matches(PropertyDefinition, MethodDefinition[kind='set']) ${INPUT_DECORATOR} > CallExpression > TemplateLiteral > TemplateElement`,
  `:matches(PropertyDefinition, MethodDefinition[kind='set']) ${INPUT_DECORATOR} > CallExpression > ${ALIAS_PROPERTY_VALUE}`,
  `PropertyDefinition > CallExpression[callee.name='input'] > ${ALIAS_PROPERTY_VALUE}`,
  `PropertyDefinition > CallExpression:has(MemberExpression[object.name='input'][property.name='required']) > ${ALIAS_PROPERTY_VALUE}`,
].join(',');

const signalInputOrModelCallee = (callee: string): string =>
  `:matches([${callee}.name=/^(input|model)$/], [${callee}.object.name=/^(input|model)$/][${callee}.property.name='required'])`;

export const INPUT_PROPERTY_OR_SETTER = [
  `:matches(PropertyDefinition, MethodDefinition[kind='set'])[computed=false]:has(${INPUT_DECORATOR}) > :matches(Identifier, Literal)`,
  `PropertyDefinition[computed=false][value.type='CallExpression']${signalInputOrModelCallee('value.callee')} > :matches(Identifier, Literal)`,
].join(',');

// input(initialValue, options) and model(initialValue, options) take their
// options as the second argument, while input.required(options) and
// model.required(options) take them as the first. Only the options argument
// is inspected, so an object passed as the initial value is not mistaken for
// options. The alias key may be an identifier or a string literal.
const SIGNAL_INPUT_OR_MODEL_OPTIONS = [
  `PropertyDefinition > CallExpression[callee.type='Identifier'][callee.name=/^(input|model)$/] > ObjectExpression:nth-child(2)`,
  `PropertyDefinition > CallExpression[callee.type='MemberExpression'][callee.object.name=/^(input|model)$/][callee.property.name='required'] > ObjectExpression:first-child`,
];

const SIGNAL_ALIAS_PROPERTY = `Property:matches([key.name='alias'][computed=false], [key.value='alias'])`;

export const SIGNAL_INPUT_OR_MODEL_ALIAS =
  SIGNAL_INPUT_OR_MODEL_OPTIONS.flatMap((options) => [
    `${options} > ${SIGNAL_ALIAS_PROPERTY} > Literal.value`,
    `${options} > ${SIGNAL_ALIAS_PROPERTY} > TemplateLiteral.value > TemplateElement`,
  ]).join(',');

export const OUTPUTS_METADATA_PROPERTY_LITERAL = `${COMPONENT_OR_DIRECTIVE_CLASS_DECORATOR} ${metadataProperty(
  'outputs',
)} > ArrayExpression ${LITERAL_OR_TEMPLATE_ELEMENT}`;

export const OUTPUT_ALIAS = [
  `:matches(PropertyDefinition, MethodDefinition[kind='get']) ${OUTPUT_DECORATOR} ${LITERAL_OR_TEMPLATE_ELEMENT}`,
  `PropertyDefinition > CallExpression[callee.name='output'] > ${ALIAS_PROPERTY_VALUE}`,
].join(',');

// `:has()` traverses the whole subtree of the class member, so it is only
// evaluated for members that have decorators, and `output()` initializers are
// matched directly, optionally wrapped in a TypeScript assertion (or in a
// double `as` assertion).
export const OUTPUT_PROPERTY_OR_GETTER = [
  `:matches(PropertyDefinition, MethodDefinition[kind='get'])[computed=false][decorators.length>0]:has(${OUTPUT_DECORATOR}) > :matches(Identifier, Literal)`,
  `PropertyDefinition[computed=false][value.type='CallExpression'][value.callee.name='output'] > :matches(Identifier, Literal)`,
  `PropertyDefinition[computed=false][value.type=/^TS(As|NonNull|Satisfies)Expression$/][value.expression.type='CallExpression'][value.expression.callee.name='output'] > :matches(Identifier, Literal)`,
  `PropertyDefinition[computed=false][value.type='TSAsExpression'][value.expression.type='TSAsExpression'][value.expression.expression.type='CallExpression'][value.expression.expression.callee.name='output'] > :matches(Identifier, Literal)`,
].join(',');
