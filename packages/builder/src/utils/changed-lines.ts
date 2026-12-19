import type { ESLint } from 'eslint';
import { resolve } from 'node:path';

export async function restrictToChangedLines(
  root: string,
  patch: string,
  results: ESLint.LintResult[],
): Promise<ESLint.LintResult[]> {
  const { patchCoordinates } =
    await import('@mattbusel/throng-review/coordinates');
  if (patch.trim() && !patch.startsWith('diff --git ')) {
    throw new Error('Expected a Git patch for changedLines.');
  }

  const additions = new Map<string, Set<number>>();
  for (const section of patch.split(/\n(?=diff --git )/)) {
    const hunk = section.indexOf('\n@@ ');
    if (hunk < 0) continue;
    const name = /^\+\+\+ (.+)$/m
      .exec(section.slice(0, hunk))?.[1]
      .replace(/\t$/, '');
    if (name === '/dev/null') continue;
    if (!name?.startsWith('b/')) {
      throw new Error(
        'Use git -c core.quotePath=false diff --default-prefix for changedLines.',
      );
    }
    const file = resolve(root, name.slice(2));
    const lines = additions.get(file) ?? new Set<number>();
    for (const row of patchCoordinates(section)) {
      if (row.type === 'added') lines.add(row.newLine);
    }
    additions.set(file, lines);
  }

  // Keep all file records for custom formatters. A fatal parse error can
  // prevent ESLint from visiting the added lines even if it is elsewhere.
  return results.map((result) => {
    const lines = additions.get(result.filePath);
    const messages = result.messages.filter(
      ({ fatal, line }) => fatal || !line || lines?.has(line),
    );
    const errors = messages.filter(({ severity }) => severity === 2);
    const warnings = messages.filter(({ severity }) => severity === 1);
    return {
      ...result,
      messages,
      errorCount: errors.length,
      warningCount: warnings.length,
      fixableErrorCount: errors.filter(({ fix }) => fix).length,
      fixableWarningCount: warnings.filter(({ fix }) => fix).length,
    };
  });
}
