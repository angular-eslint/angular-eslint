import {
  TmplAstElement,
  TmplAstRecursiveVisitor,
  TmplAstTemplate,
  tmplAstVisitAll,
} from '@angular-eslint/bundled-angular-compiler';

export function isChildNodeOf(
  ast: TmplAstElement,
  childNodeName: string,
): boolean {
  let found = false;

  class ChildNodeFinder extends TmplAstRecursiveVisitor {
    override visitElement(element: TmplAstElement): void {
      if (element.name === childNodeName) {
        found = true;
        return;
      }
      super.visitElement(element);
    }

    override visitTemplate(template: TmplAstTemplate): void {
      // An explicit <ng-template> is not rendered in place
      if (/^(:svg:)?ng-template$/i.test(template.tagName ?? '')) return;
      super.visitTemplate(template);
    }
  }

  tmplAstVisitAll(new ChildNodeFinder(), ast.children);
  return found;
}
