import type { JsonObject } from '@angular-devkit/core';

export interface Schema extends JsonObject {
  format: Formatter;
  lintFilePatterns: string[];
  force: boolean;
  quiet: boolean;
  maxWarnings: number;
  silent: boolean;
  changedLines?: string;
  fix: boolean;
  cache: boolean;
  cacheLocation: string | null;
  cacheStrategy: 'content' | 'metadata' | null;
  eslintConfig: string | null;
  outputFile: string | null;
  stats: boolean;
  noConfigLookup: boolean | null;
  concurrency: 'auto' | 'off' | number | null;
  applySuppressions: boolean | null;
  suppressionsLocation: string | null;
}

type Formatter =
  | 'stylish'
  | 'compact'
  | 'codeframe'
  | 'unix'
  | 'visualstudio'
  | 'table'
  | 'checkstyle'
  | 'html'
  | 'jslint-xml'
  | 'json'
  | 'json-with-metadata'
  | 'junit'
  | 'tap';
