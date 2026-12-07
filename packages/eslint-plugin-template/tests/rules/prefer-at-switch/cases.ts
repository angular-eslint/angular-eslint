import { convertAnnotatedSourceToFailureCase } from '@angular-eslint/test-utils';
import type {
  InvalidTestCase,
  ValidTestCase,
} from '@typescript-eslint/rule-tester';
import type { MessageIds, Options } from '../../../src/rules/prefer-at-switch';

const messageId: MessageIds = 'preferAtSwitch';

export const valid: readonly (string | ValidTestCase<Options>)[] = [
  // A lone `@if`.
  `@if (a === 1) { one }`,
  // Fewer branches than `minimumCases`, which is 3 by default.
  `@if (a === 1) { one } @else if (a === 2) { two }`,
  `@if (a === 1) { one } @else if (a === 2) { two } @else { other }`,
  `@if (a === 1 || a === 2) { low } @else if (a === 3 || a === 4) { high }`,
  // A `@switch`.
  `
    @switch (a) {
      @case (1) { one }
      @case (2) { two }
      @case (3) { three }
    }
  `,
  // The branches do not compare the same expression.
  `@if (a === 1) { one } @else if (a === 2) { two } @else if (b === 3) { three }`,
  `@if (a.b === 1) { one } @else if (a.b === 2) { two } @else if (a.c === 3) { three }`,
  `@if (a.b === 1) { one } @else if (a.b === 2) { two } @else if (a?.b === 3) { three }`,
  `@if (a() === 1) { one } @else if (a() === 2) { two } @else if (a(b) === 3) { three }`,
  // There is no telling which side of the comparisons is the value.
  `@if (a === b) { one } @else if (b === a) { two } @else if (a === b) { three }`,
  `@if (a === b) { one } @else if (b === c) { two } @else if (c === a) { three }`,
  // A branch tests something else.
  `@if (a === 1) { one } @else if (a === 2) { two } @else if (b) { three }`,
  `@if (a === 1) { one } @else if (a === 2) { two } @else if (a > 2) { more }`,
  `@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3 && b) { three }`,
  `@if (a === 1) { one } @else if (a === 2) { two } @else if (!(a === 3)) { other }`,
  // `@case` compares with `===`.
  `@if (a == 1) { one } @else if (a == 2) { two } @else if (a == 3) { three }`,
  // A `@case` cannot declare an alias.
  `@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3; as b) { three }`,
  // Only the last condition can be negated.
  `@if (a !== 1) { other } @else if (a === 2) { two } @else if (a === 3) { three }`,
  // A negated condition names the values that are not shown, so its
  // comparisons have to be joined by `&&`.
  `@if (a === 1) { one } @else if (a === 2) { two } @else if (a !== 3 || a !== 4) { other }`,
  // Separate `@if` blocks are not a chain.
  `
    @if (a === 1) { one }
    @if (a === 2) { two }
    @if (a === 3) { three }
  `,
  {
    code: `@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }`,
    options: [{ minimumCases: 4 }],
  },
  {
    code: `@if (a === 'x') { x } @else { other }`,
    options: [{ minimumCases: 2 }],
  },
  // A lone `@if` is never reported.
  {
    code: `@if (a === 'x') { x }`,
    options: [{ minimumCases: 1 }],
  },
  // A single branch that does not compare to a string
  // literal is a yes-or-no question, not a choice of states.
  {
    code: `@if (items.length === 0) { empty } @else { list }`,
    options: [{ minimumCases: 1 }],
  },
  {
    code: `@if (a !== null) { value } @else { nothing }`,
    options: [{ minimumCases: 1 }],
  },
  {
    code: `@if (a === true) { yes } @else { no }`,
    options: [{ minimumCases: 1 }],
  },
  {
    code: `@if (a === b) { same } @else { different }`,
    options: [{ minimumCases: 1 }],
  },
  {
    code: `@if (a === 'x' || a === 1) { one } @else { other }`,
    options: [{ minimumCases: 1 }],
  },
  {
    code: `@if (a === \`x\${b}\`) { one } @else { other }`,
    options: [{ minimumCases: 1 }],
  },
  // With `suppressParseErrors`, the parser hands over what it could recover
  // from a template that does not compile.
  {
    code: `@if {}`,
    languageOptions: { parserOptions: { suppressParseErrors: true } },
    settings: { hideFromDocs: true },
  },
  {
    // The parser drops an `@if` branch that has no condition
    // and keeps the branches that come after it.
    code: `@if {} @else if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }`,
    languageOptions: { parserOptions: { suppressParseErrors: true } },
    settings: { hideFromDocs: true },
  },
  {
    // It drops an `@else if` branch that has no condition as well.
    code: `@if (a === 0) { zero } @else if {} @else if (a === 2) { two } @else if (a === 3) { three }`,
    languageOptions: { parserOptions: { suppressParseErrors: true } },
    settings: { hideFromDocs: true },
  },
  {
    code: `@if (a === 0) { zero } @else if (a === 1) { one } @else if (a === 2) { two } @else if {}`,
    languageOptions: { parserOptions: { suppressParseErrors: true } },
    settings: { hideFromDocs: true },
  },
  {
    // A condition that is not complete.
    code: `@if (a ===) { zero } @else if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }`,
    languageOptions: { parserOptions: { suppressParseErrors: true } },
    settings: { hideFromDocs: true },
  },
  {
    // The parser drops a parameter that it does not know.
    code: `@if (a === 0) { zero } @else if (a === 1; foo) { one } @else if (a === 2) { two }`,
    languageOptions: { parserOptions: { suppressParseErrors: true } },
    settings: { hideFromDocs: true },
  },
  {
    code: `@if (a === 0) { zero } @else if (a === 1) { one } @else if (a === 2) { two } @else (x) { other }`,
    languageOptions: { parserOptions: { suppressParseErrors: true } },
    settings: { hideFromDocs: true },
  },
  {
    // `flag` reads the `@let` declaration, `this.flag` the component.
    code: `
      @let flag = 1;
      @if (flag === 1) { one } @else if (this.flag === 2) { two } @else if (flag === 3) { three }
    `,
    settings: { hideFromDocs: true },
  },
  {
    code: `@if ('a' === 'b') { one } @else if ('a' === 'c') { two } @else if ('a' === 'd') { three }`,
    settings: { hideFromDocs: true },
  },
  {
    code: `@if (-a === 1) { one } @else if (-a === 2) { two } @else if (+a === 3) { three }`,
    settings: { hideFromDocs: true },
  },
  {
    // A literal with a sign is a value too, not the expression of a `@switch`.
    code: `@if (a === -1) { one } @else if (b === -1) { two } @else if (c === -1) { three }`,
    settings: { hideFromDocs: true },
  },
];

