import { convertAnnotatedSourceToFailureCase } from '@angular-eslint/test-utils';
import type {
  InvalidTestCase,
  ValidTestCase,
} from '@typescript-eslint/rule-tester';
import type { MessageIds, Options } from '../../../src/rules/eqeqeq';

const messageId: MessageIds = 'eqeqeq';
const suggestStrictEquality: MessageIds = 'suggestStrictEquality';

export const valid: readonly (string | ValidTestCase<Options>)[] = [
  '{{ a === 1 }}',
  `<div [class.testing]="b === false">`,
  '<div *ngIf="c === test">',
  {
    code: `
        <div *appShow="(d == null && e === null && (f | lowercase) == undefined) || g === undefined">
      `,
    options: [{ allowNullOrUndefined: true }],
  },
  {
    // https://github.com/angular-eslint/angular-eslint/issues/3070
    code: `
        @let value = someSignal();
        @if (value != null) {
          <span>{{ value }}</span>
        }
      `,
    options: [{ allowNullOrUndefined: true }],
  },
  {
    code: `
        {{ value == undefined }}
      `,
    options: [{ allowNullOrUndefined: true }],
  },
  {
    // https://github.com/angular-eslint/angular-eslint/issues/1542
    code: `
        <ng-container *ngIf="title != null">title is not null</ng-container>
      `,
    options: [{ allowNullOrUndefined: true }],
  },
];

