import {
  type AST,
  RecursiveAstVisitor,
} from '@angular-eslint/bundled-angular-compiler';

class PipeFinder extends RecursiveAstVisitor {
  found = false;

  override visitPipe(): void {
    this.found = true;
  }
}

/**
 * Checks whether an expression uses a pipe anywhere inside it.
 */
export function containsPipe(ast: AST): boolean {
  const finder = new PipeFinder();
  ast.visit(finder);
  return finder.found;
}