const MANY_COMMENTS = Array.from(
  { length: 40 },
  (_, index) => `<!-- ${index} -->`,
).join(' ');

export const invalid: readonly InvalidTestCase<MessageIds, Options>[] = [
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when three branches compare the same expression to different values',
    annotatedSource: `
      @if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should turn the `@else` into the `@default`',
    annotatedSource: `
      @if (status === 'loading') {
      ~~~~
        <app-spinner />
      } @else if (status === 'failed') {
        <app-error />
      } @else if (status === 'empty') {
        <p>Nothing here</p>
      } @else {
        <app-list />
      }
    `,
    messageId,
    annotatedOutput: `
      @switch (status) {
      @case ('loading') {
      
        <app-spinner />
      }
      @case ('failed') {
        <app-error />
      }
      @case ('empty') {
        <p>Nothing here</p>
      }
      @default {
        <app-list />
      }
      }
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should fail when the value is on the left of a comparison',
    annotatedSource: `
      @if (1 === a) { one } @else if (a === 2) { two } @else if (3 === a) { three }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should fail when the values are not literals',
    annotatedSource: `
      @if (item.status === Status.Active) { active } @else if (item.status === Status.Paused) { paused } @else if (item.status === fallback()) { fallback }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (item.status) { @case (Status.Active) { active } @case (Status.Paused) { paused } @case (fallback()) { fallback } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when the values are not literals and on either side',
    annotatedSource: `
      @if (a === b) { one } @else if (c === a) { two } @else if (a === d) { three }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case (b) { one } @case (c) { two } @case (d) { three } }
      
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when only some sides that read an optional chain are in parentheses',
    annotatedSource: `
      @if (a?.b === 1) { one } @else if ((a?.b) === 2) { two } @else if (a?.b === 3) { three }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a?.b) { @case (1) { one } @case (2) { two } @case (3) { three } }
      
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should fail in time when many comments follow the `@if`',
    annotatedSource: `
      @if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }
      ~~~~
      ${MANY_COMMENTS} <p>after</p>
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } }
      
      ${MANY_COMMENTS} <p>after</p>
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should fail when the expression is a signal read',
    annotatedSource: `
      @if (view() === 'days') { days } @else if (view() === 'months') { months } @else if (view() === 'years') { years }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (view()) { @case ('days') { days } @case ('months') { months } @case ('years') { years } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fix when the expression is a call, which the `@switch` makes once instead of once for every condition',
    annotatedSource: `
      @if (getStatus(item) === 'active') { active } @else if (getStatus(item) === 'paused') { paused } @else if (getStatus(item) === 'closed') { closed }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (getStatus(item)) { @case ('active') { active } @case ('paused') { paused } @case ('closed') { closed } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when the expression uses a pipe, because the `@switch` would run the pipe once instead of once for every condition',
    annotatedSource: `
      @if ((value | async) === 1) { one } @else if ((value | async) === 2) { two } @else if ((value | async) === 3) { three }
      ~~~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should not fix when a pipe is a part of the expression',
    annotatedSource: `
      @if ((user | async)?.role === 'admin') { admin } @else if ((user | async)?.role === 'editor') { editor } @else if ((user | async)?.role === 'viewer') { viewer }
      ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should fix when only a value uses a pipe',
    annotatedSource: `
      @if (a === (b | async)) { one } @else if (a === 2) { two } @else if (a === 3) { three }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case (b | async) { one } @case (2) { two } @case (3) { three } }
      
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should write consecutive `@case`s for values that share a branch',
    annotatedSource: `
      @if (role === 'admin') { admin } @else if (role === 'editor' || role === 'reviewer') { editor } @else if (role === 'viewer') { viewer } @else { guest }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (role) { @case ('admin') { admin } @case ('editor') @case ('reviewer') { editor } @case ('viewer') { viewer } @default { guest } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should write each consecutive `@case` on its own line when the `@if` spans several lines',
    annotatedSource: `
      <section>
        @if (role === 'admin') {
        ~~~~
          <app-admin-dashboard />
        } @else if (
          role === 'editor' ||
          role === 'reviewer' ||
          role === 'author'
        ) {
          <app-editor-dashboard>
            <p>Welcome back</p>
          </app-editor-dashboard>
        } @else if (role === 'viewer') {
          <app-viewer-dashboard />
        }
      </section>
    `,
    messageId,
    annotatedOutput: `
      <section>
        @switch (role) {
        @case ('admin') {
        
          <app-admin-dashboard />
        }
        @case ('editor')
        @case ('reviewer')
        @case ('author') {
          <app-editor-dashboard>
            <p>Welcome back</p>
          </app-editor-dashboard>
        }
        @case ('viewer') {
          <app-viewer-dashboard />
        }
        }
      </section>
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should turn the `@else` of a negated last condition into the `@case`',
    annotatedSource: `
      @if (a === 1) { one } @else if (a === 2) { two } @else if (a !== 3) { other } @else { three }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } @default { other } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should write consecutive `@case`s for the values of a negated last condition',
    annotatedSource: `
      @if (a === 1) { one } @else if (a === 2) { two } @else if (a !== 3 && 4 !== a) { other } @else { three or four }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case (1) { one } @case (2) { two } @case (3) @case (4) { three or four } @default { other } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix a negated last condition without an `@else`, because nothing is shown for its value',
    annotatedSource: `
      @if (a === 1) { one } @else if (a === 2) { two } @else if (a !== 3) { other }
      ~~~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a negated last condition repeats a value of an earlier branch, because its `@case` would never be reached',
    annotatedSource: `
      @if (a === 1 || a === 2) { low } @else if (a !== 3 && a !== 1) { other } @else { three }
      ~~~~
    `,
    messageId,
    options: [{ minimumCases: 2 }],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a negated last condition repeats a string of an earlier branch in other quotes',
    annotatedSource: `
      @if (a === 'x' || a === 'y') { low } @else if (a !== 'z' && a !== \`x\`) { other } @else { z }
      ~~~~
    `,
    messageId,
    options: [{ minimumCases: 2 }],
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should keep a value that two branches compare to, because a `@switch` shows the first `@case` that matches as well',
    annotatedSource: `
      @if (a === 'x') { first } @else if (a === 'x') { second } @else if (a === 'y') { third } @else { other }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case ('x') { first } @case ('x') { second } @case ('y') { third } @default { other } }
      
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should fix a nested `@if` in a second pass',
    annotatedSource: `
      @if (a === 1) {
      ~~~~
        @if (b === 'x') { x } @else if (b === 'y') { y } @else if (b === 'z') { z }
        ^^^^
      } @else if (a === 2) {
        two
      } @else if (a === 3) {
        three
      }
    `,
    messages: [
      { char: '~', messageId },
      { char: '^', messageId },
    ],
    annotatedOutputs: [
      `
      @switch (a) {
      @case (1) {
          
        @if (b === 'x') { x } @else if (b === 'y') { y } @else if (b === 'z') { z }
        
      }
      @case (2) {
        two
      }
      @case (3) {
        three
      }
      }
    `,
      `
      @switch (a) {
      @case (1) {
          
        @switch (b) { @case ('x') { x } @case ('y') { y } @case ('z') { z } }
        
      }
      @case (2) {
        two
      }
      @case (3) {
        three
      }
      }
    `,
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should keep a comment between two branches',
    annotatedSource: `
      @if (a === 1) {
      ~~~~
        one
      }
      <!-- The second value. -->
      @else if (a === 2) {
        two
      } @else if (a === 3) {
        three
      }
    `,
    messageId,
    annotatedOutput: `
      @switch (a) {
      @case (1) {
      
        one
      }
      <!-- The second value. -->
      @case (2) {
        two
      }
      @case (3) {
        three
      }
      }
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a comment sits between branches that change places',
    annotatedSource: `
      @if (a === 1) { one } @else if (a === 2) { two } <!-- Not three. --> @else if (a !== 3) { other } @else { three }
      ~~~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should not fix when a condition ends with a comment',
    annotatedSource: `
      @if (a === 1 // The first value.
      ~~~~
      ) { one } @else if (a === 2) { two } @else if (a === 3) { three }
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix inside a translated message, because a `@switch` is a different message',
    annotatedSource: `
      <p i18n>
        Seats: @if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }
               ~~~~
      </p>
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a no-break space follows the `@if`, which is shown after a `@switch` and not after an `@if`',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }&nbsp;<b>more</b></p>
         ~~~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a no-break space that is written as a number follows the `@if`',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }&#160;<b>more</b></p>
         ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a no-break space that is written as the character follows the `@if`',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }\u00a0<b>more</b></p>
         ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a space that Angular keeps (`&ngsp;`) follows the `@if`',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }&ngsp;<b>more</b></p>
         ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when comments and whitespace are between the `@if` and a no-break space',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three } <!-- More. -->&nbsp;<b>more</b></p>
         ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fix when a no-break space that follows the `@if` starts a text',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }&nbsp;more</p>
         ~~~~
    `,
    messageId,
    annotatedOutput: `
      <p>@switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } }&nbsp;more</p>
         
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when an escape sequence follows the `@if`, which Angular reads as a no-break space in an inline template that is written as a template literal',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }\\u00a0<b>more</b></p>
         ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when the escape sequence of a line break follows the `@if` inside a `<pre>`',
    annotatedSource: `
      <pre>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }\\n<b>more</b></pre>
           ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a no-break space that is written as an octal escape sequence follows the `@if`',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }\\240<b>more</b></p>
         ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fix when an escape sequence that follows the `@if` starts a text',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }\\u00a0more</p>
         ~~~~
    `,
    messageId,
    annotatedOutput: `
      <p>@switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } }\\u00a0more</p>
         
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fix when whitespace that Angular removes follows the `@if`',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three } <b>more</b></p>
         ~~~~
    `,
    messageId,
    annotatedOutput: `
      <p>@switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } } <b>more</b></p>
         
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a plural or select expression follows the `@if` after whitespace, which is shown after a `@switch` and not after an `@if`',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three } {count, plural, =1 {item} other {items}}</p>
         ~~~~
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a comment is between the `@if` and the whitespace before a plural or select expression',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }<!-- Items. --> {count, plural, =1 {item} other {items}}</p>
         ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when characters that only Angular takes for whitespace follow the `@if` before a plural or select expression, which it shows as a space',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }\u180e\u180e{count, plural, =1 {item} other {items}}</p>
         ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when a plural or select expression follows the `@if` after whitespace inside a block',
    annotatedSource: `
      @for (item of items; track item) { @if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three } {count, plural, =1 {item} other {items}} }
                                         ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fix when a plural or select expression follows the `@if` without whitespace',
    annotatedSource: `
      <p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }{count, plural, =1 {item} other {items}}</p>
         ~~~~
    `,
    messageId,
    annotatedOutput: `
      <p>@switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } }{count, plural, =1 {item} other {items}}</p>
         
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fix when a plural or select expression follows the `@if` after whitespace outside any element and block, where Angular removes the whitespace',
    annotatedSource: `
      @if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three } {count, plural, =1 {item} other {items}}
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } } {count, plural, =1 {item} other {items}}
      
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when whitespace follows the `@if` inside a `<pre>`, where it is shown after a `@switch` and not after an `@if`',
    annotatedSource: `
      <pre>
      @if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }
      ~~~~
      </pre>
    `,
    messageId,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when whitespace follows the `@if` inside an element in a `<template>`',
    annotatedSource: `
      <template><p>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three } </p></template>
                   ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when whitespace follows the `@if` inside an element with `ngPreserveWhitespaces`',
    annotatedSource: `
      <p ngPreserveWhitespaces>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three } <b>more</b></p>
                               ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when whitespace follows the `@if` inside an element with `ngPreserveWhitespaces` that has no end tag',
    annotatedSource: `
      <ul>
        <li ngPreserveWhitespaces>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three } <b>more</b>
                                  ~~~~
        <li>other</li>
      </ul>
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should not fix when whitespace follows the `@if` inside a block in a `<pre>`',
    annotatedSource: `
      <pre>@for (item of items; track item) {@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three } }</pre>
                                             ~~~~
    `,
    messageId,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fix inside a `<pre>` when no whitespace follows the `@if`',
    annotatedSource: `
      <pre>@if (a === 1) { one } @else if (a === 2) { two } @else if (a === 3) { three }<b>more</b></pre>
           ~~~~
    `,
    messageId,
    annotatedOutput: `
      <pre>@switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } }<b>more</b></pre>
           
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when the comparisons are written in different ways',
    annotatedSource: `
      @if ((a.b) === 1) { one } @else if ((a . b === 2) || ((3) === a.b)) { two } @else if (a.b === ((4))) { four }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a.b) { @case (1) { one } @case (2) @case (3) { two } @case (4) { four } }
      
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should fix when a condition ends with a semicolon',
    annotatedSource: `
      @if (a === 1;) { one } @else if (a === 2 ;) { two } @else if (a === 3) { three }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case (1) { one } @case (2) { two } @case (3) { three } }
      
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should keep the indentation of an `@if` indented with tabs',
    annotatedSource: `
