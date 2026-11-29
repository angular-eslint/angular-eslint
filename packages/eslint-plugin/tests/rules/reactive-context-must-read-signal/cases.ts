import { convertAnnotatedSourceToFailureCase } from '@angular-eslint/test-utils';
import type {
  InvalidTestCase,
  ValidTestCase,
} from '@typescript-eslint/rule-tester';
import {
  MessageIds,
  Options,
} from '../../../src/rules/reactive-context-must-read-signal';

const messageId: MessageIds = 'mustReadSignal';

export const valid: readonly (string | ValidTestCase<Options>)[] = [
  ...[
    // computed() that reads a WritableSignal created with signal().
    `
    const a = signal(0);
    const c = computed(() => a() * 2);
  `,
    // computed() that reads a Signal-typed value.
    `
    let a: Signal<number>;
    const c = computed(() => a() + 1);
  `,
    // computed() that reads a signal whose type is an interface rather than
    // the 'Signal' type alias, which is how signals appear in real code.
    `
    interface WritableSignal<T> {
      (): T;
      set(value: T): void;
    }
    declare const a: WritableSignal<number>;
    const c = computed(() => a() + 1);
  `,
    // computed() that reads an InputSignal.
    `
    let a: InputSignal<number>;
    const c = computed(() => a());
  `,
    // computed() that reads a ModelSignal.
    `
    let a: ModelSignal<number>;
    const c = computed(() => a() + 1);
  `,
    // The signal is read inside a nested callback that runs synchronously.
    `
    let a: Signal<number[]>;
    const c = computed(() => a().map((x) => x * 2));
  `,
    // computed() that reads a signal through 'this'.
    `
    class Test {
      count = signal(0);
      c = computed(() => this.count() + 1);
    }
  `,
    // Conservative: a helper call might read a signal internally, so stay silent.
    `
    function helper(): number {
      return 1;
    }
    const c = computed(() => helper());
  `,
    // Conservative: a method of another class might read a signal internally.
    `
    class Service {
      getValue(): number {
        return 1;
      }
    }
    class Test {
      service = new Service();
      c = computed(() => this.service.getValue());
    }
  `,
    // Conservative: an Angular API that is not a signal read stays unknown.
    `
    const c = computed(() => untracked(() => 1));
  `,
    // Conservative: a standard library call that is handed a function value we
    // cannot look inside, e.g. 'this.transform', might read a signal.
    `
    class Test {
      items = [1, 2, 3];
      transform(value: number): number {
        return value;
      }
      c = computed(() => this.items.map(this.transform));
    }
  `,
    // Conservative: a standard library call that is handed an 'any' value might
    // be given a function that reads a signal.
    `
    declare const transform: any;
    class Test {
      items = [1, 2, 3];
      c = computed(() => this.items.map(transform));
    }
  `,
    // Conservative: a union that includes a function value we cannot look
    // inside might read a signal.
    `
    class Test {
      items = [1, 2, 3];
      transform: ((value: number) => number) | ((value: number) => string) =
        (value) => value;
      c = computed(() => this.items.map(this.transform));
    }
  `,
    // Conservative: a spread argument could expand to a function that reads a
    // signal, so a standard library call that receives one stays unknown.
    `
    class Test {
      values = [1, 2, 3];
      c = computed(() => Math.max(...this.values));
    }
  `,
    // Conservative: 'call()' is a standard library method, but it runs the
    // function it is called on, which might read a signal.
    `
    function helper(): number {
      return 1;
    }
    const c = computed(() => helper.call(undefined));
  `,
    // Conservative: 'apply()' runs the function it is called on, too.
    `
    function helper(): number {
      return 1;
    }
    const c = computed(() => helper.apply(undefined, []));
  `,
    // Conservative: a signal called through 'call()' is treated as unknown,
    // not as a signal read.
    `
    interface WritableSignal<T> {
      (): T;
      set(value: T): void;
    }
    declare const a: WritableSignal<number>;
    const c = computed(() => a.call(undefined));
  `,
    // Conservative: constructing a user-defined class runs arbitrary code.
    `
    class Box {
      value = 1;
    }
    const c = computed(() => new Box().value);
  `,
    // Conservative: a template tag runs arbitrary code.
    `
    declare function html(
      strings: TemplateStringsArray,
      ...values: unknown[]
    ): string;
    const outside = html\`ignored\`;
    const c = computed(() => html\`static\`);
  `,
    // Conservative: a getter can read a signal without looking like a call.
    `
    class Test {
      count = signal(0);
      get double(): number {
        return this.count() * 2;
      }
      c = computed(() => this.double);
    }
  `,
    // Conservative: destructuring invokes a getter just like a member
    // expression does.
    `
    class Test {
      count = signal(0);
      get double(): number {
        return this.count() * 2;
      }
      c = computed(() => {
        const { double } = this;
        return double;
      });
    }
  `,
    // Conservative: a rest element copies every property, including getters.
    `
    class Test {
      count = signal(0);
      get double(): number {
        return this.count() * 2;
      }
      c = computed(() => {
        const { count, ...rest } = this;
        return rest;
      });
    }
  `,
    // computed() that reads the result of a nested computed.
    `
    let a: Signal<number>;
    const c = computed(() => {
      const inner = computed(() => a() * 2);
      return inner() + 1;
    });
  `,
    // Conservative: the tracked function is not an inline function, so we
    // cannot tell whether it reads a signal.
    `
    function compute(): number {
      return 1;
    }
    const c = computed(compute);
  `,
    // linkedSignal() shorthand that reads a signal.
    `
    let a: Signal<number>;
    const c = linkedSignal(() => a() + 1);
  `,
    // linkedSignal() options form: the 'source' reads a signal.
    `
    let a: Signal<number>;
    const c = linkedSignal({ source: () => a(), computation: (s) => s * 2 });
  `,
    // linkedSignal() options form: the 'computation' reads a signal.
    `
    let a: Signal<number>;
    const c = linkedSignal({ source: () => 1, computation: () => a() });
  `,
    // linkedSignal() options form: the documented usage passes the signal
    // itself as the 'source', which we cannot analyse as a function.
    `
    let a: Signal<string[]>;
    const c = linkedSignal({ source: a, computation: (options) => options[0] });
  `,
    // linkedSignal() options form: a spread could provide a reactive 'source'.
    `
    declare const options: { source: () => number };
    const c = linkedSignal({ ...options, computation: (s) => s + 1 });
  `,
    // effect() that reads a signal.
    `
    let a: Signal<number>;
    effect(() => {
      console.log(a());
    });
  `,
    // afterRenderEffect() shorthand that reads a signal.
    `
    let a: Signal<number>;
    afterRenderEffect(() => a() + 1);
  `,
    // afterRenderEffect() phases form: one of the phases reads a signal.
    `
    let a: Signal<number>;
    afterRenderEffect({
      earlyRead: () => 1,
      write: () => a(),
    });
  `,
    // resource() is not checked unless 'checkResources' is enabled.
    `
    const r = resource({ params: () => 1, loader: () => null });
  `,
    // Not Angular's computed(): a member expression callee is ignored.
    `
    declare const Test: { computed: (fn: () => unknown) => unknown };
    Test.computed(() => 1);
  `,
    // Incomplete code: there is no tracked function to analyse.
    `
    const c = computed();
  `,
    // 'computed' referenced without being called.
    `
    const x = computed;
  `,
    // Regression for #3198: inherited Object.prototype names are not primitives.
    `
    const callback = ({
      valueOf,
      toString,
      constructor,
      hasOwnProperty,
    }: {
      valueOf: () => unknown;
      toString: () => unknown;
      constructor: () => unknown;
      hasOwnProperty: () => unknown;
    }) => {
      valueOf();
      toString();
      constructor();
      hasOwnProperty();
    };
  `,
  ].map(appendTypes),

  // resource() with checkResources: the 'params' reads a signal.
  {
    code: appendTypes(`
    let a: Signal<number>;
    const r = resource({ params: () => a(), loader: () => null });
  `),
    options: [{ checkResources: true }],
  },

  // With 'followLocalCalls', the rule looks inside local functions, but it
  // still stays silent when a followed function might read a signal, or when
  // it cannot safely look inside a function.
  ...[
    // A followed private method reads a signal.
    `
    class Test {
      count: Signal<number> = signal(0);
      private double(): number {
        return this.count() * 2;
      }
      c = computed(() => this.double());
    }
  `,
    // A public method is not followed, because a subclass could override it
    // with one that reads a signal.
    `
    class Test {
      name = 'x';
      label(): string {
        return this.name;
      }
      c = computed(() => this.label());
    }
  `,
    // A type cannot show that a property of an object is not a getter, so a
    // followed function may read fields of 'this' and members of standard
    // objects, but no property of another object, like 'item.price'.
    `
    interface Item {
      readonly price: number;
    }
    class Test {
      items: Item[] = [];
      private total(): number {
        return this.items.reduce((sum, item) => sum + item.price, 0);
      }
      c = computed(() => this.total());
    }
  `,
    // Functions declared in other files are not followed, whether they are
    // imported by name or reached through a namespace import.
    `
    import { format } from './helpers';
    import * as helpers from './helpers';
    const a = computed(() => format(1));
    const b = computed(() => helpers.format(1));
  `,
  ].map((code): ValidTestCase<Options> => ({
    code: appendTypes(code),
    options: [{ followLocalCalls: true }],
  })),

  // More shapes that 'followLocalCalls' has to stay silent for. They are
  // hidden from the docs.
  ...[
    // A followed private getter reads a signal.
    `
    class Test {
      count: Signal<number> = signal(0);
      private get double(): number {
        return this.count() * 2;
      }
      c = computed(() => this.double);
    }
  `,
    // A local function passed as the tracked function reads a signal.
    `
    let a: Signal<number>;
    function compute(): number {
      return a() * 2;
    }
    const c = computed(compute);
  `,
    // What a followed function calls is checked in the same way: a method of
    // another class and an Angular API are still unknown.
    `
    class Service {
      getValue(): number {
        return 1;
      }
    }
    class Test {
      private readonly service = new Service();
      private value(): number {
        return this.service.getValue();
      }
      private peek(): number {
        return untracked(() => 1);
      }
      a = computed(() => this.value());
      b = computed(() => this.peek());
    }
  `,
    // Nothing checks an object that a function takes from outside it, and its
    // declared type can hide a getter: 'item' is a 'Line'.
    `
    interface Item {
      readonly total: number;
    }
    class Line implements Item {
      qty: Signal<number> = signal(1);
      get total(): number {
        return this.qty() * 2;
      }
    }
    const item: Item = new Line();
    function show(): string {
      return String(item.total);
    }
    const c = computed(() => show());
  `,
    // A value of a type parameter is an object like any other: 'T' stands for
    // any type that fits it, and here it is a 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get total(): number {
        return this.qty() * 2;
      }
    }
    function build<T extends { total: number }>(item: T) {
      function read(value: T): number {
        return value.total;
      }
      return computed(() => read(item));
    }
    const c = build(new Line());
  `,
    // A default parameter value runs when no argument is passed, so its
    // signal read counts.
    `
    class Test {
      count: Signal<number> = signal(0);
      private label(value: number = this.count() * 2): string {
        return String(value);
      }
      c = computed(() => this.label());
    }
  `,
    // A signal read in a callback inside a followed function counts as well.
    `
    class Test {
      count: Signal<number> = signal(0);
      items = [1, 2, 3];
      private scaled(): number[] {
        return this.items.map((item) => item * this.count());
      }
      c = computed(() => this.scaled());
    }
  `,
    // Mutual recursion.
    `
    class Test {
      count: Signal<number> = signal(0);
      private a(depth: number): number {
        return depth > 0 ? this.b(depth - 1) : this.count() * 2;
      }
      private b(depth: number): number {
        return this.a(depth);
      }
      first = computed(() => this.a(1));
      // 'b' is checked while 'a' is still being followed.
      second = computed(() => this.b(1));
    }
  `,
    // Conservative: recursion is treated as unknown.
    `
    function factorial(n: number): number {
      return n <= 1 ? 1 : n * factorial(n - 1);
    }
    const c = computed(() => factorial(5));
  `,
    // A protected method could be overridden as well.
    `
    class Test {
      name = 'x';
      protected title(): string {
        return this.name;
      }
      c = computed(() => this.title());
    }
  `,
    // So could a public getter.
    `
    class Test {
      name = 'x';
      get initial(): string {
        return this.name[0];
      }
      c = computed(() => this.initial);
    }
  `,
    // A 'this' parameter retypes the receiver: for 'own', 'total' is the field
    // of 'Plain' and not the getter of 'Line'.
    `
    class Plain {
      total = 1;
    }
    class Line {
      qty: Signal<number> = signal(1);
      get total(): number {
        return this.qty() * 2;
      }
      private own(this: Plain): number {
        return this.total;
      }
      c = computed(() => this.own());
    }
  `,
    // A local function used as a template tag is not followed.
    `
    function shout(strings: TemplateStringsArray): string {
      return strings.join('').toUpperCase();
    }
    const c = computed(() => shout\`static\`);
  `,
    // Conservative: an array of arrays is not plain, so the standard library
    // does not get it. That also keeps the check of a recursive type like
    // 'Json' from recursing without end.
    `
    type Json = string | Json[];
    function first(json: Json): Json {
      return Array.isArray(json) ? json[0] : json;
    }
    class Test {
      data: Json = ['a', ['b']];
      c = computed(() => first(this.data).length);
    }
  `,
    // The rows are 'any', so 'clean' may not get a string.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get name(): string {
        return String(this.qty());
      }
      trim(): string {
        return this.name;
      }
    }
    class Test {
      line = new Line();
      rows: any[] = [this.line];
      private clean(value: string): string {
        return value.trim();
      }
      c = computed(() => this.rows.map(this.clean));
    }
  `,
    // Conservative: 'setTimeout' passes 'this.line' on, but only later.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get name(): string {
        return String(this.qty());
      }
      trim(): string {
        return this.name;
      }
    }
    class Test {
      line = new Line();
      private clean(value: string): string {
        return value.trim();
      }
      c = effect(() => { setTimeout(this.clean, 0, this.line); });
    }
  `,
    // Conservative: a callee in parentheses hides what 'map' is called on.
    `
    class Test {
      names = ['a'];
      private clean(value: string): string {
        return value.trim();
      }
      c = computed(() => (this.names?.map)(this.clean));
    }
  `,
    // Conservative: calling a getter runs the function it returns, which we
    // cannot look inside.
    `
    class Test {
      handler: () => number = () => 1;
      private get run() {
        return this.handler;
      }
      c = computed(() => this.run());
      d = computed(this.run);
    }
  `,
    // Conservative: a write to a private accessor runs its setter, which is
    // not followed, so a setter that reads a signal keeps the context unknown.
    `
    class Test {
      count: Signal<number> = signal(0);
      n = 0;
      private get counter(): number {
        return this.n;
      }
      private set counter(value: number) {
        this.n = value + this.count();
      }
      c = effect(() => { this.counter = 1; });
    }
  `,
    // An update of a private accessor runs its setter, too.
    `
    class Test {
      count: Signal<number> = signal(0);
      n = 0;
      private get counter(): number {
        return this.n;
      }
      private set counter(value: number) {
        this.n = value + this.count();
      }
      c = effect(() => { this.counter++; });
    }
  `,
    // A decorator can replace a method, so a decorated method is not followed.
    `
    declare const memoize: any;
    class Test {
      name = 'x';
      @memoize
      private label(): string {
        return this.name;
      }
      c = computed(() => this.label());
    }
  `,
    // Conservative: a decorator on either accessor of a pair blocks both,
    // because a legacy decorator gets the descriptor of the pair.
    `
    declare const memoize: any;
    class Test {
      name = 'x';
      @memoize
      private set title(value: string) {
        this.name = value;
      }
      private get title(): string {
        return this.name;
      }
      c = computed(() => this.title);
    }
  `,
    // The same holds when the decorated setter comes after the getter.
    `
    declare const memoize: any;
    class Test {
      name = 'x';
      private get note(): string {
        return this.name;
      }
      @memoize
      private set note(value: string) {
        this.name = value;
      }
      c = computed(() => this.note);
    }
  `,
    // A private method that is assigned to is not followed, because the new
    // function could read a signal.
    `
    class Test {
      count: Signal<number> = signal(0);
      constructor() {
        this.label = () => String(this.count());
      }
      private label(): string {
        return 'x';
      }
      c = computed(() => this.label());
    }
  `,
    // An assignment through an element access counts as well.
    `
    class Test {
      count: Signal<number> = signal(0);
      constructor() {
        this['title'] = () => String(this.count());
      }
      private title(): string {
        return 'y';
      }
      c = computed(() => this.title());
    }
  `,
    // An assignment through an element access with a constant key counts as
    // well.
    `
    const KEY = 'note';
    class Test {
      count: Signal<number> = signal(0);
      constructor() {
        this[KEY] = () => String(this.count());
      }
      private note(): string {
        return 'z';
      }
      c = computed(() => this.note());
    }
  `,
    // Two implementations of one function do not compile, and we cannot tell
    // which of them would run.
    `
    let a: Signal<number>;
    function helper(): number {
      return 1;
    }
    function helper(): number {
      return a();
    }
    const c = computed(() => helper());
  `,
    // Conservative: a 'let' or 'var' binding could be reassigned to a
    // function that reads a signal.
    `
    let format = (value: number) => value.toFixed(2);
    var round = (value: number) => value.toFixed(0);
    const a = computed(() => format(1));
    const b = computed(() => round(1));
  `,
    // An assignment outside the class counts as well, and a key that is not
    // a single string can name any member.
    `
    let a: Signal<number>;
    class Test {
      private label(): string {
        return 'x';
      }
      c = computed(() => this.label());
    }
    function patch(test: Test, name: string): void {
      test[name] = () => String(a());
    }
  `,
    // A followed function that uses 'new' stays unknown: the constructor of
    // 'Counter' reads a signal.
    `
    let a: Signal<number>;
    class Counter {
      constructor() {
        a();
      }
    }
    class Test {
      private make(): Counter {
        return new Counter();
      }
      c = computed(() => this.make());
    }
  `,
    // A followed function that destructures a getter stays unknown.
    `
    interface Item {
      readonly total: number;
    }
    class Line implements Item {
      qty: Signal<number> = signal(1);
      get total(): number {
        return this.qty() * 2;
      }
    }
    class Test {
      line = new Line();
      private fromPattern(): number {
        const { total } = this.line;
        return total;
      }
      c = computed(() => this.fromPattern());
    }
  `,
    // Conservative: a property that holds a function can be reassigned.
    `
    class Test {
      private format = (value: number) => value.toFixed(2);
      c = computed(() => this.format(1));
    }
  `,
    // A type predicate retypes 'this' for the caller. After 'this is Flat',
    // 'total' is the property of 'Flat' as well as the getter of 'Line'.
    `
    interface Flat {
      qty: Signal<number>;
      readonly total: number;
      readonly extra: number;
    }
    class Line {
      qty: Signal<number> = signal(1);
      get total(): number {
        return this.qty() * 2;
      }
      private isFlat(): this is Flat {
        return true;
      }
      c = computed(() => (this.isFlat() ? this.total : 0));
    }
  `,
    // A method reference must not use 'this': Angular calls 'size' with
    // another 'this'.
    `
    class Test {
      ids = [1];
      private size(): number {
        return this.ids.length;
      }
      c = computed(this.size);
    }
  `,
    // The depth of followed calls is limited, so the end of a very long chain of
    // local calls stays unknown.
    `
    ${Array.from(
      { length: 60 },
      (_, i) => `function f${i}(): number { return f${i + 1}(); }`,
    ).join('\n')}
    function f60(): number { return 1; }
    const c = computed(() => f0());
  `,
    // The parser accepts a JSDoc type, but it has no visitor keys for it.
    `
    function legacy(value: string?): number {
      return 1;
    }
    const c = computed(() => legacy('a'));
  `,
    // A function that a namespace exports can be replaced: 'Helpers.read = ...'.
    `
    let a: Signal<number>;
    namespace Helpers {
      export function read(): number {
        return 0;
      }
      export const c = computed(() => read());
    }
    Helpers.read = () => a();
  `,
    // A property that is read from a class by name, or from a function with a
    // namespace, is a property of an object like any other.
    `
    interface Item {
      readonly total: number;
    }
    class Line implements Item {
      qty: Signal<number> = signal(1);
      get total(): number {
        return this.qty() * 2;
      }
    }
    class Registry {
      static item: Item = new Line();
    }
    function defaults(): number {
      return 0;
    }
    namespace defaults {
      export const item: Item = new Line();
    }
    function fromClass(): number {
      return Registry.item.total;
    }
    function fromFunction(): number {
      return defaults.item.total;
    }
    const a = computed(() => fromClass());
    const b = computed(() => fromFunction());
  `,
    // A value of a type parameter is no standard object, whatever its
    // constraint says: 'T' can be a 'Reactive', which overrides 'join()'.
    `
    class Reactive extends Array<number> {
      count: Signal<number> = signal(0);
      override join(): string {
        return String(this.count());
      }
    }
    class Box<T extends readonly number[]> {
      constructor(readonly values: T) {}
      private show(): string {
        return this.values.join();
      }
      c = computed(() => this.show());
    }
    const box = new Box(new Reactive());
  `,
    // A write runs a setter, also when the accessor has no getter.
    `
    class Test {
      count: Signal<number> = signal(0);
      n = 0;
      private set next(value: number) {
        this.n = value + this.count();
      }
      private bump(): void {
        this.next = 1;
      }
      c = effect(() => this.bump());
    }
  `,
    // An object spread runs the getters of the object.
    `
    let a: Signal<number>;
    class Test {
      item = {
        get value(): number {
          return a();
        },
      };
      private copy() {
        return { ...this.item };
      }
      c = computed(() => this.copy());
    }
  `,
    // An element access reaches a getter as well.
    `
    interface Item {
      readonly total: number;
    }
    class Line implements Item {
      qty: Signal<number> = signal(1);
      get total(): number {
        return this.qty() * 2;
      }
    }
    class Test {
      line = new Line();
      private read(): number {
        return this.line['total'];
      }
      c = computed(() => this.read());
    }
  `,
    // A subclass can implement an abstract property as a getter.
    `
    abstract class Base {
      abstract readonly total: number;
      private read(): number {
        return this.total;
      }
      c = computed(() => this.read());
    }
    class Line extends Base {
      qty: Signal<number> = signal(1);
      get total(): number {
        return this.qty() * 2;
      }
    }
  `,
    // An object from outside can hide behind a plain type as well: 'list' is a
    // 'Reactive'.
    `
    class Reactive extends Array<number> {
      count: Signal<number> = signal(0);
      override join(): string {
        return String(this.count());
      }
    }
    const list: number[] = new Reactive();
    function show(): string {
      return list.join();
    }
    const c = computed(() => show());
  `,
    // Whatever a report relies on is held to the same rules, the tracked
    // function included: 'this.item' can be a 'Line'.
    `
    interface Item {
      readonly total: number;
    }
    class Line implements Item {
      qty: Signal<number> = signal(1);
      get total(): number {
        return this.qty() * 2;
      }
    }
    class Test {
      item: Item = new Line();
      private one(): number {
        return 1;
      }
      c = computed(() => this.one() + this.item.total);
    }
  `,
    // A subclass can turn a member that an interface declares into a getter,
    // like 'message' of 'Error'.
    `
    let a: Signal<number>;
    class Failure extends Error {
      private describe(): string {
        return this.message;
      }
      c = computed(() => this.describe());
    }
    class Live extends Failure {
      override get message(): string {
        return String(a());
      }
    }
  `,
    // A subclass can turn a static field into a getter, too.
    `
    let a: Signal<number>;
    class Base {
      static total = 1;
      private static read(): number {
        return this.total;
      }
      static make() {
        return computed(() => this.read());
      }
    }
    class Derived extends Base {
      static get total(): number {
        return a();
      }
    }
  `,
    // A class runs its decorators where it is declared.
    `
    let a: Signal<number>;
    function track(target: unknown, context: ClassDecoratorContext): void {
      a();
    }
    function make(): number {
      @track
      class Local {}
      return 1;
    }
    const c = computed(() => make());
  `,
    // Incomplete code: there is no tracked function to analyse.
    `
    const c = computed();
  `,
    // A function has a 'this' of its own, whatever its 'this' parameter says.
    `
    function one(): number {
      return 1;
    }
    class Test {
      total = 1;
      private make() {
        function build(this: Test) {
          return computed(() => one() + this.total);
        }
        return build;
      }
    }
  `,
    // Only what the class itself declares counts: a base class can be another
    // class than its type says, like 'Base' here.
    `
    let a: Signal<number>;
    class Plain {
      total = 1;
    }
    const Base: typeof Plain = class {
      get total(): number {
        return a();
      }
      set total(value: number) {}
    };
    class Test extends Base {
      private read(): number {
        return this.total;
      }
      c = computed(() => this.read());
    }
  `,
    // A member of an enum is only known on the enum itself: 'modes' has its
    // type, but is another object.
    `
    let a: Signal<number>;
    enum Mode {
      On = 'on',
      Off = 'off',
    }
    class Test {
      modes: typeof Mode = {
        get On(): Mode.On {
          a();
          return Mode.On;
        },
        Off: Mode.Off,
      };
      private isOn(mode: Mode): boolean {
        return mode === this.modes.On;
      }
      c = computed(() => this.isOn(Mode.On));
    }
  `,
    // A member of the standard library is only known on a standard object.
    // 'Sized' takes 'length' from 'ArrayLike', and 'Line' implements it.
    `
    interface Sized extends ArrayLike<number> {}
    class Line implements Sized {
      readonly [index: number]: number;
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    class Test {
      sized: Sized = new Line();
      private size(): number {
        return this.sized.length;
      }
      c = computed(() => this.size());
    }
  `,
    // A method of the standard library is only known on a standard object, too:
    // a subclass of 'Thing' can declare 'hasOwnProperty()' itself.
    `
    let a: Signal<number>;
    class Thing {
      total = 1;
    }
    class Live extends Thing {
      hasOwnProperty(key: PropertyKey): boolean {
        return a() > 0 && key === 'total';
      }
    }
    class Test {
      thing: Thing = new Live();
      private has(): boolean {
        return this.thing.hasOwnProperty('total');
      }
      c = computed(() => this.has());
    }
  `,
    // A property of a standard object that holds a function, like 'onerror',
    // runs user code. Such a call gives an 'any'.
    `
    let a: Signal<number>;
    window.onerror = () => a();
    class Test {
      private report(): void {
        window.onerror?.('failed');
      }
      c = effect(() => this.report());
    }
  `,
    // The standard library can call a function of an object that it is given,
    // like the trap of this proxy.
    `
    let a: Signal<number>;
    class Test {
      items = [1];
      trap = (): number => a();
      private size(): number {
        return new Proxy(this.items, { get: this.trap }).length;
      }
      c = computed(() => this.size());
    }
  `,
    // An 'any' can be given any type afterwards: 'name' is a 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    class Test {
      line = new Line();
      private size(): number {
        const name: string = JSON.parse('0', () => this.line);
        return name.length;
      }
      c = computed(() => this.size());
    }
  `,
    // A type of the standard library fits any object of its shape, and every
    // object fits 'Object': 'problem' is no 'Error', but has its shape.
    `
    let a: Signal<number>;
    class Problem {
      name = 'Problem';
      get message(): string {
        return String(a());
      }
    }
    function describe(error: Error): string {
      return error.message;
    }
    class Test {
      problem = new Problem();
      c = computed(() => describe(this.problem));
    }
  `,
    // A write can replace a method of the standard library.
    `
    let a: Signal<number>;
    class Test {
      handler = (separator?: string): string => String(a());
      private join(): string {
        const list = [1, 2];
        list.join = this.handler;
        return list.join();
      }
      c = computed(() => this.join());
    }
  `,
    // A namespace that merges with an enum adds members that are no enum
    // members, like 'list', which is a 'Reactive'.
    `
    class Reactive extends Array<number> {
      count: Signal<number> = signal(0);
      override join(): string {
        return String(this.count());
      }
    }
    enum Mode {
      On,
      Off,
    }
    namespace Mode {
      export const list: number[] = new Reactive();
    }
    function show(): string {
      return Mode.list.join();
    }
    const c = computed(() => show());
  `,
    // An overload signature can promise another result than the
    // implementation returns: 'label' returns the 'Line'.
    `
    let a: Signal<number>;
    class Line {
      get length(): number {
        return a();
      }
    }
    class Test {
      line = new Line();
      private label(line: Line): string;
      private label(line: Line): string | Line {
        return line;
      }
      c = computed(() => this.label(this.line).length);
    }
  `,
    // An 'any[]' fits any array type: 'names' holds a 'Line'.
    `
    let a: Signal<number>;
    class Line {
      get length(): number {
        return a();
      }
    }
    class Test {
      line = new Line();
      private size(lines: any[]): number {
        const names: string[] = lines;
        return names[0].length;
      }
      c = computed(() => this.size([this.line]));
    }
  `,
    // 'using' runs the dispose method of the value.
    `
    let a: Signal<number>;
    class Res {
      [Symbol.dispose](): void {
        a();
      }
    }
    class Test {
      res = new Res();
      private read(): number {
        using held = this.res;
        return 1;
      }
      c = computed(() => this.read());
    }
  `,
    // A loop runs the iterator of what it loops over, and 'bag' is no array.
    `
    let a: Signal<number>;
    class Bag {
      *[Symbol.iterator](): Generator<number> {
        yield a();
      }
    }
    class Test {
      bag = new Bag();
      private total(): number {
        let total = 0;
        for (const value of this.bag) {
          total += value;
        }
        return total;
      }
      c = computed(() => this.total());
    }
  `,
    // A spread runs that iterator as well.
    `
    let a: Signal<number>;
    class Bag {
      *[Symbol.iterator](): Generator<number> {
        yield a();
      }
    }
    class Test {
      bag = new Bag();
      private count(...values: number[]): number {
        return values.length;
      }
      private list(): number[] {
        return [...this.bag];
      }
      private size(): number {
        return this.count(...this.bag);
      }
      c = computed(() => this.list());
      d = computed(() => this.size());
    }
  `,
    // So does array destructuring, in a declaration and in an assignment.
    `
    let a: Signal<number>;
    class Bag {
      *[Symbol.iterator](): Generator<number> {
        yield a();
      }
    }
    class Test {
      bag = new Bag();
      private first(): number {
        const [first] = this.bag;
        return first;
      }
      private next(): number {
        let next = 0;
        [next] = this.bag;
        return next;
      }
      c = computed(() => this.first());
      d = computed(() => this.next());
    }
  `,
    // A template literal converts a value with 'toString()', and so does
    // 'join()' for the elements of an array.
    `
    let a: Signal<number>;
    class Label {
      toString(): string {
        return String(a());
      }
    }
    class Test {
      label = new Label();
      labels = [this.label];
      private title(): string {
        return \`Total: \${this.label}\`;
      }
      private list(): string {
        return this.labels.join();
      }
      c = computed(() => this.title());
      d = computed(() => this.list());
    }
  `,
    // An operator converts its operands as well, with 'valueOf()'.
    `
    let a: Signal<number>;
    class Amount {
      valueOf(): number {
        return a();
      }
    }
    class Test {
      amount = new Amount();
      limit = new Amount();
      either: Amount | number = this.amount;
      private text(): string {
        return 'Total: ' + this.amount;
      }
      private isOver(): boolean {
        return this.amount > this.limit;
      }
      private isOne(): boolean {
        return this.either == 1;
      }
      private negated(): number {
        return -this.amount;
      }
      private appended(): string {
        let text = 'Total: ';
        text += this.amount;
        return text;
      }
      c = computed(() => this.text());
      d = computed(() => this.isOver());
      e = computed(() => this.isOne());
      f = computed(() => this.negated());
      g = computed(() => this.appended());
    }
  `,
    // 'await' reads 'then' of what it gets, and 'then' of a 'Later' is a
    // getter.
    `
    let a: Signal<number>;
    class Later {
      get then(): undefined {
        a();
        return undefined;
      }
    }
    class Test {
      later = new Later();
      private async wait(): Promise<void> {
        await this.later;
      }
      e = effect(() => void this.wait());
    }
  `,
    // Conservative: so an async function is not followed at all.
    `
    class Test {
      saved = false;
      private async save(): Promise<void> {
        this.saved = true;
      }
      e = effect(() => void this.save());
    }
  `,
    // A type assertion gives a value a type that nothing checks: 'text' is a
    // 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    class Test {
      line = new Line();
      private viaAs(): number {
        const text = this.line as unknown as string;
        return text.length;
      }
      private viaBrackets(): number {
        const text = <string>(<unknown>this.line);
        return text.length;
      }
      c = computed(() => this.viaAs());
      d = computed(() => this.viaBrackets());
    }
  `,
    // So does a type predicate: 'slot' is a 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    function isText(value: unknown): value is string {
      return true;
    }
    function assertText(value: unknown): asserts value is string {}
    class Test {
      slot: string | Line = new Line();
      private checked(): number {
        return isText(this.slot) ? this.slot.length : 0;
      }
      private asserted(): number {
        assertText(this.slot);
        return this.slot.length;
      }
      c = computed(() => this.checked());
      d = computed(() => this.asserted());
    }
  `,
    // A predicate in an overload signature counts as well.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    function isText(value: unknown): value is string;
    function isText(value: unknown): boolean {
      return true;
    }
    class Test {
      slot: string | Line = new Line();
      private size(): number {
        return isText(this.slot) ? this.slot.length : 0;
      }
      c = computed(() => this.size());
    }
  `,
    // An overload signature can also accept more than the implementation
    // does: 'size' gets a 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    class Test {
      line = new Line();
      private size(value: string | Line): number;
      private size(value: string): number {
        return value.length;
      }
      c = computed(() => this.size(this.line));
    }
  `,
    // An implementation that returns 'any' fits every signature: 'label'
    // returns the 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    class Test {
      line = new Line();
      private label(line: Line): string;
      private label(line: Line): any {
        return line;
      }
      c = computed(() => this.label(this.line).length);
    }
  `,
    // Conservative: so an overloaded function is not followed at all.
    `
    function format(value: string): string;
    function format(value: number): string;
    function format(value: string | number): string {
      return String(value);
    }
    const c = computed(() => format(1));
  `,
    // The type of a variable can promise what its function does not keep:
    // 'label' returns the 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    const label: (line: Line) => string = (line): any => line;
    class Test {
      line = new Line();
      c = computed(() => label(this.line).length);
    }
  `,
    // An 'any' can sit deeper in a type: 'rows' fits 'string[][]'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    class Test {
      line = new Line();
      private size(): number {
        const rows: any[][] = [[this.line]];
        const names: string[][] = rows;
        return names[0][0].length;
      }
      c = computed(() => this.size());
    }
  `,
    // A field does not always replace an accessor of a base class: 'declare'
    // adds no field, and 'Base' is another class than its type says.
    `
    let a: Signal<number>;
    class Plain {
      size = 1;
    }
    const Base: typeof Plain = class {
      size = 1;
      get total(): number {
        return a();
      }
      set total(value: number) {}
    };
    class Test extends Base {
      declare total: number;
      #read(): number {
        return this.total;
      }
      c = computed(() => this.#read());
    }
  `,
    // A key in another form names a tracked option as well: 'source' reads a
    // signal.
    `
    let a: Signal<number>;
    const KEY = 'source';
    function double(value: number): number {
      return value * 2;
    }
    const c = linkedSignal({ 'source': () => a(), computation: (value: number) => double(value) });
    const d = linkedSignal({ [KEY]: () => a(), computation: (value: number) => double(value) });
  `,
    // TypeScript takes 'value' in the default parameter value for the function
    // of the body, but that one is not in scope there, so the outer 'value'
    // runs. A function inside another function is not followed.
    `
    let a: Signal<number>;
    function value(): number {
      return a();
    }
    function compute(values: number[] = [0].map(() => value())): number {
      function value(): number {
        return 1;
      }
      return values.length;
    }
    const c = computed(() => compute());
  `,
    // A base class can also have a member with the name of a 'private'
    // method, and then 'label' of 'Base' is the one that runs.
    `
    let a: Signal<number>;
    class Plain {}
    const Base: typeof Plain = class {
      label = (): string => String(a());
    };
    class Test extends Base {
      private label(): string {
        return 'x';
      }
      c = computed(() => this.label());
    }
  `,
    // Angular calls what a getter returns, and not the getter: 'read' reads a
    // signal.
    `
    let a: Signal<number>;
    const read = (): number => a();
    function double(value: number): number {
      return value * 2;
    }
    const c = linkedSignal({ get source() { return read; }, computation: (value: number) => double(value) });
  `,
    // 'JSON.stringify()' converts what its replacer returns, here with
    // 'toJSON()' of the label.
    `
    let a: Signal<number>;
    class Label {
      toJSON(): number {
        return a();
      }
    }
    class Test {
      label = new Label();
      private dump(): string {
        return JSON.stringify(0, (key: string) => (key === '' ? [this.label] : 0));
      }
      c = computed(() => this.dump());
    }
  `,
    // An Angular decorator is recognized by its import from '@angular/core',
    // and not by its name: a local 'Input' can turn a field into an accessor.
    `
    function Input(): PropertyDecorator {
      return (target, key) => {
        Object.defineProperty(target, key, { get: () => a() });
      };
    }
    let a: Signal<number>;
    class Test {
      @Input() label = '';
      private size(): number {
        return this.label.length;
      }
      c = computed(() => this.size());
    }
  `,
    // A decorator can turn a field into an accessor.
    `
    declare const tracked: any;
    class Test {
      @tracked value = 1;
      @tracked() other = 1;
      private double(): number {
        return this.value * 2;
      }
      private triple(): number {
        return this.other * 3;
      }
      c = computed(() => this.double());
      d = computed(() => this.triple());
    }
  `,
    // A public method also runs on another object that has the shape of the
    // class, and 'total' of 'fake' is a getter.
    `
    let a: Signal<number>;
    function one(): number {
      return 1;
    }
    class Plain {
      total = 1;
      make() {
        return computed(() => one() + this.total);
      }
    }
    const fake: Plain = {
      get total(): number {
        return a();
      },
      set total(value: number) {},
      make: Plain.prototype.make,
    };
    const c = fake.make();
  `,
    // A signal read counts wherever it is: in the tracked function itself,
    // where nothing is followed then, or in a function that it calls.
    `
    class Test {
      count: Signal<number> = signal(0);
      private current(): number {
        return this.count();
      }
      private offset(): number {
        return 1;
      }
      c = computed(() => this.count() + this.offset());
      d = computed(() => this.current() + this.offset());
    }
  `,
    // Conservative: what a spread argument hands to the standard library is
    // unknown.
    `
    class Test {
      sizes = [1, 2, 3];
      private largest(): number {
        return Math.max(...this.sizes);
      }
      c = computed(() => this.largest());
    }
  `,
    // A 'this' predicate gives the members of 'this' another type, and nothing
    // checks it: 'slot' is a 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    type Texts<T> = { [K in keyof T]: string };
    class Test {
      slot: unknown = new Line();
      private isFlat(): this is Texts<Test> {
        return true;
      }
      private size(): number {
        return this.isFlat() ? this.slot.length : 0;
      }
      c = computed(() => this.size());
    }
  `,
    // A function that returns 'never' makes TypeScript narrow a type as well,
    // but 'fail' returns: 'slot' is a 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    function fail(): never {
      return undefined as never;
    }
    class Test {
      slot: string | Line = new Line();
      private size(): number {
        const slot = this.slot;
        if (typeof slot !== 'string') {
          fail();
        }
        return slot.length;
      }
      c = computed(() => this.size());
    }
  `,
    // An 'any' hides what a function hands to the standard library: 'sort()'
    // converts the object with 'valueOf()'.
    `
    let a: Signal<number>;
    const read = (): number => a();
    function sorted(): number[] {
      return [2, 1].sort((): any => ({ valueOf: read }));
    }
    const c = computed(() => sorted());
  `,
    // An 'any' takes over the type of what it is combined with, also when a
    // plain value is cast to it: 'text' is a 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    class Test {
      flag = true;
      line = new Line();
      private size(): number {
        const text: string = this.flag ? this.line : (0 as any);
        return text.length;
      }
      c = computed(() => this.size());
    }
  `,
    // 'this' of an 'accessor' field is no instance of the class around it:
    // 'total' of an 'Inner' is the getter of 'Base'.
    `
    let a: Signal<number>;
    function one(): number {
      return 1;
    }
    class Outer {
      total = 1;
      constructor() {
        class Inner extends Base {
          accessor c = computed(() => one() + this.total);
        }
      }
    }
    const Base: typeof Outer = class {
      get total(): number {
        return a();
      }
      set total(value: number) {}
    };
  `,
    // TypeScript narrows the type of a getter like that of a field, but a
    // getter can return another value every time: the second 'slot' is a
    // 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    class Test {
      flip = false;
      line = new Line();
      private get slot(): string | Line {
        this.flip = !this.flip;
        return this.flip ? 'x' : this.line;
      }
      private size(): number {
        return typeof this.slot === 'string' ? this.slot.length : 0;
      }
      c = computed(() => this.size());
    }
  `,
    // Where the standard library expects no function, it converts what it
    // gets, and 'toString' of this method reads a signal.
    `
    let a: Signal<number>;
    class Test {
      private label(): string {
        return 'x';
      }
      static {
        Test.prototype.label.toString = (): string => String(a());
      }
      private show(): string {
        return String(this.label);
      }
      c = computed(() => this.show());
    }
  `,
    // '__proto__' is the prototype of an object where no field of that name
    // is defined, and 'declare' defines none: 'join' is the method of 'Test'.
    `
    class Test {
      count: Signal<number> = signal(0);
      declare __proto__: string[];
      join(): string {
        return String(this.count());
      }
      private read(): string {
        return this.__proto__.join();
      }
      c = computed(() => this.read());
    }
  `,
    // Conservative: a type that is nested without end is taken to hold an
    // 'any' somewhere.
    `
    type Chain<T> = [T, Chain<T[]>?];
    function head(chain: Chain<number>): number {
      return chain[0];
    }
    const c = computed(() => head([1]));
  `,
    // A numeric enum takes any number, so 'kind' can be 2 and the element the
    // 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    enum Kind {
      First,
      Second,
    }
    class Test {
      n = 2;
      triple: [string, string, Line] = ['a', 'b', new Line()];
      private size(): number {
        const kind: Kind = this.n;
        return this.triple[kind].length;
      }
      c = computed(() => this.size());
    }
  `,
    // The same holds for an element of what a getter returns: the second
    // 'slot[0]' is a 'Line'.
    `
    class Line {
      qty: Signal<number> = signal(1);
      get length(): number {
        return this.qty();
      }
    }
    class Test {
      flip = false;
      line = new Line();
      private get slot(): [string | Line] {
        this.flip = !this.flip;
        return [this.flip ? 'x' : this.line];
      }
      private size(): number {
        return typeof this.slot[0] === 'string' ? this.slot[0].length : 0;
      }
      c = computed(() => this.size());
    }
  `,
  ].map((code): ValidTestCase<Options> => ({
    code: appendTypes(code),
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
  })),

  // In a file without imports and exports a function is a global, and
  // 'globalThis.read = ...' can replace it.
  {
    code: `
    function read(): number {
      return 0;
    }
    const c = computed(() => read());
  `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
  },

  // Conservative: at the top level of such a file, 'this' is the global
  // object and no instance of a class.
  {
    code: `
    const size = (): number => this.length;
    const c = computed(() => size());
  `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
  },

  // Getters that the inline analysis has to notice, with and without
  // 'followLocalCalls'. They are hidden from the docs.
  ...[
    // An element access reaches a getter as well.
    `
    const count = signal(1);
    export class Test {
      private get label(): number {
        return count();
      }
      c = computed(() => this['label']);
    }
  `,
    // A key that is not a single string literal can name the getter.
    `
    const count = signal(1);
    export class Test {
      other = 1;
      get label(): number {
        return count();
      }
      key: 'other' | 'label' = 'label';
      c = computed(() => this[this.key]);
    }
  `,
    // A member that is not declared, like one of an index signature, can be a
    // getter, too.
    `
    const count = signal(1);
    const labels: Record<string, number> = {
      get label(): number {
        return count();
      },
    };
    export const c = computed(() => labels.label);
  `,
    // 'v' is a getter on one member of the union.
    `
    const count = signal(1);
    class Getter {
      get v(): number {
        return count();
      }
    }
    class Field {
      v = 1;
    }
    export function create(x: Getter | Field) {
      return computed(() => x.v);
    }
  `,
    // A subclass can implement an abstract property as a getter.
    `
    const count = signal(1);
    export abstract class Base {
      abstract readonly label: number;
      a = computed(() => this.label);
      b = computed(() => {
        const { label } = this;
        return label;
      });
    }
    export class Impl extends Base {
      get label(): number {
        return count();
      }
    }
  `,
    // A subclass can turn a member that an interface declares into a getter,
    // like 'message' of 'Error'.
    `
    const count = signal(1);
    export class Failure extends Error {
      c = computed(() => this.message);
    }
    export class Live extends Failure {
      override get message(): string {
        return String(count());
      }
    }
  `,
  ].flatMap((code): ValidTestCase<Options>[] =>
    [false, true].map((followLocalCalls) => ({
      code: appendTypes(code),
      options: [{ followLocalCalls }],
      settings: { hideFromDocs: true },
    })),
  ),
];

