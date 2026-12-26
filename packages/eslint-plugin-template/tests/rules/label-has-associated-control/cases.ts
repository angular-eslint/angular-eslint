import { convertAnnotatedSourceToFailureCase } from '@angular-eslint/test-utils';
import type {
  InvalidTestCase,
  ValidTestCase,
} from '@typescript-eslint/rule-tester';
import type {
  MessageIds,
  Options,
} from '../../../src/rules/label-has-associated-control';

const messageId: MessageIds = 'labelHasAssociatedControl';

export const valid: readonly (string | ValidTestCase<Options>)[] = [
  `
    <ng-container *ngFor="let item of items; index as index">
      <label for="item-{{index}}">Label #{{index}</label>
      <input id="item-{{index}}" [(ngModel)]="item.name">
    </ng-container>
    <label for="id"></label>
    <label for="{{id}}"></label>
    <label [attr.for]="id"></label>
    <label [htmlFor]="id"></label>
    `,
  {
    code: `<LABEL for="id"></LABEL>`,
    settings: {
      hideFromDocs: true,
    },
  },
  {
    code: `
      <label [myCustomFor]="customId">Label</label>
      <my-custom-control [id]="customId"></my-custom-control>
    `,
    options: [
      {
        controlComponents: ['my-custom-control'],
        labelComponents: [
          { inputs: ['for', 'htmlFor', 'myCustomFor'], selector: 'label' },
        ],
      },
    ],
  },
  {
    code: `
      <app-label id="name"></app-label>
      <app-label id="{{name}}"></app-label>
      <app-label [id]="name"></app-label>
      <label [htmlFor]="id"></label>
      `,
    options: [
      {
        controlComponents: ['app-input'],
        labelComponents: [{ inputs: ['id'], selector: 'app-label' }],
      },
    ],
  },
  {
    code: `
      <label><input type="radio"></label>
      <label><meter></meter></label>
      <label><output></output></label>
      <label><progress></progress></label>
      <label><select><option>1</option></select></label>
      <label><textarea></textarea></label>
      <a-label><input></a-label>
      <label>
        Label
        <input>
      </label>
      <label>
        Label
        <span><input></span>
      </label>
      <app-label>
        <span>
          <app-input></app-input>
        </span>
      </app-label>
      `,
    options: [
      {
        controlComponents: ['app-input'],
        labelComponents: [{ inputs: ['id'], selector: 'app-label' }],
      },
    ],
  },
  {
    code: `
      <input type="radio" id="id"/>
      <label for="id"></label>
      `,
    options: [{ checkIds: true }],
  },
  `
    <label>
      Name
      @if (editable) {
        <input>
      } @else {
        <select></select>
      }
    </label>
    <label>
      @for (option of options; track option) {
        <input type="radio">
      } @empty {
        <textarea></textarea>
      }
    </label>
    <label>
      @switch (kind) {
        @case ('long') {
          <textarea></textarea>
        }
      }
    </label>
    <label>
      @defer {
        <input>
      }
    </label>
    <label>
      Name
      <input *ngIf="editable">
    </label>
    `,
];

export const invalid: readonly InvalidTestCase<MessageIds, Options>[] = [
  convertAnnotatedSourceToFailureCase({
    messageId,
    description: 'should fail if a label does not have a "for" attribute',
    annotatedSource: `
        <label>Label</label>
        ~~~~~~~~~~~~~~~~~~~~
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    messageId,
    description:
      'should fail if an uppercase label does not have a "for" attribute',
    annotatedSource: `
        <LABEL>Label</LABEL>
        ~~~~~~~~~~~~~~~~~~~~
      `,
    settings: {
      hideFromDocs: true,
    },
  }),
  convertAnnotatedSourceToFailureCase({
    messageId,
    description:
      'should fail if a label has the "for" attribute with a non matching id and ids are checked',
    annotatedSource: `
        <label for="id">Label</label>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        <input id="otherId" />
      `,
    options: [{ checkIds: true }],
  }),
  convertAnnotatedSourceToFailureCase({
    messageId,
    description:
      'should fail if an label has the "for" attribute with a non matching id',
    annotatedSource: `
        <LABEL for="id">Label</LABEL>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        <INPUT id="otherId" />
      `,
    options: [{ checkIds: true }],
    settings: {
      hideFromDocs: true,
    },
  }),
  convertAnnotatedSourceToFailureCase({
    messageId,
    description:
      'should fail if a label component does not have a label attribute',
    annotatedSource: `
        <app-label anotherAttribute="id"></app-label>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
    options: [{ labelComponents: [{ inputs: ['id'], selector: 'app-label' }] }],
  }),
  convertAnnotatedSourceToFailureCase({
    messageId,
    description:
      'should fail if a control flow block inside a label has no form element',
    annotatedSource: `
        <label>Name @if (editable) { <span>Read only</span> }</label>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
  }),
  convertAnnotatedSourceToFailureCase({
    messageId,
    description:
      'should fail if the form element is only inside an ng-template, which is not rendered in place',
    annotatedSource: `
        <label>Name <ng-template #field><input></ng-template></label>
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      `,
  }),
];
