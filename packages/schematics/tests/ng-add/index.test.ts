import { Tree } from '@angular-devkit/schematics';
import {
  SchematicTestRunner,
  UnitTestTree,
} from '@angular-devkit/schematics/testing';
import * as path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';

const packageJSON = require('../../package.json');

const eslintVersion = packageJSON.devDependencies['eslint'];
const typescriptESLintVersion =
  packageJSON.devDependencies['@typescript-eslint/utils'];

const schematicRunner = new SchematicTestRunner(
  '@angular-eslint/schematics',
  path.join(__dirname, '../../dist/collection.json'),
);

describe('ng-add', () => {
  describe('eslint v9 and flat config', () => {
    let workspaceTree: UnitTestTree;

    beforeEach(() => {
      workspaceTree = new UnitTestTree(Tree.empty());
      workspaceTree.create(
        'package.json',
        JSON.stringify({ devDependencies: {} }),
      );
      workspaceTree.create('package-lock.json', JSON.stringify({}));
    });

    describe('standard workspace layout - single existing project', () => {
      beforeEach(() => {
        workspaceTree.create(
          'angular.json',
          JSON.stringify({
            $schema: './node_modules/@angular/cli/lib/config/schema.json',
            version: 1,
            newProjectRoot: 'projects',
            cli: {
              defaultCollection: '@schematics/angular',
            },
            projects: {
              foo: {
                projectType: 'application',
                schematics: {},
                root: '',
                sourceRoot: 'src',
                prefix: 'app',
                architect: {
                  build: {},
                  serve: {},
                  'extract-i18n': {},
                  test: {},
                  e2e: {},
                },
              },
            },
          }),
        );
      });

      it('should add relevant eslint, @angular-eslint and @typescript-eslint packages', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const projectPackageJSON = JSON.parse(
          tree.readContent('/package.json'),
        );
        const devDeps = projectPackageJSON.devDependencies;
        const deps = projectPackageJSON.dependencies || {};
        const scripts = projectPackageJSON.scripts;

        expect(scripts['lint']).toEqual('ng lint');

        expect(devDeps['eslint']).toEqual(`^${eslintVersion}`);

        // It should add the main angular-eslint package
        expect(devDeps['angular-eslint']).toEqual(packageJSON.version);

        // The lint builder is referenced directly from angular.json
        expect(devDeps['@angular-eslint/builder']).toEqual(packageJSON.version);

        // It should not explicitly add the other @angular-eslint/ dependency packages
        expect(devDeps['@angular-eslint/eslint-plugin']).toBeUndefined();
        expect(
          devDeps['@angular-eslint/eslint-plugin-template'],
        ).toBeUndefined();
        expect(devDeps['@angular-eslint/template-parser']).toBeUndefined();
        /**
         * Check that ng-add implementation successfully removes @angular-eslint/schematics
         * from dependencies as well as devDependencies
         */
        expect(devDeps['@angular-eslint/schematics']).toBeUndefined();
        expect(deps['@angular-eslint/schematics']).toBeUndefined();

        // It should add the typescript-eslint package
        expect(devDeps['typescript-eslint']).toEqual(typescriptESLintVersion);

        // It should not explicitly add the @typescript-eslint/ dependency packages
        expect(devDeps['@typescript-eslint/eslint-plugin']).toBeUndefined();
        expect(devDeps['@typescript-eslint/parser']).toBeUndefined();
        expect(devDeps['@typescript-eslint/utils']).toBeUndefined();
      });

      it('should remove the old defaultCollection property in angular.json', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const angularJson = JSON.parse(tree.readContent('/angular.json'));
        expect(angularJson.cli.defaultCollection).not.toBeDefined();
      });

      it('should set the schematicCollections in angular.json', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const angularJson = JSON.parse(tree.readContent('/angular.json'));
        expect(angularJson.cli.schematicCollections).toMatchInlineSnapshot(`
          [
            "angular-eslint",
          ]
        `);
      });

      it('should create the root eslint.config.js file', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const eslintConfig = tree.readContent('/eslint.config.js');
        expect(eslintConfig).toMatchInlineSnapshot(`
          "// @ts-check
          const eslint = require("@eslint/js");
          const { defineConfig } = require("eslint/config");
          const tseslint = require("typescript-eslint");
          const angular = require("angular-eslint");

          module.exports = defineConfig([
            {
              files: ["**/*.ts"],
              extends: [
                eslint.configs.recommended,
                tseslint.configs.recommended,
                tseslint.configs.stylistic,
                angular.configs.tsRecommended,
              ],
              processor: angular.processInlineTemplates,
              rules: {
                "@angular-eslint/directive-selector": [
                  "error",
                  {
                    type: "attribute",
                    prefix: "app",
                    style: "camelCase",
                  },
                ],
                "@angular-eslint/component-selector": [
                  "error",
                  {
                    type: "element",
                    prefix: "app",
                    style: "kebab-case",
                  },
                ],
              },
            },
            {
              files: ["**/*.html"],
              extends: [
                angular.configs.templateRecommended,
                angular.configs.templateAccessibility,
              ],
              rules: {},
            }
          ]);
          "
        `);
      });

      it('should create a type-checked root ESLint config when tseslintPreset is strictTypeChecked', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          { tseslintPreset: 'strictTypeChecked' },
          workspaceTree,
        );
        const eslintConfig = tree.readContent('/eslint.config.js');
        expect(eslintConfig).toContain('tseslint.configs.strictTypeChecked');
        expect(eslintConfig).toContain('tseslint.configs.stylisticTypeChecked');
        expect(eslintConfig).toContain('projectService: true');
        expect(eslintConfig).toContain(
          'Enable typed linting via the typescript-eslint Project Service',
        );
      });

      it('should create a strict root ESLint config without the Project Service', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          { tseslintPreset: 'strict' },
          workspaceTree,
        );
        const eslintConfig = tree.readContent('/eslint.config.js');
        expect(eslintConfig).toContain('tseslint.configs.strict');
        expect(eslintConfig).toContain('tseslint.configs.stylistic');
        expect(eslintConfig).not.toContain('projectService');
        expect(eslintConfig).not.toContain('TypeChecked');
      });

      it('should enable the Project Service on the root config when setParserOptionsProject is true', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          { setParserOptionsProject: true },
          workspaceTree,
        );
        const eslintConfig = tree.readContent('/eslint.config.js');
        expect(eslintConfig).toContain('tseslint.configs.recommended');
        expect(eslintConfig).toContain('projectService: true');
      });

      it('should warn when a type-checked preset is selected', async () => {
        const messages: string[] = [];
        const subscription = schematicRunner.logger.subscribe((entry) => {
          messages.push(`${entry.level}: ${entry.message}`);
        });
        await schematicRunner.runSchematic(
          'ng-add',
          { tseslintPreset: 'recommendedTypeChecked' },
          workspaceTree,
        );
        subscription.unsubscribe();
        expect(
          messages.some((message) =>
            message.includes(
              'Typed linting is enabled because tseslintPreset="recommendedTypeChecked"',
            ),
          ),
        ).toBe(true);
      });
    });

    describe('workspace created with `--create-application=false` - no existings projects', () => {
      beforeEach(() => {
        workspaceTree.create(
          'angular.json',
          JSON.stringify({
            $schema: './node_modules/@angular/cli/lib/config/schema.json',
            version: 1,
            newProjectRoot: 'projects',
            projects: {},
          }),
        );
      });

      it('should add relevant eslint, @angular-eslint and @typescript-eslint packages', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const projectPackageJSON = JSON.parse(
          tree.readContent('/package.json'),
        );
        const devDeps = projectPackageJSON.devDependencies;
        const deps = projectPackageJSON.dependencies || {};
        const scripts = projectPackageJSON.scripts;

        expect(scripts['lint']).toEqual('ng lint');

        expect(devDeps['eslint']).toEqual(`^${eslintVersion}`);

        // It should add the main angular-eslint package
        expect(devDeps['angular-eslint']).toEqual(packageJSON.version);

        // The lint builder is referenced directly from angular.json
        expect(devDeps['@angular-eslint/builder']).toEqual(packageJSON.version);

        // It should not explicitly add the other @angular-eslint/ dependency packages
        expect(devDeps['@angular-eslint/eslint-plugin']).toBeUndefined();
        expect(
          devDeps['@angular-eslint/eslint-plugin-template'],
        ).toBeUndefined();
        expect(devDeps['@angular-eslint/template-parser']).toBeUndefined();
        /**
         * Check that ng-add implementation successfully removes @angular-eslint/schematics
         * from dependencies as well as devDependencies
         */
        expect(devDeps['@angular-eslint/schematics']).toBeUndefined();
        expect(deps['@angular-eslint/schematics']).toBeUndefined();

        // It should add the typescript-eslint package
        expect(devDeps['typescript-eslint']).toEqual(typescriptESLintVersion);

        // It should not explicitly add the @typescript-eslint/ dependency packages
        expect(devDeps['@typescript-eslint/eslint-plugin']).toBeUndefined();
        expect(devDeps['@typescript-eslint/parser']).toBeUndefined();
        expect(devDeps['@typescript-eslint/utils']).toBeUndefined();
      });

      it('should remove the old defaultCollection property in angular.json', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const angularJson = JSON.parse(tree.readContent('/angular.json'));
        expect(angularJson.cli.defaultCollection).not.toBeDefined();
      });

      it('should set the schematicCollections in angular.json', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const angularJson = JSON.parse(tree.readContent('/angular.json'));
        expect(angularJson.cli.schematicCollections).toMatchInlineSnapshot(`
          [
            "angular-eslint",
          ]
        `);
      });

      it('should create the root eslint.config.js file', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const eslintConfig = tree.readContent('/eslint.config.js');
        expect(eslintConfig).toMatchInlineSnapshot(`
          "// @ts-check
          const eslint = require("@eslint/js");
          const { defineConfig } = require("eslint/config");
          const tseslint = require("typescript-eslint");
          const angular = require("angular-eslint");

          module.exports = defineConfig([
            {
              files: ["**/*.ts"],
              extends: [
                eslint.configs.recommended,
                tseslint.configs.recommended,
                tseslint.configs.stylistic,
                angular.configs.tsRecommended,
              ],
              processor: angular.processInlineTemplates,
              rules: {},
            },
            {
              files: ["**/*.html"],
              extends: [
                angular.configs.templateRecommended,
                angular.configs.templateAccessibility,
              ],
              rules: {},
            }
          ]);
          "
        `);
      });

      it('should apply tseslintPreset to the root config when there are no projects', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          { tseslintPreset: 'strictTypeChecked' },
          workspaceTree,
        );
        const eslintConfig = tree.readContent('/eslint.config.js');
        expect(eslintConfig).toContain('tseslint.configs.strictTypeChecked');
        expect(eslintConfig).toContain('projectService: true');
        expect(eslintConfig).not.toContain(
          '@angular-eslint/directive-selector',
        );
      });
    });

    describe('workspace created with `--create-application=false` - one existing project', () => {
      beforeEach(() => {
        workspaceTree.create(
          'angular.json',
          JSON.stringify({
            $schema: './node_modules/@angular/cli/lib/config/schema.json',
            version: 1,
            newProjectRoot: 'projects',
            projects: {
              foo: {
                projectType: 'application',
                schematics: {
                  '@schematics/angular:application': {
                    strict: true,
                  },
                },
                root: 'projects/temp',
                sourceRoot: 'projects/temp/src',
                prefix: 'app',
                architect: {
                  build: {},
                  serve: {},
                  'extract-i18n': {},
                  test: {},
                },
              },
            },
          }),
        );
      });

      it('should add relevant eslint, @angular-eslint and @typescript-eslint packages', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const projectPackageJSON = JSON.parse(
          tree.readContent('/package.json'),
        );
        const devDeps = projectPackageJSON.devDependencies;
        const deps = projectPackageJSON.dependencies || {};
        const scripts = projectPackageJSON.scripts;

        expect(scripts['lint']).toEqual('ng lint');

        expect(devDeps['eslint']).toEqual(`^${eslintVersion}`);

        // It should add the main angular-eslint package
        expect(devDeps['angular-eslint']).toEqual(packageJSON.version);

        // The lint builder is referenced directly from angular.json
        expect(devDeps['@angular-eslint/builder']).toEqual(packageJSON.version);

        // It should not explicitly add the other @angular-eslint/ dependency packages
        expect(devDeps['@angular-eslint/eslint-plugin']).toBeUndefined();
        expect(
          devDeps['@angular-eslint/eslint-plugin-template'],
        ).toBeUndefined();
        expect(devDeps['@angular-eslint/template-parser']).toBeUndefined();
        /**
         * Check that ng-add implementation successfully removes @angular-eslint/schematics
         * from dependencies as well as devDependencies
         */
        expect(devDeps['@angular-eslint/schematics']).toBeUndefined();
        expect(deps['@angular-eslint/schematics']).toBeUndefined();

        // It should add the typescript-eslint package
        expect(devDeps['typescript-eslint']).toEqual(typescriptESLintVersion);

        // It should not explicitly add the @typescript-eslint/ dependency packages
        expect(devDeps['@typescript-eslint/eslint-plugin']).toBeUndefined();
        expect(devDeps['@typescript-eslint/parser']).toBeUndefined();
        expect(devDeps['@typescript-eslint/utils']).toBeUndefined();
      });

      it('should remove the old defaultCollection property in angular.json', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const angularJson = JSON.parse(tree.readContent('/angular.json'));
        expect(angularJson.cli.defaultCollection).not.toBeDefined();
      });

      it('should set the schematicCollections in angular.json', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const angularJson = JSON.parse(tree.readContent('/angular.json'));
        expect(angularJson.cli.schematicCollections).toMatchInlineSnapshot(`
          [
            "angular-eslint",
          ]
        `);
      });

      it('should create the root eslint.config.js file', async () => {
        const tree = await schematicRunner.runSchematic(
          'ng-add',
          {},
          workspaceTree,
        );
        const eslintConfig = tree.readContent('/eslint.config.js');
        expect(eslintConfig).toMatchInlineSnapshot(`
          "// @ts-check
          const eslint = require("@eslint/js");
          const { defineConfig } = require("eslint/config");
          const tseslint = require("typescript-eslint");
          const angular = require("angular-eslint");

          module.exports = defineConfig([
            {
              files: ["**/*.ts"],
              extends: [
                eslint.configs.recommended,
                tseslint.configs.recommended,
                tseslint.configs.stylistic,
                angular.configs.tsRecommended,
              ],
              processor: angular.processInlineTemplates,
              rules: {
                "@angular-eslint/directive-selector": [
                  "error",
                  {
                    type: "attribute",
                    prefix: "app",
                    style: "camelCase",
                  },
                ],
                "@angular-eslint/component-selector": [
                  "error",
                  {
                    type: "element",
                    prefix: "app",
                    style: "kebab-case",
                  },
                ],
              },
            },
            {
              files: ["**/*.html"],
              extends: [
                angular.configs.templateRecommended,
                angular.configs.templateAccessibility,
              ],
              rules: {},
            }
          ]);
          "
        `);
      });
    });
  });

  describe('Angular major compatibility feedback', () => {
    let workspaceTree: UnitTestTree;

    beforeEach(() => {
      workspaceTree = new UnitTestTree(Tree.empty());
      workspaceTree.create(
        'angular.json',
        JSON.stringify({
          version: 1,
          newProjectRoot: 'projects',
          projects: {},
        }),
      );
    });

    it('should error and tell the user what to rerun when the workspace Angular major does not match', async () => {
      workspaceTree.create(
        'package.json',
        JSON.stringify({
          dependencies: { '@angular/core': '^21.2.0' },
          devDependencies: { '@angular/cli': '21.2.0' },
        }),
      );
      let error: unknown;
      try {
        await schematicRunner.runSchematic('ng-add', {}, workspaceTree);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(Error);
      const message = (error as Error).message;
      expect(message).toContain(
        'angular-eslint v22 is intended for Angular v22',
      );
      expect(message).toContain('@angular/core@^21.2.0 (v21)');
      expect(message).toContain('@angular/cli@21.2.0 (v21)');
      expect(message).toContain('ng add angular-eslint@21');
      expect(message).toContain('ng add @angular-eslint/schematics@21');
      expect(message).toContain('ANGULAR_VERSION_SUPPORT.md');
    });

    it('should not modify the workspace when the Angular major does not match', async () => {
      const originalPackageJson = JSON.stringify({
        dependencies: { '@angular/core': '^21.2.0' },
        devDependencies: { '@angular/cli': '21.2.0' },
      });
      workspaceTree.create('package.json', originalPackageJson);
      await expect(
        schematicRunner.runSchematic('ng-add', {}, workspaceTree),
      ).rejects.toThrow('ng add angular-eslint@21');
      expect(workspaceTree.readContent('package.json')).toBe(
        originalPackageJson,
      );
      expect(workspaceTree.exists('eslint.config.js')).toBe(false);
    });

    it('should confirm when the workspace Angular major matches', async () => {
      workspaceTree.create(
        'package.json',
        JSON.stringify({
          dependencies: { '@angular/core': '^22.1.0' },
          devDependencies: {},
        }),
      );
      const messages: string[] = [];
      const subscription = schematicRunner.logger.subscribe((entry) => {
        messages.push(`${entry.level}: ${entry.message}`);
      });
      await schematicRunner.runSchematic('ng-add', {}, workspaceTree);
      subscription.unsubscribe();
      expect(
        messages.some((message) =>
          message.includes(
            "angular-eslint v22 matches this workspace's Angular v22.",
          ),
        ),
      ).toBe(true);
    });

    it('should stay quiet when Angular is not declared', async () => {
      workspaceTree.create(
        'package.json',
        JSON.stringify({ devDependencies: {} }),
      );
      const messages: string[] = [];
      const subscription = schematicRunner.logger.subscribe((entry) => {
        messages.push(entry.message);
      });
      await schematicRunner.runSchematic('ng-add', {}, workspaceTree);
      subscription.unsubscribe();
      expect(
        messages.some((message) => message.includes('angular-eslint v22')),
      ).toBe(false);
    });
  });
});