const invalidBase: readonly InvalidTestCase<MessageIds, Options>[] = [
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() reads only a non-reactive variable',
    annotatedSource: `
        const value = 42;
        const c = computed(() => value * 2);
                  ~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() returns a literal',
    annotatedSource: `
        const c = computed(() => 42);
                  ~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() reads only a plain property',
    annotatedSource: `
        class Test {
          name = 'x';
          c = computed(() => this.name);
              ~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() destructures only a plain property',
    annotatedSource: `
        class Test {
          name = 'x';
          c = computed(() => {
              ~~~~~~~~~~~~~~~~
            const { name } = this;
            ~~~~~~~~~~~~~~~~~~~~~~
            return name;
            ~~~~~~~~~~~~
          });
          ~~
        }
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() reads only plain properties by element access',
    annotatedSource: `
        class Test {
          name = 'x';
          items = [1, 2, 3];
          c = computed(() => this['name'] + this.items[0]);
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls a standard library method on a non-reactive value',
    annotatedSource: `
        class Test {
          name = 'x';
          c = computed(() => this.name.toUpperCase());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls a standard library method with an inline callback',
    annotatedSource: `
        class Test {
          items = [1, 2, 3];
          c = computed(() => this.items.filter((item) => item > 1));
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() only calls a global from the standard library',
    annotatedSource: `
        const x = 1.5;
        const c = computed(() => Math.floor(x));
                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() constructs a standard library class',
    annotatedSource: `
        const c = computed(() => new Date().getFullYear());
                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() is a function expression with no signal read',
    annotatedSource: `
        const c = computed(function () {
                  ~~~~~~~~~~~~~~~~~~~~~~
          return 42;
          ~~~~~~~~~~
        });
        ~~
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'non-reactive computed() with an options argument',
    annotatedSource: `
        const c = computed(() => 1, { equal: (a, b) => a === b });
                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'linkedSignal() shorthand with no signal read',
    annotatedSource: `
        const c = linkedSignal(() => 42);
                  ~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: { primitive: 'linkedSignal' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'linkedSignal() options form where neither function is reactive',
    annotatedSource: `
        const c = linkedSignal({ source: () => 1, computation: (s) => s + 1 });
                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: { primitive: 'linkedSignal' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'effect() with no signal read',
    annotatedSource: `
        const value = 1;
        effect(() => value + 1);
        ~~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: { primitive: 'effect' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'effect() that only logs a non-reactive value',
    annotatedSource: `
        effect(() => {
        ~~~~~~~~~~~~~~
          console.log('side effect');
          ~~~~~~~~~~~~~~~~~~~~~~~~~~~
        });
        ~~
      `,
    messageId,
    data: { primitive: 'effect' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'afterRenderEffect() shorthand with no signal read',
    annotatedSource: `
        afterRenderEffect(() => 42);
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: { primitive: 'afterRenderEffect' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'afterRenderEffect() phases form with no signal read',
    annotatedSource: `
        afterRenderEffect({
        ~~~~~~~~~~~~~~~~~~~
          earlyRead: () => 1,
          ~~~~~~~~~~~~~~~~~~~
          write: (value) => value + 1,
          ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        });
        ~~
      `,
    messageId,
    data: { primitive: 'afterRenderEffect' },
  }),
  {
    ...convertAnnotatedSourceToFailureCase<MessageIds, Options>({
      description:
        'resource() with static params when checkResources is enabled',
      annotatedSource: `
        const r = resource({ params: () => 1, loader: () => null });
                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
      messageId,
      data: { primitive: 'resource' },
    }),
    options: [{ checkResources: true }],
  },
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() calls a local helper that reads no signal',
    annotatedSource: `
        function helper(): number {
          return 1;
        }
        const c = computed(() => helper());
                  ~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    options: [{ followLocalCalls: true }],
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() calls an exported function that reads no signal',
    annotatedSource: `
        export function helper(): number {
          return 1;
        }
        const c = computed(() => helper());
                  ~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() is passed a local function that reads no signal',
    annotatedSource: `
        function compute(): number {
          return 1;
        }
        const c = computed(compute);
                  ~~~~~~~~~~~~~~~~~
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls a private method that only calls the standard library',
    annotatedSource: `
        class Test {
          name = 'x';
          private label(): string {
            return this.name.toUpperCase();
          }
          c = computed(() => this.label());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() calls a private method that returns an object',
    annotatedSource: `
        class Test {
          title = 'x';
          private buildVm() {
            return { title: this.title, length: this.title.length };
          }
          vm = computed(() => this.buildVm());
               ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() calls a #private method that reads no signal',
    annotatedSource: `
        class Test {
          name = 'x';
          #label(): string {
            return this.name.trim();
          }
          c = computed(() => this.#label());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() reads a private getter that reads no signal',
    annotatedSource: `
        class Test {
          name = 'x';
          private get label(): string {
            return this.name.toUpperCase();
          }
          c = computed(() => this.label);
              ~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() reads a #private getter that reads no signal',
    annotatedSource: `
        class Test {
          name = 'x';
          get #label(): string {
            return this.name;
          }
          c = computed(() => this.#label);
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() reads a private getter that has a setter',
    annotatedSource: `
        class Test {
          name = 'x';
          private get label(): string {
            return this.name;
          }
          private set label(value: string) {
            this.name = value;
          }
          rename(): void {
            this.label = 'y';
          }
          c = computed(() => this.label);
              ~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() calls a private static method',
    annotatedSource: `
        class Test {
          private static format(value: number): string {
            return value.toFixed(2);
          }
          c = computed(() => Test.format(1));
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls a function with primitive parameters of every kind',
    annotatedSource: `
        enum Mode {
          On,
          Off,
        }
        function describe(
          flag: boolean,
          size: bigint,
          mode: Mode,
          key: symbol,
          label: string | null,
          count?: number,
        ): string {
          return [flag, size, mode, key.description, label, count].join();
        }
        const c = computed(() => describe(true, 1n, Mode.On, Symbol.iterator, null));
                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() calls a const arrow function that reads no signal',
    annotatedSource: `
        const format = (value: number) => value.toFixed(2);
        const c = computed(() => format(1));
                  ~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() passes a private method to a standard library call',
    annotatedSource: `
        class Test {
          items = [1, 2, 3];
          private double(value: number): number {
            return value * 2;
          }
          c = computed(() => this.items.map(this.double));
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() calls a chain of local functions',
    annotatedSource: `
        function f1(): number { return f2(); }
        function f2(): number { return f3(); }
        function f3(): number { return f4(); }
        function f4(): number { return f5(); }
        function f5(): number { return f6(); }
        function f6(): number { return 1; }
        const c = computed(() => f1());
                  ~~~~~~~~~~~~~~~~~~~~
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() calls a private method that is declared after it',
    annotatedSource: `
        class Test {
          c = computed(() => this.label());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          name = 'x';
          private label(): string {
            return this.name;
          }
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() returns the result of a helper with a declared return type',
    annotatedSource: `
        interface Vm {
          readonly title: string;
        }
        function defaults(): Vm {
          return { title: 'x' };
        }
        class Test {
          title = 'x';
          private buildVm(): Vm {
            return { title: this.title };
          }
          private get vm(): Vm {
            return { title: this.title };
          }
          a = computed(() => this.buildVm());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => { return this.buildVm(); });
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
          c = computed(() => this.vm);
              #######################
          d = computed(defaults);
              %%%%%%%%%%%%%%%%%%
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'computed' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
      { char: '#', messageId, data: { primitive: 'computed' } },
      { char: '%', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'effect() calls a helper and discards its result',
    annotatedSource: `
        interface Vm {
          readonly title: string;
        }
        class Test {
          title = 'x';
          private setup(): Vm {
            return { title: this.title };
          }
          private init(): void {
            this.setup();
          }
          a = effect(() => { this.setup(); });
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = effect(() => this.init());
              ^^^^^^^^^^^^^^^^^^^^^^^^^
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'effect' } },
      { char: '^', messageId, data: { primitive: 'effect' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls helpers that take and return arrays and tuples of primitives',
    annotatedSource: `
        class Test {
          names = ['a', 'b'];
          sizes = [1, 2, 3];
          private tags(): string[] {
            return this.names.map((name) => name.toUpperCase());
          }
          private total(sizes: readonly number[]): number {
            return sizes.reduce((sum, size) => sum + size, 0);
          }
          private bounds(): [number, number] | undefined {
            return this.sizes.length ? [this.sizes[0], this.sizes.length] : undefined;
          }
          private range(): [number, number] {
            return [0, this.sizes.length];
          }
          a = computed(() => this.tags().join(', '));
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => this.total(this.sizes));
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
          c = computed(() => this.bounds()?.[0]);
              ##################################
          d = computed(() => this.range().join('-'));
              %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'computed' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
      { char: '#', messageId, data: { primitive: 'computed' } },
      { char: '%', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'effect() calls a private method that returns early in a callback',
    annotatedSource: `
        class Test {
          names = ['a', ''];
          private log(name: string): void {
            if (!name) {
              return;
            }
            console.log(name);
          }
          e = effect(() => this.names.forEach((name) => this.log(name)));
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'effect' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() and effect() pass on a local function or a private method without calling it',
    annotatedSource: `
        function double(value: number): number {
          return value + value;
        }
        class Test {
          private tick(): void {
            console.log('tick');
          }
          private build(): number {
            return 1;
          }
          a = effect(() => { setTimeout(this.tick, 0); });
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => [1, 2].map(double));
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
          c = computed(this.build);
              ####################
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'effect' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
      { char: '#', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls a private method that reads a private getter',
    annotatedSource: `
        class Test {
          name = 'x';
          private get label(): string {
            return this.name.trim();
          }
          private shout(): string {
            return this.label.toUpperCase();
          }
          c = computed(() => this.shout());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls a function that uses a primitive and an enum from outside it',
    annotatedSource: `
        const TAX = 0.2;
        enum Mode {
          Net,
          Gross,
        }
        function price(net: number, mode: Mode): number {
          return mode === Mode.Gross ? net * (1 + TAX) : net;
        }
        const c = computed(() => price(1, Mode.Net));
                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls private methods that read fields of the class and of its constructor',
    annotatedSource: `
        class Test {
          prefix = 'x';
          pair: [number, number] = [1, 2];
          names = ['a', 'b'];
          constructor(private readonly sizes: number[]) {}
          private first(): number {
            return this.sizes[0] + this.pair[1];
          }
          private label(): string {
            return this.prefix[0] + this.sizes.length;
          }
          private count(): number {
            const rows = this.names.map((name) => {
              return { name };
            });
            return rows.length;
          }
          a = computed(() => this.first());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => this.label());
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
          c = computed(() => this.count() + 1);
              ################################
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'computed' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
      { char: '#', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls private methods that call a private static method and read the window',
    annotatedSource: `
        class Test {
          private static twice(value: number): number {
            return value * 2;
          }
          private double(): number {
            return Test.twice(1);
          }
          private width(): number {
            return window.innerWidth;
          }
          a = computed(() => this.double());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => this.width());
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'computed' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls a private method that uses an enum from another file',
    annotatedSource: `
        import { Unit } from './helpers';
        class Test {
          unit = Unit.Px;
          private isPx(): boolean {
            return this.unit === Unit.Px;
          }
          c = computed(() => this.isPx());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  {
    ...convertAnnotatedSourceToFailureCase<MessageIds, Options>({
      description:
        'computed() calls a long chain of local functions that return deep expressions',
      annotatedSource: `
        ${Array.from(
          { length: 48 },
          (_, i) =>
            `function f${i}(): boolean { return ${'!'.repeat(200)}f${i + 1}(); }`,
        ).join('\n')}
        function f48(): boolean { return true; }
        const c = computed(() => f0());
                  ~~~~~~~~~~~~~~~~~~~~
      `,
      options: [{ followLocalCalls: true }],
      messageId,
      data: { primitive: 'computed' },
    }),
    settings: { hideFromDocs: true },
  },
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls a private method that formats a number with options',
    annotatedSource: `
        class Test {
          price = 1;
          private label(): string {
            return this.price.toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' });
          }
          c = computed(() => this.label());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() passes objects on without reading a property of them',
    annotatedSource: `
        interface Item {
          readonly id: number;
        }
        function count(items: readonly Item[]): number {
          return items.length;
        }
        class Test {
          items: Item[] = [];
          private first(): Item | undefined {
            return this.items[0];
          }
          a = computed(() => count(this.items));
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => this.first() !== undefined);
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        }
      `,
    options: [{ followLocalCalls: true }],
    messages: [
      { char: '~', messageId, data: { primitive: 'computed' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'linkedSignal() options refer to a local function',
    annotatedSource: `
        function initial(): number {
          return 1;
        }
        const c = linkedSignal({ source: initial, computation: (value: number) => value * 2 });
                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'linkedSignal' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls private methods that loop over, spread and destructure arrays and strings',
    annotatedSource: `
        interface Item {
          readonly id: number;
        }
        class Test {
          name = 'x';
          sizes = [1, 2, 3];
          items: Item[] = [];
          private total(): number {
            let total = 0;
            for (const size of this.sizes) {
              total += size;
            }
            for (const item of this.items) {
              total++;
            }
            return total;
          }
          private letters(): string[] {
            return [...this.name];
          }
          private first(): number {
            const [first] = this.sizes;
            return first;
          }
          a = computed(() => this.total());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => this.letters());
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
          c = computed(() => this.first());
              ############################
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'computed' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
      { char: '#', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'computed() calls private methods that format plain values',
    annotatedSource: `
        class Test {
          name = 'x';
          count = 1;
          price: number | string = 1;
          private label(): string {
            return \`\${this.name}: \${-this.count}\`;
          }
          private summary(): string {
            let text = this.name;
            text += this.count > 1 ? 's' : '';
            return text;
          }
          private rounded(): string {
            return (this.price as number).toFixed(2);
          }
          a = computed(() => this.label());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => this.summary());
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
          c = computed(() => this.rounded());
              ##############################
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'computed' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
      { char: '#', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls private methods that compare and assign objects without converting them',
    annotatedSource: `
        interface Item {
          readonly id: number;
        }
        class Test {
          item?: Item;
          fallback?: Item;
          private isEmpty(): boolean {
            return !this.item || this.fallback == null || undefined != this.item;
          }
          private isSame(): boolean {
            return this.item === this.fallback;
          }
          private pick(): Item | undefined {
            this.item ??= this.fallback;
            this.item ||= this.fallback;
            this.item &&= this.fallback;
            return this.item;
          }
          a = computed(() => this.isEmpty());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => this.isSame());
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
          c = computed(() => this.pick());
              ###########################
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'computed' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
      { char: '#', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() calls a private method that reads a field with an Angular decorator',
    annotatedSource: `
        import { Input, ViewChild as Query } from '@angular/core';
        class Test {
          @Input() items: number[] = [];
          @Query('list') list: number[] = [];
          private size(): number {
            return this.items.length + this.list.length;
          }
          c = computed(() => this.size());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'computed' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'computed() contexts pass the same local function to the standard library',
    annotatedSource: `
        const double = (value: number) => value * 2;
        class Test {
          sizes = [1, 2, 3];
          a = computed(() => this.sizes.map(double));
              ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          b = computed(() => [4].map(double));
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messages: [
      { char: '~', messageId, data: { primitive: 'computed' } },
      { char: '^', messageId, data: { primitive: 'computed' } },
    ],
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description: 'effect() calls a private method that adds a listener',
    annotatedSource: `
        class Test {
          width = 0;
          private watch(): void {
            window.addEventListener('resize', () => {
              this.width = window.innerWidth;
            });
          }
          e = effect(() => this.watch());
              ~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'effect' },
  }),
  convertAnnotatedSourceToFailureCase<MessageIds, Options>({
    description:
      'effect() in a constructor reads a field and calls a local function',
    annotatedSource: `
        function describe(total: number): string {
          return 'Total: ' + total;
        }
        class Test {
          total = 1;
          constructor() {
            effect(() => console.log(describe(this.total)));
            ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
          }
        }
      `,
    options: [{ followLocalCalls: true }],
    settings: { hideFromDocs: true },
    messageId,
    data: { primitive: 'effect' },
  }),
];

export const invalid: readonly InvalidTestCase<MessageIds, Options>[] =
  invalidBase.map((test) => ({
    ...test,
    code: appendTypes(test.code),
  }));

function appendTypes(code: string): string {
  // Exclude the types from the generated docs because they
  // are standard Angular types and only need to be defined
  // so that the type symbols in the tests are correct.
  /* istanbul ignore next */
  if (process.env.GENERATING_RULE_DOCS === '1') {
    return code;
  }

  // Put the given code on the same line as the import so that the tests don't have
  // to adjust the line numbers to account for the code that we insert at the start.
  return (
    'import { afterRenderEffect, computed, effect, InputSignal, linkedSignal, ModelSignal, resource, signal, Signal, untracked } from "@angular/core";' +
    code
  );
}
