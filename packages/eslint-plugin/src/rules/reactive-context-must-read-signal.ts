import {
  AST_NODE_TYPES,
  ESLintUtils,
  ParserServicesWithTypeInformation,
  TSESTree,
} from '@typescript-eslint/utils';
import * as tsutils from 'ts-api-utils';
import ts from 'typescript';
import { createESLintRule } from '../utils/create-eslint-rule';
import { KNOWN_SIGNAL_TYPES } from '../utils/signals';

export type Options = [
  {
    readonly checkResources?: boolean;
    readonly followLocalCalls?: boolean;
  },
];
export type MessageIds = 'mustReadSignal';
export const RULE_NAME = 'reactive-context-must-read-signal';

type ReactiveFunction =
  TSESTree.FunctionExpression | TSESTree.ArrowFunctionExpression;

/**
 * A function declared in the linted file that `followLocalCalls` can look inside.
 */
type LocalFunction = TSESTree.FunctionDeclaration | ReactiveFunction;

/** The TypeScript nodes that `tsNodeToESTreeNodeMap` maps to ESTree nodes. */
type TSNode = Parameters<
  ParserServicesWithTypeInformation['tsNodeToESTreeNodeMap']['get']
>[0];

interface PrimitiveConfig {
  /** Positional argument indices that hold a tracked reactive function. */
  readonly args: readonly number[];
  /** Option-object keys whose function value is a tracked reactive function. */
  readonly optionKeys: readonly string[];
}

/**
 * Reactive contexts that should depend on at least one signal. The tracked
 * function is the one whose signal reads define the context's dependencies:
 * - `computed`/`effect`: the first argument.
 * - `linkedSignal`: the first argument (shorthand) or the `source`/`computation`
 *   functions of the options object.
 * - `afterRenderEffect`: the first argument (shorthand) or the phase functions
 *   of the options object.
 */
const DEFAULT_PRIMITIVES: Readonly<Record<string, PrimitiveConfig>> = {
  afterRenderEffect: {
    args: [0],
    optionKeys: ['earlyRead', 'write', 'mixedReadWrite', 'read'],
  },
  computed: { args: [0], optionKeys: [] },
  effect: { args: [0], optionKeys: [] },
  linkedSignal: { args: [0], optionKeys: ['source', 'computation'] },
};

/**
 * For resources, only the `params` (formerly `request`) function defines the
 * reactive dependencies; reading a signal in the `loader`/`stream` does not make
 * the resource reload. These are opt-in via the `checkResources` option.
 */
const RESOURCE_PRIMITIVES: Readonly<Record<string, PrimitiveConfig>> = {
  resource: { args: [0], optionKeys: ['params', 'request'] },
  rxResource: { args: [0], optionKeys: ['params', 'request'] },
};

/**
 * The property decorators of Angular only record metadata, so a field that
 * has one stays a field.
 */
const ANGULAR_PROPERTY_DECORATORS: ReadonlySet<string> = new Set([
  'ContentChild',
  'ContentChildren',
  'HostBinding',
  'Input',
  'Output',
  'ViewChild',
  'ViewChildren',
]);

/** Guards against a stack overflow on a very deep chain of local calls. */
const MAX_FOLLOW_DEPTH = 50;

/** Guards against a type that is nested without end, like a recursive one. */
const MAX_TYPE_DEPTH = 5;

const PRIMITIVE_TYPE_FLAGS =
  ts.TypeFlags.StringLike |
  ts.TypeFlags.NumberLike |
  ts.TypeFlags.BigIntLike |
  ts.TypeFlags.BooleanLike |
  ts.TypeFlags.ESSymbolLike |
  ts.TypeFlags.VoidLike |
  ts.TypeFlags.Null;

interface CallAnalysis {
  readonly call: TSESTree.CallExpression;
  readonly primitiveName: string;
  /** What the tracked slots of the call hold, for `followLocalCalls`. */
  readonly tracked: TSESTree.Node[];
  /** Whether the call has at least one tracked function to analyse. */
  hasTrackedFn: boolean;
  /** Whether a reactive (signal) read was seen in any tracked function. */
  hasReactiveRead: boolean;
  /**
   * Whether something we cannot analyse was seen in any tracked function. It
   * could read a signal on our behalf, so we must not report in that case.
   */
  hasUnknown: boolean;
}

/** The part of the analysis that is also recorded for a followed function. */
type Findings = Pick<CallAnalysis, 'hasReactiveRead' | 'hasUnknown'>;

function isFunction(
  node: TSESTree.Node | null | undefined,
): node is ReactiveFunction {
  return (
    node?.type === AST_NODE_TYPES.FunctionExpression ||
    node?.type === AST_NODE_TYPES.ArrowFunctionExpression
  );
}

function isNode(value: unknown): value is TSESTree.Node {
  return typeof value === 'object' && value !== null && 'type' in value;
}

