import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterEach,
  afterAll,
  vi,
} from 'vitest';
import { Architect } from '@angular-devkit/architect';
import { TestingArchitectHost } from '@angular-devkit/architect/testing';
import { json, logging, schema } from '@angular-devkit/core';
import { workspaceRoot } from '@nx/devkit';
import type { ESLint } from 'eslint';
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { setWorkspaceRoot } from 'nx/src/utils/workspace-root';
import type { Schema } from './schema';

// Add a placeholder file for the native workspace context within nx implementation details otherwise it will hang in CI
const testWorkspaceRoot = fs.mkdtempSync(join(tmpdir(), 'workspace'));
fs.writeFileSync(join(testWorkspaceRoot, 'package.json'), '{}', {
  encoding: 'utf-8',
});

// Mock fs methods - we need to do this after the initial file creation
vi.mock('node:fs', async () => {
  const actual = await vi.importActual<typeof import('node:fs')>('node:fs');
  return {
    ...actual,
    writeFileSync: vi.fn(),
    mkdirSync: vi.fn(),
    existsSync: vi.fn(() => false),
  };
});

// Mock process.chdir
vi.spyOn(process, 'chdir').mockImplementation(() => undefined);

const mockFormatter = {
  format: vi
    .fn()
    .mockImplementation((results: ESLint.LintResult[]): string =>
      results
        .map(({ messages }) =>
          messages.map(({ message }) => message).join('\n'),
        )
        .join('\n'),
    ),
};
const mockLoadFormatter = vi.fn().mockReturnValue(mockFormatter);
const mockOutputFixes = vi.fn();

let mockReports: unknown[] = [
  { results: [], messages: [], usedDeprecatedRules: [] },
];

class MockESLint {
  static outputFixes = mockOutputFixes;
  loadFormatter = mockLoadFormatter;
  isPathIgnored = vi.fn().mockReturnValue(false);
  lintFiles = vi.fn().mockImplementation(() => mockReports);
}

const mockResolveAndInstantiateESLint = vi.fn().mockReturnValue(
  Promise.resolve({
    ESLint: MockESLint,
    eslint: new MockESLint(),
  }),
);

vi.mock(import('./utils/eslint-utils.js'), async (importOriginal) => {
  const { defaultFlatConfigNames } = await importOriginal();
  return {
    resolveAndInstantiateESLint: mockResolveAndInstantiateESLint,
    defaultFlatConfigNames,
  };
});

function createValidRunBuilderOptions(
  additionalOptions: Partial<Schema> = {},
): Schema {
  return {
    lintFilePatterns: [],
    eslintConfig: null,
    exclude: ['excludedFile1'],
    fix: true,
    cache: true,
    cacheLocation: 'cacheLocation1',
    cacheStrategy: 'content',
    format: 'stylish',
    force: false,
    quiet: false,
    maxWarnings: -1,
    silent: false,
    outputFile: null,
    stats: false,
    noConfigLookup: null,
    concurrency: null,
    applySuppressions: null,
    suppressionsLocation: null,
    ...additionalOptions,
  };
}

const registry = new json.schema.CoreSchemaRegistry();
registry.addPostTransform(schema.transforms.addUndefinedDefaults);

const mockGetProjectMetadata = vi.fn();
const testArchitectHost = new TestingArchitectHost(
  testWorkspaceRoot,
  testWorkspaceRoot,
  {
    getProjectMetadata: mockGetProjectMetadata,
  } as any,
);
const builderName = '@angular-eslint/builder:lint';

// Builder implementation will be loaded in beforeAll

const architect = new Architect(testArchitectHost, registry);

async function runBuilder(options: Schema) {
  const logger = new logging.Logger('');
  const run = await architect.scheduleBuilder(builderName, options, {
    logger,
  });
  return run.result;
}

