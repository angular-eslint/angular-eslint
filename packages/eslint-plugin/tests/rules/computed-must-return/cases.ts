import { convertAnnotatedSourceToFailureCase } from '@angular-eslint/test-utils';
import type {
  InvalidTestCase,
  ValidTestCase,
} from '@typescript-eslint/rule-tester';
import type {
  MessageIds,
  Options,
} from '../../../src/rules/computed-must-return';

const messageId: MessageIds = 'computedMissingReturn';

export const valid: readonly (string | ValidTestCase<Options>)[] = [
  `const computed = 2;`,
  `class computed {}`,
  `const x = computed;`,
  {
    name: 'should not flag computed with no body, because Typescript will flag it',
    code: 'computed()',
  },
  `class Test {
    computed = 2;
  }`,
  `class Test {
    computed() {};
  }`,
  `class Test {
    x = computed(() => y());
  }`,
  `function computedFactory() {
    return computed(() => {
      return 2;
    });
  }`,
  `computed(() => {
    return 2;
  });`,
  `computed(function() {
    return 2;
  });`,
  `computed(() => {
    return () => {};
  });`,
  `computed(() => {
    return undefined;
  });`,
  `Test.computed(() => {});`,
  `instance.computed(() => {});`,
  `effect(() => {});`,
  {
    name: 'should not flag computed arrow function that has at least one return statement with value',
    code: `computed(() => {
      if (condition()) {
        return;
      }
      
      return 2;
    })`,
  },
  {
    name: 'should not flag computed function that has at least one return statement with value',
    code: `computed(() => {
      if (condition()) {
        return;
      }
      
      return 2;
    })`,
  },
  {
    name: 'should not flag a computed that only throws, because it never finishes without a value',
    code: `computed(() => {
      throw new Error('not available');
    })`,
  },
  {
    name: 'should not flag a computed whose if and else both throw',
    code: `computed(() => {
      if (condition()) {
        throw new Error('first');
      } else {
        throw new Error('second');
      }
    })`,
  },
  {
    name: 'should not flag a computed that returns a value on one path and runs off the end on another, because noImplicitReturns in TypeScript flags it',
    code: `computed(() => {
      if (condition()) return 2;
    })`,
  },
  {
    name: 'should not flag a computed whose switch throws from every case and from default',
    code: `computed(() => {
      switch (kind()) {
        case 'a':
          throw new Error('first');
        default:
          throw new Error('second');
      }
    })`,
  },
  {
    name: 'should not flag a computed whose try throws and has a finally block but no catch',
    code: `computed(() => {
      try {
        throw new Error('not available');
      } finally {
        cleanup();
      }
    })`,
  },
  {
    name: 'should not flag a computed whose empty return is overridden by a finally block that throws',
    code: `computed(() => {
      try {
        return;
      } finally {
        throw new Error('not available');
      }
    })`,
  },
  {
    name: 'should not flag a computed with an endless while loop',
    code: `computed(() => {
      while (true) {
        y();
      }
    })`,
  },
  {
    name: 'should not flag a computed whose empty return is unreachable',
    code: `computed(() => {
      throw new Error('not available');
      return;
    })`,
  },
  {
    name: 'should not flag a computed that returns a value after a nested function declaration',
    code: `computed(() => {
      function nested() {
        return 1;
      }

      return nested() + 1;
    })`,
  },
  {
    name: 'should not flag a computed that throws after declaring a nested function without a return',
    code: `computed(() => {
      const nested = () => {
        y();
      };
      throw new Error('not available');
    })`,
  },
];

export const invalid: readonly InvalidTestCase<MessageIds, Options>[] = [
  convertAnnotatedSourceToFailureCase({
    description: `should fail when computed body is empty`,
    annotatedSource: `
      computed(() => {});
      ~~~~~~~~~~~~~~~~~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should fail when computed arrow does not return anything`,
    annotatedSource: `
      computed(() => {
      ~~~~~~~~~~~~~~~~
        y();
        ~~~~
      });
      ~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should fail when computed function does not return anything`,
    annotatedSource: `
      computed(function() {
      ~~~~~~~~~~~~~~~~~~~~~
        y();
        ~~~
      });
      ~~
    `,
    messageId,
  }),

  convertAnnotatedSourceToFailureCase({
    description: `should fail when computed arrow only has an empty return`,
    annotatedSource: `
      computed(() => {
      ~~~~~~~~~~~~~~~~
        return;
        ~~~~~~~
      });
      ~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should fail when computed function only has an empty return`,
    annotatedSource: `
      computed(function() {
      ~~~~~~~~~~~~~~~~~~~~~
        return;
        ~~~~~~~
      });
      ~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should fail when computed does not return anything (part of the class)`,
    annotatedSource: `
      class Test {
        x = computed(() => {
            ~~~~~~~~~~~~~~~~
          y();
          ~~~
        });
        ~~
      }
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should work correctly for a computed function with options argument`,
    annotatedSource: `
      computed(() => {}, { equal: (a, b) => {} });
      ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should not be distracted by nested returns`,
    annotatedSource: `
      computed(() => {
      ~~~~~~~~~~~~~~~~
        const nested = () => {
        ~~~~~~~~~~~~~~~~~~~~~~
          return 2;
          ~~~~~~~~~
        }
        ~
      });
      ~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should not be distracted by the return of a nested function declaration`,
    annotatedSource: `
      computed(() => {
      ~~~~~~~~~~~~~~~~
        function nested() {
        ~~~~~~~~~~~~~~~~~~~
          return 2;
          ~~~~~~~~~
        }
        ~
        nested();
        ~~~~~~~~~
      });
      ~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should not be distracted by nested throws`,
    annotatedSource: `
      computed(() => {
      ~~~~~~~~~~~~~~~~
        const nested = () => {
        ~~~~~~~~~~~~~~~~~~~~~~
          throw new Error('not available');
          ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
        ~
      });
      ~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should fail for the inner computed only when the outer one throws`,
    annotatedSource: `
      computed(() => {
        const inner = computed(() => {});
                      ~~~~~~~~~~~~~~~~~~
        throw new Error('not available');
      });
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should fail when computed throws on one path and runs off the end on the other`,
    annotatedSource: `
      computed(() => {
      ~~~~~~~~~~~~~~~~
        if (!condition()) {
        ~~~~~~~~~~~~~~~~~~~
          throw new Error('not available');
          ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        }
        ~
        y();
        ~~~~
      });
      ~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: `should fail when computed throws on one path and has an empty return on the other`,
    annotatedSource: `
      computed(() => {
      ~~~~~~~~~~~~~~~~
        if (condition()) {
        ~~~~~~~~~~~~~~~~~~
          return;
          ~~~~~~~
        }
        ~
        throw new Error('not available');
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      });
      ~~
    `,
    messageId,
  }),
];