export const invalid: readonly InvalidTestCase<MessageIds, Options>[] = [
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within interpolation',
    annotatedSource: `
        {{ 'null' == test }}
           ~~~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '==',
      expectedOperation: '===',
    },
    annotatedOutput: `
        {{ 'null' === test }}
           ~~~~~~~~~~~~~~~
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation (surrounded by additional whitespace) is not strict within interpolation',
    annotatedSource: `
        {{ 'null' ==  test }}
           ~~~~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '==',
      expectedOperation: '===',
    },
    annotatedOutput: `
        {{ 'null' ===  test }}
           ~~~~~~~~~~~~~~~~
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within attribute directive',
    annotatedSource: `
        <div [attr.disabled]="test != 'undefined' && null == '3'"></div>
                              ~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    options: [{ allowNullOrUndefined: true }],
    annotatedOutput: `
        <div [attr.disabled]="test !== 'undefined' && null == '3'"></div>
                              ~~~~~~~~~~~~~~~~~~~~
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation (surrounded by additional whitespace) is not strict within attribute directive',
    annotatedSource: `
        <div [attr.disabled]="test !=  'undefined' && null == '3'"></div>
                              ~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    options: [{ allowNullOrUndefined: true }],
    annotatedOutput: `
        <div [attr.disabled]="test !==  'undefined' && null == '3'"></div>
                              ~~~~~~~~~~~~~~~~~~~~~
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within attribute directive with nested ternary',
    annotatedSource: `
      <div [prop]="condition1 === 'value1' ? true : (condition2 != 'value2' ? true : false)"></div>
                                                     ~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    annotatedOutput: `
      <div [prop]="condition1 === 'value1' ? true : (condition2 !== 'value2' ? true : false)"></div>
                                                     ~~~~~~~~~~~~~~~~~~~~~~~
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within structural directive',
    annotatedSource: `
        <div *ngIf="test == true || test1 !== undefined"></div>
                    ~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '==',
      expectedOperation: '===',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        <div *ngIf="test === true || test1 !== undefined"></div>
                    
      `,
        data: {
          actualOperation: '==',
          expectedOperation: '===',
        },
      },
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within conditional',
    annotatedSource: `
        {{ one != '02' ? c > d : 'hey!' }}
           ~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        {{ one !== '02' ? c > d : 'hey!' }}
           
      `,
        data: {
          actualOperation: '!=',
          expectedOperation: '!==',
        },
      },
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within conditional (condition)',
    annotatedSource: `
        {{ a === b && 1 == b ? c > d : 'hey!' }}
                      ~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '==',
      expectedOperation: '===',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        {{ a === b && 1 === b ? c > d : 'hey!' }}
                      
      `,
        data: {
          actualOperation: '==',
          expectedOperation: '===',
        },
      },
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within conditional (trueExp)',
    annotatedSource: `
        {{ c > d ? a != b : 'hey!' }}
                   ~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        {{ c > d ? a !== b : 'hey!' }}
                   
      `,
        data: {
          actualOperation: '!=',
          expectedOperation: '!==',
        },
      },
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation (surrounded by additional whitespace) is not strict within conditional (trueExp)',
    annotatedSource: `
        {{ c > d ? a   !=     b : 'hey!' }}
                   ~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        {{ c > d ? a   !==     b : 'hey!' }}
                   
      `,
        data: {
          actualOperation: '!=',
          expectedOperation: '!==',
        },
      },
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within conditional (falseExp)',
    annotatedSource: `
        {{ c > d ? 'hey!' : a == false }}
                            ~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '==',
      expectedOperation: '===',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        {{ c > d ? 'hey!' : a === false }}
                            
      `,
        data: {
          actualOperation: '==',
          expectedOperation: '===',
        },
      },
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within recursive conditional',
    annotatedSource: `
        {{ undefined == test1 && a === b ? (c > d ? d != '0' : v === 4) : 'hey!' }}
                                                    ~~~~~~~~
      `,
    messageId,
    options: [{ allowNullOrUndefined: true }],
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        {{ undefined == test1 && a === b ? (c > d ? d !== '0' : v === 4) : 'hey!' }}
                                                    
      `,
        data: {
          actualOperation: '!=',
          expectedOperation: '!==',
        },
      },
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict compared to literal undefined',
    annotatedSource: `
        {{ undefined != test1 }}
           ~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        {{ undefined !== test1 }}
           
      `,
        data: {
          actualOperation: '!=',
          expectedOperation: '!==',
        },
      },
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within a @boundary @error when expression',
    annotatedSource: `
        @boundary {
          <div></div>
        } @error (when $error.code == 'TIMEOUT') {
                       ~~~~~~~~~~~~~~~~~~~~~~~~
          <div></div>
        }
      `,
    messageId,
    data: {
      actualOperation: '==',
      expectedOperation: '===',
    },
    annotatedOutput: `
        @boundary {
          <div></div>
        } @error (when $error.code === 'TIMEOUT') {
                       ~~~~~~~~~~~~~~~~~~~~~~~~~
          <div></div>
        }
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within a @boundary @error when expression compared to a number',
    annotatedSource: `
        @boundary {
          <div></div>
        } @error (when  $error.status  !=  404) {
                        ~~~~~~~~~~~~~~~~~~~~~~
          <div></div>
        }
      `,
    messageId,
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        @boundary {
          <div></div>
        } @error (when  $error.status  !==  404) {
                        
          <div></div>
        }
      `,
        data: {
          actualOperation: '!=',
          expectedOperation: '!==',
        },
      },
    ],
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within a property binding whose value starts on its own line',
    annotatedSource: `
        <div
          [class.active]="
            item.status == 'active' && item.visible
            ~~~~~~~~~~~~~~~~~~~~~~~
          "
        ></div>
      `,
    messageId,
    data: {
      actualOperation: '==',
      expectedOperation: '===',
    },
    annotatedOutput: `
        <div
          [class.active]="
            item.status === 'active' && item.visible
            ~~~~~~~~~~~~~~~~~~~~~~~~
          "
        ></div>
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within a property binding whose value starts with whitespace',
    annotatedSource: `
        <button [disabled]="   form.invalid || form.value.mode != selectedMode"></button>
                                               ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '!=',
      expectedOperation: '!==',
    },
    suggestions: [
      {
        messageId: suggestStrictEquality,
        output: `
        <button [disabled]="   form.invalid || form.value.mode !== selectedMode"></button>
                                               
      `,
        data: {
          actualOperation: '!=',
          expectedOperation: '!==',
        },
      },
    ],
  }),
  {
    // The spans of an event binding expression are computed from after the
    // value's leading whitespace, so they run ahead of the template text.
    code: `
        <button
          (click)="
            open = mode != 'view'
          "
        ></button>
      `,
    errors: [
      {
        messageId,
        data: {
          actualOperation: '!=',
          expectedOperation: '!==',
        },
      },
    ],
    output: `
        <button
          (click)="
            open = mode !== 'view'
          "
        ></button>
      `,
  },
  convertAnnotatedSourceToFailureCase({
    description:
      'it should fail if the operation is not strict within an interpolation that follows an HTML entity',
    annotatedSource: `
        <span>Mode:&nbsp;{{ mode == 'view' }}</span>
                            ~~~~~~~~~~~~~~
      `,
    messageId,
    data: {
      actualOperation: '==',
      expectedOperation: '===',
    },
    annotatedOutput: `
        <span>Mode:&nbsp;{{ mode === 'view' }}</span>
                            ~~~~~~~~~~~~~~~
      `,
  }),
  {
    // HTML entities in the expression shift its spans away from the template
    // text, so the rule reports without changing the template.
    code: `<div [hidden]="isLocked &amp;&amp; mode == 'view'"></div>`,
    errors: [
      {
        messageId,
        data: {
          actualOperation: '==',
          expectedOperation: '===',
        },
      },
    ],
    output: null,
  },
  {
    code: `<span>{{ isLocked &amp;&amp; mode == 'view' }}</span>`,
    errors: [
      {
        messageId,
        data: {
          actualOperation: '==',
          expectedOperation: '===',
        },
      },
    ],
    output: null,
  },
];