describe('Linter Builder', () => {
  const previousWorkspaceRoot = workspaceRoot;
  beforeAll(async () => {
    // Dynamically import the implementation after mocks are set up
    // @ts-expect-error - This is valid
    const module = await import('./lint.impl');
    const builderImplementation = module.default;
    testArchitectHost.addBuilder(builderName, builderImplementation);
    setWorkspaceRoot(testWorkspaceRoot);
  });

  beforeEach(() => {
    mockReports = [{ results: [], messages: [], usedDeprecatedRules: [] }];
    mockGetProjectMetadata.mockReturnValue({
      root: 'packages/test-project',
      sourceRoot: 'packages/test-project/src',
      projectType: 'application',
      name: 'test-project',
    });
    console.warn = vi.fn();
    console.error = vi.fn();
    console.info = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  afterAll(() => {
    vi.restoreAllMocks();
    setWorkspaceRoot(previousWorkspaceRoot);
  });

  it('applies the warning limit to changed lines and keeps fatal diagnostics', async () => {
    await fs.promises.writeFile(
      join(testWorkspaceRoot, 'changes.patch'),
      [
        'diff --git a/app.ts b/app.ts',
        '--- a/app.ts',
        '+++ b/app.ts',
        '@@ -1,2 +1,2 @@',
        ' context',
        '-previous',
        '+next',
      ].join('\r\n'),
    );
    const messages = [
      { line: 1, message: 'old', severity: 2 },
      { line: 2, message: 'new', severity: 1, fix: { text: 'fixed' } },
    ];
    const result = {
      filePath: join(testWorkspaceRoot, 'app.ts'),
      messages,
      errorCount: 1,
      warningCount: 1,
      usedDeprecatedRules: [],
    };
    mockReports = [result];
    const options = createValidRunBuilderOptions({
      changedLines: 'changes.patch',
      fix: false,
      maxWarnings: 1,
    });
    expect((await runBuilder(options)).success).toBe(true);
    expect(mockFormatter.format.mock.lastCall?.[0][0]).toMatchObject({
      messages: [messages[1]],
      warningCount: 1,
      errorCount: 0,
      fixableWarningCount: 1,
      fixableErrorCount: 0,
    });
    expect((await runBuilder({ ...options, maxWarnings: 0 })).success).toBe(
      false,
    );
    mockReports = [
      {
        ...result,
        messages: [{ line: 1, severity: 2, fatal: true, message: 'parse' }],
      },
    ];
    expect((await runBuilder(options)).success).toBe(false);
  });

  it('rejects changedLines with fix before running ESLint', async () => {
    const result = await runBuilder(
      createValidRunBuilderOptions({
        changedLines: 'changes.patch',
        fix: true,
      }),
    );
    expect(result.error).toContain('cannot be used with fix');
  });

  it('should run successfully with valid options', async () => {
    const result = await runBuilder(createValidRunBuilderOptions());
    expect(result.error).toBeUndefined();
  });

  it('should warn when the workspace Angular major does not match', async () => {
    const actualFs = await vi.importActual<typeof import('node:fs')>('node:fs');
    const pkgPath = join(testWorkspaceRoot, 'package.json');
    actualFs.writeFileSync(
      pkgPath,
      JSON.stringify({
        dependencies: { '@angular/core': '^21.2.0' },
      }),
    );
    mockReports = [
      {
        errorCount: 0,
        warningCount: 0,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    const logger = new logging.Logger('compat');
    const warnings: string[] = [];
    logger.subscribe((entry) => {
      if (entry.level === 'warn') {
        warnings.push(entry.message);
      }
    });
    const run = await architect.scheduleBuilder(
      builderName,
      createValidRunBuilderOptions({
        lintFilePatterns: ['includedFile1'],
        format: 'stylish',
        silent: false,
      }),
      { logger },
    );
    await run.result;
    actualFs.writeFileSync(pkgPath, '{}');
    expect(
      warnings.some(
        (message) =>
          message.includes('angular-eslint v22 is intended for Angular v22') &&
          message.includes('@angular/core@^21.2.0 (v21)'),
      ),
    ).toBe(true);
  });

  it('should resolve and instantiate ESLint with the options that were passed to the builder', async () => {
    await runBuilder(
      createValidRunBuilderOptions({
        lintFilePatterns: [],
        eslintConfig: './eslint.config.js',
        exclude: ['excludedFile1'],
        fix: true,
        quiet: false,
        cache: true,
        cacheLocation: 'cacheLocation1',
        cacheStrategy: 'content',
        format: 'stylish',
        force: false,
        silent: false,
        stats: false,
        maxWarnings: -1,
        outputFile: null,
        noConfigLookup: null,
        applySuppressions: true,
        suppressionsLocation: null,
      }),
    );
    expect(mockResolveAndInstantiateESLint).toHaveBeenCalledTimes(1);
    expect(mockResolveAndInstantiateESLint).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'eslint.config.js'),
      {
        lintFilePatterns: [],
        eslintConfig: './eslint.config.js',
        exclude: ['excludedFile1'],
        fix: true,
        quiet: false,
        cache: true,
        cacheLocation: `cacheLocation1${sep}test-project`,
        cacheStrategy: 'content',
        format: 'stylish',
        force: false,
        silent: false,
        stats: false,
        maxWarnings: -1,
        outputFile: null,
        noConfigLookup: null,
        concurrency: null,
        applySuppressions: true,
        suppressionsLocation: null,
      },
    );
  });

  it('should resolve and instantiate ESLint with the resolved config path and options', async () => {
    await runBuilder(createValidRunBuilderOptions({}));
    expect(mockResolveAndInstantiateESLint).toHaveBeenCalledTimes(1);
    expect(mockResolveAndInstantiateESLint).toHaveBeenCalledWith(undefined, {
      lintFilePatterns: [],
      eslintConfig: null,
      exclude: ['excludedFile1'],
      fix: true,
      quiet: false,
      cache: true,
      cacheLocation: `cacheLocation1${sep}test-project`,
      cacheStrategy: 'content',
      format: 'stylish',
      force: false,
      silent: false,
      stats: false,
      maxWarnings: -1,
      outputFile: null,
      noConfigLookup: null,
      concurrency: null,
      applySuppressions: false,
      suppressionsLocation: null,
    });
  });

  it('should fail if no reports generated', async () => {
    mockReports = [];
    const result = await runBuilder(
      createValidRunBuilderOptions({
        lintFilePatterns: ['includedFile1'],
      }),
    );
    expect(result.error).toMatchInlineSnapshot(
      `"Error when running ESLint: Invalid lint configuration. Nothing to lint. Please check your lint target pattern(s)."`,
    );
  });

  it('should create a new instance of the formatter with the selected user option', async () => {
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
      }),
    );
    expect(mockLoadFormatter).toHaveBeenCalledWith('json');
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'html',
      }),
    );
    expect(mockLoadFormatter).toHaveBeenCalledWith('html');
  });

  it(`should include all the reports in a single call to the formatter's format method`, async () => {
    mockReports = [
      {
        errorCount: 1,
        warningCount: 0,
        results: [],
        messages: [
          {
            line: 0,
            column: 0,
            message: 'Mock error message 1',
            severity: 2,
            ruleId: null,
          },
        ],
        usedDeprecatedRules: [],
      },
      {
        errorCount: 1,
        warningCount: 0,
        results: [],
        messages: [
          {
            line: 1,
            column: 1,
            message: 'Mock error message 2',
            severity: 2,
            ruleId: null,
          },
        ],
        usedDeprecatedRules: [],
      },
    ];
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1', 'includedFile2'],
        format: 'checkstyle',
      }),
    );
    expect(mockLoadFormatter).toHaveBeenCalledWith('checkstyle');
    expect(mockFormatter.format).toHaveBeenCalledWith([
      {
        errorCount: 1,
        messages: [
          {
            column: 0,
            line: 0,
            message: 'Mock error message 1',
            ruleId: null,
            severity: 2,
          },
        ],
        results: [],
        usedDeprecatedRules: [],
        warningCount: 0,
      },
      {
        errorCount: 1,
        messages: [
          {
            column: 1,
            line: 1,
            message: 'Mock error message 2',
            ruleId: null,
            severity: 2,
          },
        ],
        results: [],
        usedDeprecatedRules: [],
        warningCount: 0,
      },
    ]);
  });

  it('should pass all the reports to the fix engine, even if --fix is false', async () => {
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        fix: false,
      }),
    );
    expect(mockOutputFixes).toHaveBeenCalled();
  });

  it('should pass all lint results to the formatter, including files with no errors or warnings', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 0,
        filePath: 'clean-file.ts',
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
      {
        errorCount: 1,
        warningCount: 0,
        filePath: 'file-with-error.ts',
        results: [],
        messages: [
          {
            line: 1,
            column: 1,
            message: 'Error message',
            severity: 2,
            ruleId: 'some-rule',
          },
        ],
        usedDeprecatedRules: [],
      },
      {
        errorCount: 0,
        warningCount: 1,
        filePath: 'file-with-warning.ts',
        results: [],
        messages: [
          {
            line: 1,
            column: 1,
            message: 'Warning message',
            severity: 1,
            ruleId: 'some-rule',
          },
        ],
        usedDeprecatedRules: [],
      },
    ];
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['**/*.ts'],
        format: 'json',
      }),
    );
    // All three results should be passed to the formatter, including the clean file
    expect(mockFormatter.format).toHaveBeenCalledWith(mockReports);
  });

  it('should pass all lint results to the formatter even in quiet mode, but filter messages', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 1,
        filePath: 'file-with-warning.ts',
        results: [],
        messages: [
          {
            line: 1,
            column: 1,
            message: 'Warning message',
            severity: 1,
            ruleId: 'some-rule',
          },
        ],
        usedDeprecatedRules: [],
      },
      {
        errorCount: 1,
        warningCount: 1,
        filePath: 'file-with-error-and-warning.ts',
        results: [],
        messages: [
          {
            line: 1,
            column: 1,
            message: 'Error message',
            severity: 2,
            ruleId: 'error-rule',
          },
          {
            line: 2,
            column: 1,
            message: 'Warning message',
            severity: 1,
            ruleId: 'warning-rule',
          },
        ],
        usedDeprecatedRules: [],
      },
    ];
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['**/*.ts'],
        format: 'json',
        quiet: true,
      }),
    );
    // Both files should be passed to the formatter, but warnings should be filtered out
    expect(mockFormatter.format).toHaveBeenCalledWith([
      {
        errorCount: 0,
        warningCount: 1,
        filePath: 'file-with-warning.ts',
        results: [],
        messages: [], // Warning filtered out in quiet mode
        usedDeprecatedRules: [],
      },
      {
        errorCount: 1,
        warningCount: 1,
        filePath: 'file-with-error-and-warning.ts',
        results: [],
        messages: [
          {
            line: 1,
            column: 1,
            message: 'Error message',
            severity: 2,
            ruleId: 'error-rule',
          },
          // Warning filtered out in quiet mode
        ],
        usedDeprecatedRules: [],
      },
    ]);
  });

  describe('bundled results', () => {
    it('should log if there are errors or warnings', async () => {
      mockReports = [
        {
          errorCount: 1,
          warningCount: 4,
          results: [],
          messages: [],
          usedDeprecatedRules: [],
        },
        {
          errorCount: 3,
          warningCount: 6,
          results: [],
          messages: [],
          usedDeprecatedRules: [],
        },
      ];
      await runBuilder(
        createValidRunBuilderOptions({
          eslintConfig: './eslint.config.js',
          lintFilePatterns: ['includedFile1'],
          format: 'json',
          silent: false,
        }),
      );
      expect(console.error).toHaveBeenCalledWith(
        'Lint errors found in the listed files.\n',
      );
      expect(console.warn).toHaveBeenCalledWith(
        'Lint warnings found in the listed files.\n',
      );
    });
    it('should log if there are no warnings or errors', async () => {
      mockReports = [
        {
          errorCount: 0,
          warningCount: 0,
          results: [],
          messages: [],
          usedDeprecatedRules: [],
        },
        {
          errorCount: 0,
          warningCount: 0,
          results: [],
          messages: [],
          usedDeprecatedRules: [],
        },
      ];
      await runBuilder(
        createValidRunBuilderOptions({
          eslintConfig: './eslint.config.js',
          lintFilePatterns: ['includedFile1'],
          format: 'json',
          silent: false,
        }),
      );
      expect(console.error).not.toHaveBeenCalledWith(
        'Lint errors found in the listed files.\n',
      );
      expect(console.warn).not.toHaveBeenCalledWith(
        'Lint warnings found in the listed files.\n',
      );
      expect(console.info).toHaveBeenCalledWith('All files pass linting.\n');
    });
    it('should not log if the silent flag was passed', async () => {
      mockReports = [
        {
          errorCount: 1,
          warningCount: 4,
          results: [],
          messages: [],
          usedDeprecatedRules: [],
        },
        {
          errorCount: 3,
          warningCount: 6,
          results: [],
          messages: [],
          usedDeprecatedRules: [],
        },
      ];
      await runBuilder(
        createValidRunBuilderOptions({
          eslintConfig: './eslint.config.js',
          lintFilePatterns: ['includedFile1'],
          format: 'json',
          maxWarnings: 1,
          silent: true,
        }),
      );
      expect(console.error).not.toHaveBeenCalledWith(
        'Lint errors found in the listed files.\n',
      );
      expect(console.warn).not.toHaveBeenCalledWith(
        'Lint warnings found in the listed files.\n',
      );
    });
    it('should not log warnings if the quiet flag was passed', async () => {
      mockReports = [
        {
          errorCount: 0,
          warningCount: 4,
          results: [],
          messages: [
            {
              line: 0,
              column: 0,
              message: 'Mock warning message',
              severity: 1,
              ruleId: null,
            },
          ],
          usedDeprecatedRules: [],
        },
        {
          errorCount: 0,
          warningCount: 6,
          results: [],
          messages: [],
          usedDeprecatedRules: [],
        },
      ];
      await runBuilder(
        createValidRunBuilderOptions({
          eslintConfig: './eslint.config.js',
          lintFilePatterns: ['includedFile1'],
          format: 'json',
          quiet: true,
          silent: false,
        }),
      );
      expect(console.info).not.toHaveBeenCalledWith('Mock warning message\n');
      expect(console.error).not.toHaveBeenCalledWith(
        'Lint errors found in the listed files.\n',
      );
      expect(console.warn).not.toHaveBeenCalledWith(
        'Lint warnings found in the listed files.\n',
      );
      expect(console.info).toHaveBeenCalledWith('All files pass linting.\n');
    });
  });

  it('should be a success if there are no errors', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 4,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
      {
        errorCount: 0,
        warningCount: 6,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    const output = await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
      }),
    );
    expect(output.success).toBeTruthy();
  });

  it('should be a success if there are errors but the force flag is true', async () => {
    mockReports = [
      {
        errorCount: 2,
        warningCount: 4,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
      {
        errorCount: 3,
        warningCount: 6,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    const output = await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
        force: true,
      }),
    );
    expect(output.success).toBeTruthy();
  });

  it('should be a failure if there are errors and the force flag is false', async () => {
    mockReports = [
      {
        errorCount: 2,
        warningCount: 4,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
      {
        errorCount: 3,
        warningCount: 6,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    const output = await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
        force: false,
      }),
    );
    expect(output.success).toBeFalsy();
  });

  it('should be a failure if the amount of warnings exceeds the maxWarnings option', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 4,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
      {
        errorCount: 0,
        warningCount: 6,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    const output = await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        maxWarnings: 5,
      }),
    );
    expect(output.success).toBeFalsy();
  });

  it('should log too many warnings even if quiet flag was passed', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 1,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        quiet: true,
        maxWarnings: 0,
      }),
    );
    expect(console.error).toHaveBeenCalledWith(
      'Found 1 warnings, which exceeds your configured limit (0). Either increase your maxWarnings limit or fix some of the lint warnings.',
    );
  });

  it('should attempt to write the lint results to the output file, if specified', async () => {
    mockReports = [
      {
        errorCount: 2,
        warningCount: 4,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
      {
        errorCount: 3,
        warningCount: 6,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
        force: false,
        outputFile: 'a/b/c/outputFile1',
      }),
    );
    expect(fs.mkdirSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'a/b/c'),
      {
        recursive: true,
      },
    );
    expect(fs.writeFileSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'a/b/c/outputFile1'),
      mockFormatter.format(mockReports),
    );
  });

  it('should interpolate {projectName} placeholder in outputFile path', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 0,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
        outputFile: 'reports/{projectName}.json',
      }),
    );
    expect(fs.mkdirSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'reports'),
      {
        recursive: true,
      },
    );
    expect(fs.writeFileSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'reports/test-project.json'),
      mockFormatter.format(mockReports),
    );
  });

  it('should interpolate {projectRoot} placeholder in outputFile path', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 0,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
        outputFile: '{projectRoot}/lint-results.json',
      }),
    );
    expect(fs.mkdirSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'packages/test-project'),
      {
        recursive: true,
      },
    );
    expect(fs.writeFileSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'packages/test-project/lint-results.json'),
      mockFormatter.format(mockReports),
    );
  });

  it('should interpolate both {projectName} and {projectRoot} placeholders in outputFile path', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 0,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
        outputFile: '{projectRoot}/reports/{projectName}/results.json',
      }),
    );
    expect(fs.mkdirSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'packages/test-project/reports/test-project'),
      {
        recursive: true,
      },
    );
    expect(fs.writeFileSync).toHaveBeenCalledWith(
      join(
        testWorkspaceRoot,
        'packages/test-project/reports/test-project/results.json',
      ),
      mockFormatter.format(mockReports),
    );
  });

  it('should handle multiple occurrences of {projectName} placeholder', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 0,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
        outputFile: '{projectName}/reports/{projectName}.json',
      }),
    );
    expect(fs.mkdirSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'test-project/reports'),
      {
        recursive: true,
      },
    );
    expect(fs.writeFileSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'test-project/reports/test-project.json'),
      mockFormatter.format(mockReports),
    );
  });

  it('should handle {projectRoot} gracefully when getProjectMetadata fails', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 0,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    // Make getProjectMetadata throw an error to test the catch block
    mockGetProjectMetadata.mockRejectedValueOnce(
      new Error('Failed to get metadata'),
    );
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
        outputFile: '{projectRoot}/lint-results.json',
      }),
    );
    // When projectRoot is empty, it should clean up to just 'lint-results.json'
    expect(fs.writeFileSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'lint-results.json'),
      mockFormatter.format(mockReports),
    );
  });

  it('should clean up double slashes in interpolated outputFile paths', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 0,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];
    // Set projectRoot to empty to trigger cleanup logic
    mockGetProjectMetadata.mockReturnValueOnce({
      root: '',
      sourceRoot: '',
      projectType: 'application',
      name: 'test-project',
    });
    await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: './eslint.config.js',
        lintFilePatterns: ['includedFile1'],
        format: 'json',
        silent: true,
        outputFile: '{projectRoot}/reports/{projectName}/lint.json',
      }),
    );
    // Should clean up leading slash and double slashes: '/reports/test-project/lint.json' -> 'reports/test-project/lint.json'
    expect(fs.writeFileSync).toHaveBeenCalledWith(
      join(testWorkspaceRoot, 'reports/test-project/lint.json'),
      mockFormatter.format(mockReports),
    );
  });

  it('should pass stats option to resolveAndInstantiateESLint', async () => {
    await runBuilder(
      createValidRunBuilderOptions({
        stats: true,
      }),
    );

    expect(mockResolveAndInstantiateESLint).toHaveBeenCalledTimes(1);
    expect(mockResolveAndInstantiateESLint).toHaveBeenCalledWith(undefined, {
      stats: true, // stats pass through correctly
      lintFilePatterns: [],
      eslintConfig: null,
      exclude: ['excludedFile1'],
      fix: true,
      quiet: false,
      cache: true,
      cacheLocation: `cacheLocation1${sep}test-project`,
      cacheStrategy: 'content',
      format: 'stylish',
      force: false,
      silent: false,
      maxWarnings: -1,
      outputFile: null,
      noConfigLookup: null,
      concurrency: null,
      applySuppressions: false,
      suppressionsLocation: null,
    });
  });

  it('should use projectRoot to resolve eslint config path in error message when parserOptions.project error occurs', async () => {
    mockReports = [
      {
        errorCount: 0,
        warningCount: 0,
        results: [],
        messages: [],
        usedDeprecatedRules: [],
      },
    ];

    // Mock lintFiles to throw the specific TypeScript parser error
    const mockESLintInstance = {
      lintFiles: vi
        .fn()
        .mockRejectedValue(
          new Error(
            'You must therefore provide a value for the "parserOptions.project" property for @typescript-eslint/parser',
          ),
        ),
      loadFormatter: mockLoadFormatter,
      isPathIgnored: vi.fn().mockReturnValue(false),
    };

    mockResolveAndInstantiateESLint.mockResolvedValueOnce({
      ESLint: MockESLint,
      eslint: mockESLintInstance,
    });

    const expectedPath = join('packages', 'test-project', 'eslint.config.js');

    // Mock existsSync to return true for eslint.config.js in the project root
    vi.mocked(fs.existsSync).mockImplementation((path) => {
      const pathStr = String(path);
      if (pathStr.includes(expectedPath)) {
        return true;
      }
      return false;
    });

    const result = await runBuilder(
      createValidRunBuilderOptions({
        eslintConfig: null,
        lintFilePatterns: ['includedFile1'],
      }),
    );

    expect(result.success).toBe(false);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining(expectedPath),
    );
  });
  it('should correctly create the path for the suppressions file', async () => {
    await runBuilder(
      createValidRunBuilderOptions({
        applySuppressions: true,
        suppressionsLocation: './suppressions.json',
      }),
    );
    expect(mockResolveAndInstantiateESLint).toHaveBeenCalledWith(undefined, {
      lintFilePatterns: [],
      eslintConfig: null,
      exclude: ['excludedFile1'],
      fix: true,
      quiet: false,
      cache: true,
      cacheLocation: `cacheLocation1${sep}test-project`,
      cacheStrategy: 'content',
      format: 'stylish',
      force: false,
      silent: false,
      stats: false,
      maxWarnings: -1,
      outputFile: null,
      noConfigLookup: null,
      concurrency: null,
      applySuppressions: true,
      suppressionsLocation: join(testWorkspaceRoot, 'suppressions.json'),
    });
  });
});