export default createESLintRule<Options, MessageIds>({
  name: RULE_NAME,
  meta: {
    type: 'problem',
    docs: {
      description:
        'Ensures that reactive contexts such as computed(), linkedSignal() and effect() read at least one reactive value (a signal). A reactive context with no reactive dependencies never re-runs, which is almost always a mistake.',
    },
    schema: [
      {
        type: 'object',
        properties: {
          checkResources: {
            type: 'boolean',
            description:
              'Also check that the `params` function of `resource()` and `rxResource()` reads a signal.',
          },
          followLocalCalls: {
            type: 'boolean',
            description:
              'Look inside functions declared in the same file, and inside `private`/`#private` methods and getters, that a reactive context calls, instead of assuming that they might read a signal.',
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      mustReadSignal:
        '{{primitive}}() must read at least one signal, otherwise it will never re-run when state changes.',
    },
  },
  defaultOptions: [{ checkResources: false, followLocalCalls: false }],
  create(context, [{ checkResources = false, followLocalCalls = false }]) {
    const services: ParserServicesWithTypeInformation =
      ESLintUtils.getParserServices(context);
    const checker = services.program.getTypeChecker();

    const primitives: Readonly<Record<string, PrimitiveConfig>> = checkResources
      ? { ...DEFAULT_PRIMITIVES, ...RESOURCE_PRIMITIVES }
      : DEFAULT_PRIMITIVES;

    const analyses = new Map<TSESTree.CallExpression, CallAnalysis>();
    const trackedFnToCall = new Map<
      ReactiveFunction,
      TSESTree.CallExpression
    >();
    const frameStack: {
      fn: ReactiveFunction;
      call: TSESTree.CallExpression;
    }[] = [];
    /** Results for followed functions, so each is walked only once. */
    const summaries = new WeakMap<LocalFunction, Findings>();
    /** Whether a local function mentions `this`, so each is scanned once. */
    const thisUses = new WeakMap<LocalFunction, boolean>();
    /** The functions that are being followed, to detect recursion. */
    const following = new Set<LocalFunction>();
    /** Whether a type holds an `any`, so each type is searched only once. */
    const anyTypes = new Map<ts.Type, boolean>();
    /** The members that the file assigns to, e.g. `this.label = ...`. */
    let assignedMembers: Set<ts.Declaration> | undefined;

    /**
     * Returns true if calling `callee` reads a signal, i.e. `callee` has one of
     * the known signal types. This mirrors the detection used by
     * `no-uncalled-signals`.
     */
    function isSignalRead(callee: TSESTree.Node): boolean {
      const type = services.getTypeAtLocation(callee);
      const symbol = type.getSymbol();

      if (symbol && KNOWN_SIGNAL_TYPES.has(symbol.name)) {
        return true;
      }

      // The `Signal` type is a type alias, so it is only reachable via the
      // alias symbol. Other signal types (e.g. `InputSignal`) are interfaces
      // and are found through `getSymbol()` above.
      if (type.aliasSymbol && KNOWN_SIGNAL_TYPES.has(type.aliasSymbol.name)) {
        return true;
      }

      return false;
    }

    /**
     * Returns true if the symbol is only declared in TypeScript's default
     * library files. Those declarations (arrays, strings, `Math`, `JSON`,
     * `Object`, `console`, DOM APIs, ...) cannot read an Angular signal.
     */
    function isDeclaredInDefaultLib(symbol: ts.Symbol): boolean {
      const declarations = symbol.getDeclarations();
      return (
        !!declarations?.length &&
        declarations.every((declaration) =>
          services.program.isSourceFileDefaultLibrary(
            declaration.getSourceFile(),
          ),
        )
      );
    }

    /**
     * Returns true if the node is a function-typed value that we cannot look
     * inside, e.g. `this.transform` in `this.items.map(this.transform)`. The
     * callee could invoke it, and it could read a signal.
     */
    function isOpaqueFunctionValue(node: TSESTree.Node): boolean {
      if (isFunction(node)) {
        // Inline functions are visited by this rule, so any signal they read is
        // attributed to the enclosing reactive context.
        return false;
      }
      if (node.type === AST_NODE_TYPES.SpreadElement) {
        // We cannot tell what a spread expands to, so assume the worst.
        return true;
      }
      const type = services.getTypeAtLocation(node);
      if (
        tsutils.isTypeFlagSet(type, ts.TypeFlags.Any | ts.TypeFlags.Unknown)
      ) {
        // We know nothing about the value, so it could well be a function
        // that reads a signal.
        return true;
      }
      return tsutils
        .unionConstituents(type)
        .some((constituent) => constituent.getCallSignatures().length > 0);
    }

    /**
     * Returns true if the property with the given name may be a getter on any
     * constituent of the type. A getter runs arbitrary code, so it can read a
     * signal even though reading the property does not look like a call.
     */
    function isGetter(type: ts.Type, name: string): boolean {
      return tsutils.unionConstituents(type).some((constituent) => {
        const property = constituent.getProperty(name);
        return property !== undefined && mayBeGetter(property);
      });
    }

    /**
     * Whether the property is a getter, or may be one at runtime: a property
     * of a union has the declarations of every member of the union, and a
     * subclass can implement an abstract property as a getter.
     */
    function mayBeGetter(property: ts.Symbol): boolean {
      return (
        tsutils.isSymbolFlagSet(property, ts.SymbolFlags.GetAccessor) ||
        !!property
          .getDeclarations()
          ?.some(
            (declaration) =>
              ts.isGetAccessorDeclaration(declaration) ||
              tsutils.isModifierFlagSet(declaration, ts.ModifierFlags.Abstract),
          )
      );
    }

    /** Returns the symbol of the node. For an import, that is what it imports. */
    function getSymbol(node: TSESTree.Node): ts.Symbol | undefined {
      const symbol = services.getSymbolAtLocation(node);
      return symbol && tsutils.isSymbolFlagSet(symbol, ts.SymbolFlags.Alias)
        ? checker.getAliasedSymbol(symbol)
        : symbol;
    }

    /**
     * Returns true if the callee resolves to a declaration in a TypeScript
     * default library that does not run a function on its own.
     */
    function isStandardLibraryCall(callee: TSESTree.Node): boolean {
      const symbol = getSymbol(callee);
      return (
        !!symbol &&
        isDeclaredInDefaultLib(symbol) &&
        // `fn.call()` and `fn.apply()` run `fn`, which can read a signal.
        // Any other standard library `call`/`apply`, such as `Reflect.apply()`,
        // also runs a function it is given.
        symbol.name !== 'call' &&
        symbol.name !== 'apply'
      );
    }

    /**
     * Records what a call, `new` expression or tagged template tells us about
     * the reactive context we are currently inside. It is only known not to
     * read a signal when the callee resolves to a declaration in a TypeScript
     * default library and no argument is an opaque function value.
     */
    function analyseCallLike(
      callee: TSESTree.Node,
      args: readonly TSESTree.Node[],
      analysis: CallAnalysis,
    ): void {
      if (!isStandardLibraryCall(callee) || args.some(isOpaqueFunctionValue)) {
        analysis.hasUnknown = true;
      }
    }

    /**
     * With `followLocalCalls`, takes a second look at the tracked functions
     * of a reactive context, this time going inside the local functions that
     * they call. Whatever a report relies on then, the tracked functions
     * included, is held to the stricter rules of `walk`.
     */
    function isStaticWhenFollowed(analysis: CallAnalysis): boolean {
      if (analysis.hasReactiveRead) {
        return false;
      }
      const findings = {
        hasReactiveRead: false,
        hasUnknown: analysis.tracked.length === 0,
      };
      for (const node of analysis.tracked) {
        if (isFunction(node)) {
          addSummary(node, findings);
        } else if (
          // E.g. `computed(compute)` where `compute` is declared in this file.
          !followLocalFunction(node, 'method', findings, true)
        ) {
          findings.hasUnknown = true;
        }
      }
      return !findings.hasReactiveRead && !findings.hasUnknown;
    }

    /**
     * Records what a call, `new` expression or tagged template in a followed
     * function tells us. Unlike `analyseCallLike`, it looks inside a local
     * function that a call (`call`) runs, or that the standard library is
     * handed, and it lets the standard library have plain values only.
     */
    function analyseFollowedCall(
      callee: TSESTree.Node,
      args: readonly TSESTree.Node[],
      findings: Findings,
      call?: TSESTree.CallExpression,
    ): void {
      if (isStandardLibraryCall(callee) && isStandardCallee(callee)) {
        const takesAny = takesAnyResult(callee);
        for (const [index, arg] of args.entries()) {
          const results = getResults(services.getTypeAtLocation(arg));
          if (
            // Where the library expects no function, it does not call what
            // it gets, but converts it.
            (results.length > 0 && !expectsFunction(callee, index)) ||
            // An `any` hides what a function hands to the library. And where
            // the library takes an `any`, that has to be a plain value.
            results.some((type) => holdsAny(type)) ||
            (takesAny && !results.every((type) => isStandard(type, true))) ||
            // An inline function is walked with the rest of the function.
            (!isFunction(arg) &&
              // The standard library cannot read a signal itself, but it can
              // call a function value it is handed, and a method or a getter
              // of an object.
              !(isOpaqueFunctionValue(arg)
                ? followLocalFunction(arg, 'method', findings, true)
                : isPlainValue(arg) || isPlainLiteral(arg)))
          ) {
            findings.hasUnknown = true;
          }
        }
      } else if (
        // A `new` expression and a tagged template only run the standard
        // library or user code that is not followed.
        !call ||
        !followLocalFunction(callee, 'method', findings, false)
      ) {
        findings.hasUnknown = true;
      }
    }

    /**
     * The types of what the function returns. A union stands for an optional
     * function.
     */
    function getResults(type: ts.Type): ts.Type[] {
      return tsutils
        .unionConstituents(type)
        .flatMap((part) => part.getCallSignatures())
        .map((signature) => checker.getReturnTypeOfSignature(signature));
    }

    /** Whether the library expects a function as this argument. */
    function expectsFunction(callee: TSESTree.Node, index: number): boolean {
      return services
        .getTypeAtLocation(callee)
        .getCallSignatures()
        .flatMap((signature) => signature.parameters.slice(index, index + 1))
        .flatMap((parameter) =>
          tsutils.unionConstituents(checker.getTypeOfSymbol(parameter)),
        )
        .some(
          (part) =>
            part.getCallSignatures().length > 0 ||
            // The type of the handler of `setTimeout()`.
            part.getSymbol()?.name === 'Function',
        );
    }

    /**
     * Whether the library takes whatever a function that it is handed
     * returns, as `JSON.stringify()` does with its replacer.
     */
    function takesAnyResult(callee: TSESTree.Node): boolean {
      return services
        .getTypeAtLocation(callee)
        .getCallSignatures()
        .flatMap((signature) => signature.parameters)
        .flatMap((parameter) => getResults(checker.getTypeOfSymbol(parameter)))
        .some((type) => holdsAny(type));
    }

    /**
     * Whether the callee is a function of the standard library by name, like
     * `String()`, or a member of a standard object. That object has to be
     * plain, because a method like `join()` converts the elements. A callee
     * in another form, like `(items?.map)(fn)`, hides the object.
     */
    function isStandardCallee(callee: TSESTree.Node): boolean {
      return (
        callee.type === AST_NODE_TYPES.Identifier ||
        (callee.type === AST_NODE_TYPES.MemberExpression &&
          isStandardObject(callee.object, true))
      );
    }

    /**
     * Adds what the local function behind `reference` does to `findings`, as
     * if its body were part of the tracked function. Returns false if there
     * is no local function that is safe to look inside.
     */
    function followLocalFunction(
      reference: TSESTree.Node,
      kind: 'method' | 'get',
      findings: Findings,
      isPassedAlong: boolean,
    ): boolean {
      const fn = resolveLocalFunction(reference, kind, isPassedAlong);
      if (fn) {
        addSummary(fn, findings);
      }
      return !!fn;
    }

    function addSummary(fn: LocalFunction, findings: Findings): void {
      const summary = summarize(fn);
      findings.hasReactiveRead ||= summary.hasReactiveRead;
      findings.hasUnknown ||= summary.hasUnknown;
    }

    /**
     * Returns the local function that `reference` calls or reads, or
     * undefined if it is not safe to look inside.
     */
    function resolveLocalFunction(
      reference: TSESTree.Node,
      kind: 'method' | 'get',
      isPassedAlong: boolean,
    ): LocalFunction | undefined {
      const declarations = (
        services.getSymbolAtLocation(reference)?.getDeclarations() ?? []
      ).map((declaration): TSESTree.Node | undefined =>
        // Only nodes of the linted file are in this map.
        services.tsNodeToESTreeNodeMap.get(declaration as TSNode),
      );
      const implementations = declarations.flatMap(
        (node) => toLocalFunction(node, kind) ?? [],
      );
      const [fn] = implementations;
      return implementations.length === 1 &&
        // The setter of a getter is the only other declaration there may
        // be: an overload signature can promise what the implementation
        // does not keep.
        declarations.every(
          (node) => !!toLocalFunction(node, kind) || isSetter(node),
        ) &&
        // A decorator on the setter counts as well.
        declarations.every(hasNoDecorator) &&
        // A function that is only passed along does not get the `this` that
        // it is written for.
        !(isPassedAlong && usesThis(fn)) &&
        // A type predicate and a result of `never` make TypeScript narrow a
        // type, and nothing checks that they are true.
        !services
          .getTypeAtLocation(reference)
          .getCallSignatures()
          .some(
            (signature) =>
              !!checker.getTypePredicateOfSignature(signature) ||
              tsutils.isTypeFlagSet(
                checker.getReturnTypeOfSignature(signature),
                ts.TypeFlags.Never,
              ),
          )
        ? fn
        : undefined;
    }

    function isSetter(node: TSESTree.Node | undefined): boolean {
      return (
        node?.type === AST_NODE_TYPES.MethodDefinition && node.kind === 'set'
      );
    }

    /**
     * The function that a declaration implements, if it is safe to follow:
     * nothing can replace it, and a subclass cannot override it.
     */
    function toLocalFunction(
      node: TSESTree.Node | undefined,
      kind: 'method' | 'get',
    ): LocalFunction | undefined {
      switch (node?.type) {
        case AST_NODE_TYPES.FunctionDeclaration:
          return isModuleFunction(node) ? node : undefined;
        case AST_NODE_TYPES.VariableDeclarator:
          // A type annotation can promise what the function does not keep.
          return node.parent.kind === 'const' &&
            !node.id.typeAnnotation &&
            isFunction(node.init)
            ? node.init
            : undefined;
        case AST_NODE_TYPES.MethodDefinition:
          return node.kind === kind &&
            node.value.type === AST_NODE_TYPES.FunctionExpression &&
            // A `private` method is an ordinary property and can be assigned
            // to. A `#private` method and a getter cannot.
            (node.key.type === AST_NODE_TYPES.PrivateIdentifier ||
              (node.accessibility === 'private' &&
                // A base class can be another class than its type says, with
                // a member of the same name.
                !node.parent.parent.superClass &&
                (kind === 'get' || !isAssigned(node))))
            ? node.value
            : undefined;
        default:
          return undefined;
      }
    }

    /**
     * Whether the function is declared at the top level of a module. Only
     * there its name always stands for it. Other code can assign to a
     * function that a namespace exports (`Helpers.read = ...`) and to a
     * global one (`globalThis.read = ...`). And for a function inside
     * another function, TypeScript and the runtime do not agree on what its
     * name stands for in a default parameter value.
     */
    function isModuleFunction(node: TSESTree.FunctionDeclaration): boolean {
      const scope =
        node.parent.type === AST_NODE_TYPES.ExportNamedDeclaration
          ? node.parent.parent
          : node.parent;
      return (
        scope.type === AST_NODE_TYPES.Program &&
        ts.isExternalModule(services.esTreeNodeToTSNodeMap.get(scope))
      );
    }

    function usesThis(fn: LocalFunction): boolean {
      let uses = thisUses.get(fn);
      if (uses === undefined) {
        uses = mentionsThis(services.esTreeNodeToTSNodeMap.get(fn));
        thisUses.set(fn, uses);
      }
      return uses;
    }

    // `super` counts as well.
    function mentionsThis(node: ts.Node): boolean {
      return (
        node.kind === ts.SyntaxKind.ThisKeyword ||
        node.kind === ts.SyntaxKind.SuperKeyword ||
        !!ts.forEachChild(node, mentionsThis)
      );
    }

    /** A decorator can replace a method. */
    function hasNoDecorator(node: TSESTree.Node | undefined): boolean {
      return (
        node?.type !== AST_NODE_TYPES.MethodDefinition ||
        node.decorators.length === 0
      );
    }

    function isPrimitive(type: ts.Type): boolean {
      return tsutils
        .unionConstituents(type)
        .every((part) => tsutils.isTypeFlagSet(part, PRIMITIVE_TYPE_FLAGS));
    }

    /**
     * A primitive, an array or a tuple: a value whose members are those of
     * the standard library. Any other type, a standard one like `Error` or
     * `Object` included, also fits an object of user code that has its
     * shape. With `deep`, the elements must be primitive, so that it carries
     * no other object. Not nested further, so that a recursive type
     * terminates.
     */
    function isStandard(type: ts.Type, deep: boolean): boolean {
      return tsutils
        .unionConstituents(type)
        .every(
          (part) =>
            isPrimitive(part) ||
            ((checker.isArrayType(part) || checker.isTupleType(part)) &&
              !(
                deep &&
                tsutils.isTypeReference(part) &&
                !checker.getTypeArguments(part).every(isPrimitive)
              )),
        );
    }

    /** A primitive, or a standard object of primitives. */
    function isPlainValue(node: TSESTree.Node): boolean {
      return isStandard(services.getTypeAtLocation(node), true);
    }

    /**
     * An object literal of plain values, like the options of
     * `toLocaleString()`: it has nothing that the library could run.
     */
    function isPlainLiteral(node: TSESTree.Node): boolean {
      return (
        node.type === AST_NODE_TYPES.ObjectExpression &&
        node.properties.every(
          (property) =>
            property.type === AST_NODE_TYPES.Property &&
            property.kind === 'init' &&
            !property.computed &&
            isPlainValue(property.value),
        )
      );
    }

    /**
     * Whether the object is one of the standard library: a primitive, an
     * array, a tuple, or a global like `Math` and `console`.
     */
    function isStandardObject(node: TSESTree.Node, deep = false): boolean {
      const symbol =
        node.type === AST_NODE_TYPES.Identifier ? getSymbol(node) : undefined;
      return (
        isStandard(services.getTypeAtLocation(node), deep) ||
        (!!symbol && isDeclaredInDefaultLib(symbol))
      );
    }

    /**
     * Whether the file assigns to the method, as in `this.label = ...`. A
     * key that is not a single string literal can name any member.
     */
    function isAssigned(method: TSESTree.MethodDefinition): boolean {
      if (!assignedMembers) {
        const declarations = new Set<ts.Declaration>();
        const collect = (node: ts.Node): void => {
          if (
            (ts.isPropertyAccessExpression(node) ||
              ts.isElementAccessExpression(node)) &&
            tsutils.getAccessKind(node) !== tsutils.AccessKind.Read
          ) {
            for (const symbol of getAccessedMembers(node)) {
              symbol
                ?.getDeclarations()
                ?.forEach((declaration) => declarations.add(declaration));
            }
          }
          ts.forEachChild(node, collect);
        };
        collect(services.esTreeNodeToTSNodeMap.get(context.sourceCode.ast));
        assignedMembers = declarations;
      }
      return assignedMembers.has(services.esTreeNodeToTSNodeMap.get(method));
    }

    function getAccessedMembers(
      node: ts.PropertyAccessExpression | ts.ElementAccessExpression,
    ): (ts.Symbol | undefined)[] {
      if (ts.isPropertyAccessExpression(node)) {
        return [checker.getSymbolAtLocation(node.name)];
      }
      const object = checker.getApparentType(
        checker.getTypeAtLocation(node.expression),
      );
      const key = checker.getTypeAtLocation(node.argumentExpression);
      return key.isStringLiteral()
        ? [object.getProperty(key.value)]
        : object.getProperties();
    }

    /**
     * Checks a followed function with `walk`. Recursion and a chain of calls
     * that gets too deep are unknown.
     */
    function summarize(fn: LocalFunction): Findings {
      let findings = summaries.get(fn);
      if (findings) {
        return findings;
      }
      if (following.has(fn) || following.size >= MAX_FOLLOW_DEPTH) {
        // Unknown, so that a function in a cycle is not cached as reading no
        // signal.
        return { hasReactiveRead: false, hasUnknown: true };
      }
      findings = { hasReactiveRead: false, hasUnknown: false };
      following.add(fn);
      walk(fn, findings);
      following.delete(fn);
      // Checked last: the walk usually settles the outcome for less.
      findings.hasUnknown ||= usesOutsideObject(fn);
      summaries.set(fn, findings);
      return findings;
    }

    /**
     * Whether the function uses an object from outside it, other than `this`
     * and its arguments. Nothing checks such a value.
     */
    function usesOutsideObject(fn: LocalFunction): boolean {
      const scope = context.sourceCode.scopeManager?.acquire(fn);
      return (
        !scope ||
        scope.through.some(
          (reference) =>
            reference.isValueReference && isObject(reference.identifier),
        )
      );
    }

    /**
     * Returns false for a primitive and for what is exactly what its
     * declaration says: a global of the standard library, a class, an enum
     * and a local function, which is checked where it is called.
     */
    function isObject(identifier: TSESTree.Node): boolean {
      const type = services.getTypeAtLocation(identifier);
      const symbol = getSymbol(identifier);
      return !(
        isPrimitive(type) ||
        (symbol &&
          (isDeclaredInDefaultLib(symbol) ||
            tsutils.isSymbolFlagSet(
              symbol,
              ts.SymbolFlags.Class | ts.SymbolFlags.Enum,
            ) ||
            symbol
              .getDeclarations()
              ?.some((declaration) =>
                toLocalFunction(
                  services.tsNodeToESTreeNodeMap.get(declaration as TSNode),
                  'method',
                ),
              )))
      );
    }

    /**
     * Inspects the node and everything in it, until the outcome is clear. A
     * list instead of recursion keeps a deep expression from overflowing the
     * stack when it is followed through a chain of calls.
     */
    function walk(root: TSESTree.Node, findings: Findings): void {
      const pending = [root];
      // Either way, the reactive context will not be reported.
      while (!findings.hasReactiveRead && !findings.hasUnknown) {
        const node = pending.pop();
        if (!node) {
          return;
        }
        const keys = context.sourceCode.visitorKeys[node.type] as
          readonly string[] | undefined;
        if (
          // The parser also produces nodes that it has no keys for.
          !keys ||
          runsUnseenCode(node)
        ) {
          findings.hasUnknown = true;
          return;
        }
        inspectFollowed(node, findings);
        // Last in, first out: the children are inspected in order.
        for (const key of [...keys].reverse()) {
          // A key holds a node, a list of nodes, or nothing.
          const value: unknown = (node as unknown as Record<string, unknown>)[
            key
          ];
          const children = Array.isArray(value) ? value : [value];
          for (let index = children.length - 1; index >= 0; index--) {
            if (isNode(children[index])) {
              pending.push(children[index]);
            }
          }
        }
      }
    }

    /**
     * Syntax that keeps a followed function unknown. Whatever looks inside a
     * value runs code of that value, unless the value is plain.
     */
    function runsUnseenCode(node: TSESTree.Node): boolean {
      switch (node.type) {
        // A spread and a loop run the iterator of the value, and an object
        // spread runs the getters of an object.
        case AST_NODE_TYPES.SpreadElement:
          return !isList(services.getTypeAtLocation(node.argument));
        case AST_NODE_TYPES.ForOfStatement:
          return !isList(services.getTypeAtLocation(node.right));
        case AST_NODE_TYPES.ArrayPattern: {
          // Only in a declaration does a pattern have the type of what it
          // takes apart.
          const pattern = services.esTreeNodeToTSNodeMap.get(node);
          return (
            !ts.isArrayBindingPattern(pattern) ||
            !isList(checker.getTypeAtLocation(pattern))
          );
        }
        // A template and an operator convert a value with `toString()` or
        // `valueOf()`.
        case AST_NODE_TYPES.TemplateLiteral:
          return !node.expressions.every(isPlainValue);
        case AST_NODE_TYPES.UnaryExpression:
          return (
            ['+', '-', '~'].includes(node.operator) &&
            !isPlainValue(node.argument)
          );
        case AST_NODE_TYPES.BinaryExpression:
          return !(
            node.operator === '===' ||
            node.operator === '!==' ||
            ((node.operator === '==' || node.operator === '!=') &&
              (isNullish(node.left) || isNullish(node.right))) ||
            (isPlainOperand(node.left) && isPlainOperand(node.right))
          );
        case AST_NODE_TYPES.AssignmentExpression:
          return (
            !['=', '&&=', '||=', '??='].includes(node.operator) &&
            !(isPlainValue(node.left) && isPlainValue(node.right))
          );
        // An async function resolves what it awaits and returns, which reads
        // `then`.
        case AST_NODE_TYPES.FunctionDeclaration:
        case AST_NODE_TYPES.FunctionExpression:
        case AST_NODE_TYPES.ArrowFunctionExpression:
          return node.async;
        // A type assertion gives a value a type that nothing checks, and an
        // `any` takes over the type of whatever it is combined with.
        case AST_NODE_TYPES.TSAsExpression:
        case AST_NODE_TYPES.TSTypeAssertion:
          return (
            !isPlainValue(node.expression) ||
            holdsAny(services.getTypeAtLocation(node))
          );
        case AST_NODE_TYPES.VariableDeclaration:
          // `using` runs the dispose method of the value.
          return node.kind === 'using' || node.kind === 'await using';
        // Destructuring reads properties of an object, and a class runs its
        // decorators, static blocks and initializers.
        case AST_NODE_TYPES.ObjectPattern:
        case AST_NODE_TYPES.ClassDeclaration:
        case AST_NODE_TYPES.ClassExpression:
          return true;
        default:
          return false;
      }
    }

    /**
     * The result of an operator is a primitive. Not asking for its type keeps
     * a long chain like `a + b + c + ...` from taking quadratic time.
     */
    function isPlainOperand(node: TSESTree.Node): boolean {
      return (
        node.type === AST_NODE_TYPES.BinaryExpression || isPlainValue(node)
      );
    }

    /** `null` or `undefined`: a comparison with it converts nothing. */
    function isNullish(node: TSESTree.Node): boolean {
      return tsutils.isTypeFlagSet(
        services.getTypeAtLocation(node),
        ts.TypeFlags.Null | ts.TypeFlags.Undefined,
      );
    }

    /** Records what a node inside a followed function tells us. */
    function inspectFollowed(node: TSESTree.Node, findings: Findings): void {
      switch (node.type) {
        case AST_NODE_TYPES.CallExpression:
          if (isSignalRead(node.callee)) {
            findings.hasReactiveRead = true;
            return;
          }
          analyseFollowedCall(node.callee, node.arguments, findings, node);
          break;
        case AST_NODE_TYPES.NewExpression:
          analyseFollowedCall(node.callee, node.arguments, findings);
          break;
        case AST_NODE_TYPES.TaggedTemplateExpression:
          analyseFollowedCall(node.tag, node.quasi.expressions, findings);
          break;
        case AST_NODE_TYPES.MemberExpression:
          if (!isKnownMember(node, findings)) {
            findings.hasUnknown = true;
          }
          break;
        case AST_NODE_TYPES.Identifier:
          break;
        default:
          return;
      }
      // An `any` can be given any type afterwards, whatever the value is.
      findings.hasUnknown ||= holdsAny(services.getTypeAtLocation(node));
    }

    /**
     * `any`, or a standard object that holds an `any` at some depth, like
     * `any[][]`. A type that is nested deeper than `MAX_TYPE_DEPTH` counts
     * as well.
     */
    function holdsAny(type: ts.Type, depth = 0): boolean {
      let result = anyTypes.get(type);
      if (result === undefined) {
        result =
          depth > MAX_TYPE_DEPTH ||
          tsutils.isTypeFlagSet(type, ts.TypeFlags.Any) ||
          tsutils
            .unionConstituents(type)
            .some(
              (part) =>
                tsutils.isTypeReference(part) &&
                checker
                  .getTypeArguments(part)
                  .some((argument) => holdsAny(argument, depth + 1)),
            );
        anyTypes.set(type, result);
      }
      return result;
    }

    /**
     * Whether reading or writing the member is known to run no accessor that
     * could read a signal. A type cannot show that for a property of an
     * object, so only these are known:
     * - on `this`, a field or a method that the class itself declares, and a
     *   `private` getter, which is followed,
     * - a member of a standard object that is read, and a member of an enum,
     * - an element of an array, a tuple or a string.
     */
    function isKnownMember(
      node: TSESTree.MemberExpression,
      findings: Findings,
    ): boolean {
      const { object, parent } = node;
      if (
        parent.type === AST_NODE_TYPES.CallExpression &&
        parent.callee === node
      ) {
        // The call is checked instead.
        return true;
      }
      const symbol = services.getSymbolAtLocation(node);
      const isRead =
        tsutils.getAccessKind(services.esTreeNodeToTSNodeMap.get(node)) ===
        tsutils.AccessKind.Read;
      if (object.type !== AST_NODE_TYPES.ThisExpression) {
        const objectSymbol = getSymbol(object);
        // A write can replace what the standard library runs, like
        // `list.join = ...`.
        return (
          isRead &&
          (node.computed
            ? isList(services.getTypeAtLocation(object)) &&
              // A numeric enum takes any number, so it does not tell which
              // element of a tuple is read.
              !tsutils.isTypeFlagSet(
                services.getTypeAtLocation(node.property),
                ts.TypeFlags.EnumLike,
              )
            : (!!symbol &&
                !!objectSymbol &&
                tsutils.isSymbolFlagSet(symbol, ts.SymbolFlags.EnumMember) &&
                tsutils.isSymbolFlagSet(objectSymbol, ts.SymbolFlags.Enum)) ||
              (!!symbol &&
                isDeclaredInDefaultLib(symbol) &&
                isStandardObject(object)))
        );
      }
      const owner = getClassOfThis(object);
      // A base class can be another class than its type says, with an
      // accessor that a field of the same name does not always replace. And
      // `__proto__` is the prototype wherever no field of that name is
      // defined.
      if (
        !owner ||
        owner.superClass ||
        !symbol ||
        symbol.name === '__proto__'
      ) {
        return false;
      }
      if (tsutils.isSymbolFlagSet(symbol, ts.SymbolFlags.GetAccessor)) {
        return (
          // A write runs the setter instead.
          isRead &&
          // TypeScript narrows the type of a getter like that of a field,
          // but a getter can return another value every time.
          checker.isTypeAssignableTo(
            checker.getTypeOfSymbol(symbol),
            services.getTypeAtLocation(node),
          ) &&
          // That also holds for an element of what it returns.
          !(
            parent.type === AST_NODE_TYPES.MemberExpression && parent.computed
          ) &&
          followLocalFunction(node, 'get', findings, false)
        );
      }
      return isDeclaredBy(services.esTreeNodeToTSNodeMap.get(owner), symbol);
    }

    /**
     * Returns the class whose instance `this` is: the class of the member
     * that the node is in. A function between them has a `this` of its own.
     */
    function getClassOfThis(
      node: TSESTree.Node,
    ): TSESTree.ClassDeclaration | TSESTree.ClassExpression | undefined {
      for (let current = node.parent; current; current = current.parent) {
        switch (current.type) {
          case AST_NODE_TYPES.FunctionDeclaration:
            return undefined;
          case AST_NODE_TYPES.FunctionExpression: {
            const method = current.parent;
            // A public method also runs on another object that has the
            // shape of the class.
            return method.type === AST_NODE_TYPES.MethodDefinition &&
              (method.kind === 'constructor' ||
                method.accessibility === 'private' ||
                method.key.type === AST_NODE_TYPES.PrivateIdentifier)
              ? method.parent.parent
              : undefined;
          }
          case AST_NODE_TYPES.PropertyDefinition:
            return current.parent.parent;
          // `this` of another kind of member, like an `accessor` field.
          case AST_NODE_TYPES.ClassBody:
            return undefined;
        }
      }
      return undefined;
    }

    /**
     * Whether the member is a field or a method that the class itself
     * declares. No subclass can turn that into an accessor, unlike a member
     * that is abstract or static, or that an interface declares.
     */
    function isDeclaredBy(
      owner: ts.ClassLikeDeclaration,
      symbol: ts.Symbol,
    ): boolean {
      return !!symbol.getDeclarations()?.every((declaration) => {
        const isParameterProperty = ts.isParameterPropertyDeclaration(
          declaration,
          declaration.parent,
        );
        return (
          (isParameterProperty ||
            ts.isPropertyDeclaration(declaration) ||
            ts.isMethodDeclaration(declaration)) &&
          (isParameterProperty
            ? declaration.parent.parent
            : declaration.parent) === owner &&
          !tsutils.isModifierFlagSet(
            declaration,
            ts.ModifierFlags.Abstract | ts.ModifierFlags.Static,
          ) &&
          // A decorator can turn a member into an accessor.
          (ts.getDecorators(declaration) ?? []).every(
            isAngularPropertyDecorator,
          )
        );
      });
    }

    /**
     * Recognized by its import, so that another decorator of the same name,
     * which could turn the field into an accessor, does not count.
     */
    function isAngularPropertyDecorator({ expression }: ts.Decorator): boolean {
      if (
        !ts.isCallExpression(expression) ||
        !ts.isIdentifier(expression.expression)
      ) {
        return false;
      }
      const declarations =
        checker.getSymbolAtLocation(expression.expression)?.declarations ?? [];
      return declarations.some(
        (declaration) =>
          ts.isImportSpecifier(declaration) &&
          ANGULAR_PROPERTY_DECORATORS.has(
            (declaration.propertyName ?? declaration.name).text,
          ) &&
          ts.isStringLiteral(
            declaration.parent.parent.parent.moduleSpecifier,
          ) &&
          declaration.parent.parent.parent.moduleSpecifier.text ===
            '@angular/core',
      );
    }

    /** An array, a tuple or a string: an index reads an element of it. */
    function isList(type: ts.Type): boolean {
      return tsutils
        .unionConstituents(type)
        .every(
          (part) =>
            isPrimitive(part) ||
            checker.isArrayType(part) ||
            checker.isTupleType(part),
        );
    }

    /** The analysis of the reactive context we are currently inside, if any. */
    function currentAnalysis(): CallAnalysis | undefined {
      const top = frameStack[frameStack.length - 1];
      return top && analyses.get(top.call);
    }

    function registerTrackedFunction(
      node: TSESTree.Node,
      call: TSESTree.CallExpression,
      analysis: CallAnalysis,
    ): void {
      analysis.tracked.push(node);
      if (isFunction(node)) {
        trackedFnToCall.set(node, call);
        analysis.hasTrackedFn = true;
      } else {
        // The tracked slot holds something we cannot look inside, such as a
        // signal passed directly as `source`, or a reference to a function
        // declared elsewhere. It may well be reactive, so stay silent.
        analysis.hasUnknown = true;
      }
    }

    function registerTrackedOptions(
      options: TSESTree.ObjectExpression,
      call: TSESTree.CallExpression,
      config: PrimitiveConfig,
      analysis: CallAnalysis,
    ): void {
      for (const property of options.properties) {
        if (property.type === AST_NODE_TYPES.SpreadElement) {
          // The spread could provide any of the tracked options.
          analysis.tracked.push(property);
          analysis.hasUnknown = true;
        } else if (
          property.computed ||
          property.key.type !== AST_NODE_TYPES.Identifier
        ) {
          // A key in another form, like `'source'`, can name a tracked
          // option. The inline analysis takes no notice of it.
          analysis.tracked.push(property);
        } else if (config.optionKeys.includes(property.key.name)) {
          registerTrackedFunction(property.value, call, analysis);
          if (property.kind !== 'init') {
            // Angular calls what a getter returns, and not the getter. The
            // inline analysis takes no notice of that either.
            analysis.tracked.push(property);
          }
        }
      }
    }

    function registerTrackedFunctions(
      call: TSESTree.CallExpression,
      config: PrimitiveConfig,
      analysis: CallAnalysis,
    ): void {
      for (const index of config.args) {
        const arg = call.arguments[index];
        if (arg === undefined) {
          continue;
        }
        if (
          config.optionKeys.length > 0 &&
          arg.type === AST_NODE_TYPES.ObjectExpression
        ) {
          registerTrackedOptions(arg, call, config, analysis);
        } else {
          registerTrackedFunction(arg, call, analysis);
        }
      }
    }

    function enterFunction(node: ReactiveFunction): void {
      const call = trackedFnToCall.get(node);
      if (call) {
        frameStack.push({ fn: node, call });
      }
    }

    function exitFunction(node: ReactiveFunction): void {
      const top = frameStack[frameStack.length - 1];
      if (top?.fn === node) {
        frameStack.pop();
      }
    }

    return {
      ArrowFunctionExpression: enterFunction,
      'ArrowFunctionExpression:exit': exitFunction,
      FunctionExpression: enterFunction,
      'FunctionExpression:exit': exitFunction,

      MemberExpression(node: TSESTree.MemberExpression) {
        const analysis = currentAnalysis();
        if (!analysis) {
          return;
        }
        // A getter runs arbitrary code, so `this.name` can read a signal even
        // though it does not look like a call. A member that cannot be
        // resolved may be one, and so may a member of `this` that an
        // interface declares, like `message` of `Error`: a subclass can turn
        // it into a getter.
        if (
          getAccessedMembers(services.esTreeNodeToTSNodeMap.get(node)).some(
            (symbol) =>
              !symbol ||
              mayBeGetter(symbol) ||
              (node.object.type === AST_NODE_TYPES.ThisExpression &&
                !!symbol.getDeclarations()?.some(ts.isPropertySignature)),
          )
        ) {
          analysis.hasUnknown = true;
        }
      },

      ObjectPattern(node: TSESTree.ObjectPattern) {
        const analysis = currentAnalysis();
        if (!analysis) {
          return;
        }
        // Destructuring invokes getters just like a member expression does,
        // e.g. `const { double } = this`.
        const type = services.getTypeAtLocation(node);
        for (const property of node.properties) {
          if (
            property.type !== AST_NODE_TYPES.Property ||
            property.computed ||
            property.key.type !== AST_NODE_TYPES.Identifier
          ) {
            // A rest element copies every property and a computed or literal
            // key can name any property, so assume a getter could be involved.
            analysis.hasUnknown = true;
          } else if (isGetter(type, property.key.name)) {
            analysis.hasUnknown = true;
          }
        }
      },

      NewExpression(node: TSESTree.NewExpression) {
        const analysis = currentAnalysis();
        if (analysis) {
          analyseCallLike(node.callee, node.arguments, analysis);
        }
      },

      TaggedTemplateExpression(node: TSESTree.TaggedTemplateExpression) {
        const analysis = currentAnalysis();
        if (analysis) {
          analyseCallLike(node.tag, node.quasi.expressions, analysis);
        }
      },

      CallExpression(node: TSESTree.CallExpression) {
        // Attribute this call to the tracked function we are currently inside,
        // if any. This runs before registration below, so a reactive context
        // nested inside another tracked function is correctly treated as an
        // (unknown) call of the outer function.
        const analysis = currentAnalysis();
        if (analysis) {
          if (isSignalRead(node.callee)) {
            analysis.hasReactiveRead = true;
          } else {
            analyseCallLike(node.callee, node.arguments, analysis);
          }
        }

        // Register this call if it is one of the reactive contexts.
        if (
          node.callee.type !== AST_NODE_TYPES.Identifier ||
          !Object.hasOwn(primitives, node.callee.name)
        ) {
          return;
        }
        const config = primitives[node.callee.name];

        const newAnalysis: CallAnalysis = {
          call: node,
          primitiveName: node.callee.name,
          tracked: [],
          hasTrackedFn: false,
          hasReactiveRead: false,
          hasUnknown: false,
        };
        registerTrackedFunctions(node, config, newAnalysis);
        analyses.set(node, newAnalysis);
      },

      'CallExpression:exit'(node: TSESTree.CallExpression) {
        const analysis = analyses.get(node);
        if (!analysis) {
          return;
        }
        analyses.delete(node);

        // Only report when we are certain there is no reactivity: there is a
        // tracked function, no signal was read, and there was nothing that
        // might have read a signal on our behalf. With `followLocalCalls`, a
        // second look also goes inside local functions.
        if (
          (analysis.hasTrackedFn &&
            !analysis.hasReactiveRead &&
            !analysis.hasUnknown) ||
          (followLocalCalls && isStaticWhenFollowed(analysis))
        ) {
          context.report({
            node: analysis.call,
            messageId: 'mustReadSignal',
            data: { primitive: analysis.primitiveName },
          });
        }
      },
    };
  },
});

export const RULE_DOCS_EXTENSION = {
  rationale:
    'Reactive contexts like `computed()`, `linkedSignal()`, `effect()` and `afterRenderEffect()` re-run whenever a signal they read changes. If the relevant function never reads a signal, the context runs once and can never react to anything, so it adds overhead without providing reactivity. This is usually a mistake: either the developer forgot to call a signal (e.g. wrote `firstName` instead of `firstName()`), or the value is actually static and should be a plain constant, a `signal()`, or an `afterNextRender()` in the case of `afterRenderEffect()`. To avoid false positives, the rule only reports when everything the tracked function does is known not to read a signal. Calls into the TypeScript standard library (arrays, strings, `Math`, `JSON`, `console`, DOM APIs, etc.) are known to be safe, except `call()` and `apply()`, which run the function they are called on. Anything else keeps the rule silent, including a helper function, a service method, a getter, a property that a subclass can implement as a getter (an abstract one, or one of `this` that an interface declares, like `message` of `Error`), an unresolved symbol, and any Angular API such as `untracked()`. With the `followLocalCalls` option, the rule also looks inside functions declared in the same file (a function declaration or a `const`) and inside `private` and `#private` methods and getters, so `computed(() => this.label())` is reported when `label()` does not read a signal either. A type cannot show that a property of an object is not a getter, so everything that such a report relies on is held to stricter rules: it may read the fields that the class itself declares, on `this`, and members of primitives, arrays and globals such as `Math`, but no property of any other object. It may not use an object from outside the function. It may only hand plain values, such as a string or an array of numbers, to the standard library, to an operator or a template literal that converts them, and to a type assertion, and it may only loop over or spread an array or a string. An `async` function, a function that a namespace exports, an overridable public or protected member and a decorated member are not followed. One known limitation: a standard library call that reaches user code through a protocol method, such as `toJSON()` in `JSON.stringify()` or `toString()` in a template literal, is still treated as safe, so a signal read inside such a method is not detected. Likewise, with `followLocalCalls`, a value is taken to be what its type says when that is a primitive, an array or a tuple, so a subclass of `Array` that overrides a method is not noticed, `this` is taken to be an instance of its class, and a `private` method or getter that is replaced at runtime, such as by a class decorator or `Object.defineProperty()`, is checked as it is declared. For `resource()`/`rxResource()` only the `params` function defines the dependencies, and these are opt-in via the `checkResources` option.',
};