\t\t@if (a === 1) {
\t\t~~~~
\t\t\tone
\t\t} @else if (a === 2) {
\t\t\ttwo
\t\t} @else if (a === 3) {
\t\t\tthree
\t\t}
    `,
    messageId,
    annotatedOutput: `
\t\t@switch (a) {
\t\t@case (1) {
\t\t
\t\t\tone
\t\t}
\t\t@case (2) {
\t\t\ttwo
\t\t}
\t\t@case (3) {
\t\t\tthree
\t\t}
\t\t}
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should use the indentation of the line when the `@if` does not start it',
    annotatedSource: `
      <div>@if (a === 1) {
           ~~~~
        one
      } @else if (a === 2) {
        two
      } @else if (a === 3) {
        three
      }</div>
    `,
    messageId,
    annotatedOutput: `
      <div>@switch (a) {
      @case (1) {
           
        one
      }
      @case (2) {
        two
      }
      @case (3) {
        three
      }
      }</div>
    `,
    settings: { hideFromDocs: true },
  }),
  {
    name: 'should keep Windows line endings',
    code: `@if (a === 1) {\r\n  one\r\n} @else if (a === 2 || a === 3) {\r\n  two\r\n} @else {\r\n  other\r\n}\r\n`,
    options: [{ minimumCases: 2 }],
    errors: [{ messageId, line: 1, column: 1, endLine: 1, endColumn: 5 }],
    output: `@switch (a) {\r\n@case (1) {\r\n  one\r\n}\r\n@case (2)\r\n@case (3) {\r\n  two\r\n}\r\n@default {\r\n  other\r\n}\r\n}\r\n`,
    settings: { hideFromDocs: true },
  },
  convertAnnotatedSourceToFailureCase({
    description: 'should keep HTML entities and braces in the values',
    annotatedSource: `
      @if (a === '&amp;') { ampersand } @else if (a === '}') { brace } @else if (a === "&lt;") { less }
      ~~~~
    `,
    messageId,
    annotatedOutput: `
      @switch (a) { @case ('&amp;') { ampersand } @case ('}') { brace } @case ("&lt;") { less } }
      
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should fail for two branches when `minimumCases` is 2',
    annotatedSource: `
      @if (a === 1) { one } @else if (a === 2) { two }
      ~~~~
    `,
    messageId,
    options: [{ minimumCases: 2 }],
    annotatedOutput: `
      @switch (a) { @case (1) { one } @case (2) { two } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail for a negated second condition when `minimumCases` is 2',
    annotatedSource: `
      @if (status() === 'failed') {
      ~~~~
        <app-error />
      } @else if (status() !== 'loaded') {
        <app-spinner />
      } @else {
        <app-map />
      }
    `,
    messageId,
    options: [{ minimumCases: 2 }],
    annotatedOutput: `
      @switch (status()) {
      @case ('failed') {
      
        <app-error />
      }
      @case ('loaded') {
        <app-map />
      }
      @default {
        <app-spinner />
      }
      }
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail for a comparison to a string literal followed by `@else` when `minimumCases` is 1',
    annotatedSource: `
      @if (view() === 'years') { <span>{{ year }}</span> } @else { <button>{{ year }}</button> }
      ~~~~
    `,
    messageId,
    options: [{ minimumCases: 1 }],
    annotatedOutput: `
      @switch (view()) { @case ('years') { <span>{{ year }}</span> } @default { <button>{{ year }}</button> } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail for a comparison to a template literal without substitutions followed by `@else` when `minimumCases` is 1',
    annotatedSource: `
      @if (tab === \`chart\`) { <app-chart /> } @else { <app-table /> }
      ~~~~
    `,
    messageId,
    options: [{ minimumCases: 1 }],
    annotatedOutput: `
      @switch (tab) { @case (\`chart\`) { <app-chart /> } @default { <app-table /> } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when a template literal without substitutions is on the left of the comparison',
    annotatedSource: `
      @if (\`chart\` === tab) { <app-chart /> } @else { <app-table /> }
      ~~~~
    `,
    messageId,
    options: [{ minimumCases: 1 }],
    annotatedOutput: `
      @switch (tab) { @case (\`chart\`) { <app-chart /> } @default { <app-table /> } }
      
    `,
    settings: { hideFromDocs: true },
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail for several string literals followed by `@else` when `minimumCases` is 1',
    annotatedSource: `
      @if (column.id === 'status' || column.id === 'region') { <app-filter /> } @else { {{ column.label }} }
      ~~~~
    `,
    messageId,
    options: [{ minimumCases: 1 }],
    annotatedOutput: `
      @switch (column.id) { @case ('status') @case ('region') { <app-filter /> } @default { {{ column.label }} } }
      
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail for a negated comparison to a string literal followed by `@else` when `minimumCases` is 1',
    annotatedSource: `
      @if (tab() !== 'chart') { <app-table /> } @else { <app-chart /> }
      ~~~~
    `,
    messageId,
    options: [{ minimumCases: 1 }],
    annotatedOutput: `
      @switch (tab()) { @case ('chart') { <app-chart /> } @default { <app-table /> } }
      
    `,
  }),
];
