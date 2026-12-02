import type { TmplAstElement } from '@angular-eslint/bundled-angular-compiler';
import * as templateParser from '@angular-eslint/template-parser';
import { Linter, type Rule } from 'eslint';
import { describe, expect, it } from 'vitest';
import { isHiddenFromScreenReader } from '../../src/utils/is-hidden-from-screen-reader';

type NodeWithParent = { parent?: NodeWithParent };

function limitParentReads(
  node: NodeWithParent,
  limit: number,
  reads: number[],
) {
  const ancestors: NodeWithParent[] = [node];
  for (let current = node.parent; current; current = current.parent) {
    ancestors.push(current);
  }
  for (const ancestor of ancestors) {
    const parent = ancestor.parent;
    Object.defineProperty(ancestor, 'parent', {
      configurable: true,
      get() {
        reads[0]++;
        if (reads[0] > limit) {
          throw new Error(`more than ${limit} reads of node.parent`);
        }
        return parent;
      },
    });
  }
}

function isTargetHidden(template: string, parentReadLimit = Infinity): boolean {
  let hidden: boolean | undefined;
  const reads = [0];
  const rule: Rule.RuleModule = {
    create: () => ({
      Element(node: unknown) {
        const element = node as TmplAstElement & NodeWithParent;
        if (!['span', 'input'].includes(element.name)) {
          return;
        }
        limitParentReads(element, parentReadLimit, reads);
        hidden = isHiddenFromScreenReader(element);
      },
    }),
  };
  const messages = new Linter({ configType: 'flat' }).verify(
    template,
    [
      {
        files: ['**/*.html'],
        languageOptions: { parser: templateParser as Linter.Parser },
        plugins: { test: { rules: { 'is-hidden': rule } } },
        rules: { 'test/is-hidden': 'error' },
      },
    ],
    { filename: 'test.html' },
  );
  expect(messages).toEqual([]);
  expect(hidden).toBeDefined();
  return hidden as boolean;
}

describe('isHiddenFromScreenReader', () => {
  it('is false for an element without hidden ancestors', () => {
    expect(isTargetHidden('<div><div><span></span></div></div>')).toBe(false);
  });

  it('is false when only a sibling is hidden', () => {
    expect(isTargetHidden('<div aria-hidden="true"></div><span></span>')).toBe(
      false,
    );
  });

  it.each([
    '<span aria-hidden="true"></span>',
    '<span hidden></span>',
    '<span style="display: none"></span>',
    '<input type="hidden" />',
  ])('is true when the element itself is hidden: %s', (markup) => {
    expect(isTargetHidden(markup)).toBe(true);
  });

  it('is false for an input that is not hidden', () => {
    expect(isTargetHidden('<input type="text" />')).toBe(false);
  });

  it.each([
    'aria-hidden="true"',
    'aria-hidden',
    'hidden',
    '[hidden]="true"',
    'style="display: none"',
    'style="visibility: hidden"',
    `[style.display]="'none'"`,
    '[style.visibility.hidden]="true"',
  ])('is true when an ancestor has %s', (attribute) => {
    expect(
      isTargetHidden(`<div ${attribute}><div><span></span></div></div>`),
    ).toBe(true);
  });

  it.each([
    'aria-hidden="false"',
    '[hidden]="false"',
    'style="display: block"',
  ])('is false when an ancestor has %s', (attribute) => {
    expect(
      isTargetHidden(`<div ${attribute}><div><span></span></div></div>`),
    ).toBe(false);
  });

  it('is true when a hidden ancestor is separated by control flow blocks', () => {
    expect(
      isTargetHidden(
        '<div hidden>@if (a) { @for (item of items; track item) { <span></span> } }</div>',
      ),
    ).toBe(true);
  });

  it('is true when a hidden ancestor is separated by an ng-container', () => {
    expect(
      isTargetHidden(
        '<div hidden><ng-container><span></span></ng-container></div>',
      ),
    ).toBe(true);
  });

  it('is false when an ancestor that is not an input has type="hidden"', () => {
    expect(isTargetHidden('<div type="hidden"><span></span></div>')).toBe(
      false,
    );
  });

  describe('deeply nested elements', () => {
    const depth = 40;
    const parentReadLimit = depth * 4;
    const nest = (outerAttribute: string) =>
      `<div ${outerAttribute}>` +
      '<div>'.repeat(depth - 1) +
      '<span></span>' +
      '</div>'.repeat(depth);

    it('walks the ancestors once when no ancestor is hidden', () => {
      expect(isTargetHidden(nest(''), parentReadLimit)).toBe(false);
    });

    it('finds a hidden outermost ancestor within the same limit', () => {
      expect(isTargetHidden(nest('aria-hidden="true"'), parentReadLimit)).toBe(
        true,
      );
    });
  });
});
