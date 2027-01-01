import { convertAnnotatedSourceToFailureCase } from '@angular-eslint/test-utils';
import type {
  InvalidTestCase,
  ValidTestCase,
} from '@typescript-eslint/rule-tester';
import type {
  MessageIds,
  Options,
} from '../../../src/rules/use-pipe-transform-interface';

const messageId: MessageIds = 'usePipeTransformInterface';

export const valid: readonly (string | ValidTestCase<Options>)[] = [
  `
    @Component({ template: 'test' })
    class Test {}
    `,
  `
    @Pipe({ name: 'test' })
    class Test implements PipeTransform {
      transform(value: string) {}
    }
    `,
  `
    @OtherDecorator() @Pipe({ name: 'test' })
    class Test implements PipeTransform {
      transform(value: string) {}
    }
    `,
  `
    @Pipe({ name: 'test' })
    class Test implements ng.PipeTransform {
      transform(value: string) {}
    }
    `,
];

export const invalid: readonly InvalidTestCase<MessageIds, Options>[] = [
  convertAnnotatedSourceToFailureCase({
    description: 'should fail if a `Pipe` has no interface implemented',
    annotatedSource: `
        @Pipe({ name: 'test' })
        class Test {
              ~~~~
          transform(value: string) {}
        }
      `,
    messageId,
    annotatedOutput: `import { PipeTransform } from '@angular/core';

        @Pipe({ name: 'test' })
        class Test implements PipeTransform {
              ~~~~
          transform(value: string) {}
        }
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail if a `Pipe` implements an interface, but not the `PipeTransform`',
    annotatedSource: `
        import { HttpClient } from '@angular/common/http';
        import type { PipeTransform } from '@angular/core';
        import { Component,
          Pipe,
          Directive } from '@angular/core';

        @Pipe({ name: 'test' })
        class Test implements AnInterface {
              ~~~~
          transform(value: string) {}
        }
      `,
    messageId,
    annotatedOutput: `
        import { HttpClient } from '@angular/common/http';
        import type { PipeTransform } from '@angular/core';
        import { Component,
          Pipe,
          Directive } from '@angular/core';

        @Pipe({ name: 'test' })
        class Test implements AnInterface, PipeTransform {
              ~~~~
          transform(value: string) {}
        }
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail if a `Pipe` implements interfaces, but not the `PipeTransform`',
    annotatedSource: `
        import type { OnInit } from '@angular/core';

        @OtherDecorator() @Pipe({ name: 'test' })
        class Test implements AnInterface, AnotherInterface {
              ~~~~
          transform(value: string) {}
        }
      `,
    messageId,
    annotatedOutput: `
        import type { OnInit, PipeTransform } from '@angular/core';

        @OtherDecorator() @Pipe({ name: 'test' })
        class Test implements AnInterface, AnotherInterface, PipeTransform {
              ~~~~
          transform(value: string) {}
        }
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail if a `Pipe` with generic type parameters has no interface implemented',
    annotatedSource: `
        @Pipe({ name: 'test' })
        class Test<T> {
              ~~~~
          transform(value: T): T {}
        }
      `,
    messageId,
    annotatedOutput: `import { PipeTransform } from '@angular/core';

        @Pipe({ name: 'test' })
        class Test<T> implements PipeTransform {
              ~~~~
          transform(value: T): T {}
        }
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail if a `Pipe` with multiple generic type parameters has no interface implemented',
    annotatedSource: `
        @Pipe({ name: 'test' })
        class Test<T, U extends SomeType> {
              ~~~~
          transform(value: T): U {}
        }
      `,
    messageId,
    annotatedOutput: `import { PipeTransform } from '@angular/core';

        @Pipe({ name: 'test' })
        class Test<T, U extends SomeType> implements PipeTransform {
              ~~~~
          transform(value: T): U {}
        }
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail if a `Pipe` that extends a class with type arguments has no interface implemented',
    annotatedSource: `
        @Pipe({ name: 'test' })
        class Test extends Base<string> {
              ~~~~
          transform(value: string) {}
        }
      `,
    messageId,
    annotatedOutput: `import { PipeTransform } from '@angular/core';

        @Pipe({ name: 'test' })
        class Test extends Base<string> implements PipeTransform {
              ~~~~
          transform(value: string) {}
        }
      `,
  }),
];
