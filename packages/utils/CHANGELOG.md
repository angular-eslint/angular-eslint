## 22.9.1 (2027-01-01)

### 🩹 Fixes

- **eslint-plugin:** [use-lifecycle-interface, use-pipe-transform-interface] keep type arguments of the base class ([#3462](https://github.com/angular-eslint/angular-eslint/pull/3462))
- **eslint-plugin:** speed up no-output-native and no-output-on-prefix selectors ([#3461](https://github.com/angular-eslint/angular-eslint/pull/3461))
- update typescript-eslint packages to v8.77.0 ([#3466](https://github.com/angular-eslint/angular-eslint/pull/3466))

### ❤️ Thank You

- AI-JamesHenry @AI-JamesHenry
- Cohesive-Staff-Envelope @Cohesive-Staff-Envelope
- tlebreton

## 22.9.0 (2026-12-22)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 22.8.0 (2026-11-18)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 22.7.0 (2026-11-15)

### 🩹 Fixes

- **eslint-plugin:** [no-input-prefix] check signal and model inputs ([#3331](https://github.com/angular-eslint/angular-eslint/pull/3331))

### ❤️ Thank You

- Daniel Pinto @Cayan

## 22.6.0 (2026-10-11)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 22.5.0 (2026-09-07)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 22.4.0 (2026-09-07)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 22.3.0 (2026-09-07)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 22.2.0 (2026-08-30)

### 🚀 Features

- **eslint-plugin:** add allowExplicitOnPush option, auto-remove explicit OnPush when false ([#3153](https://github.com/angular-eslint/angular-eslint/pull/3153))

### ❤️ Thank You

- Evgeny Stepanovych @undsoft

## 22.1.0 (2026-07-12)

### 🚀 Features

- **eslint-plugin:** add `prefer-service-decorator` rule ([#3073](https://github.com/angular-eslint/angular-eslint/pull/3073))

### ❤️ Thank You

- Guillaume DROUARD

# 22.0.0 (2026-06-07)

### 🚀 Features

- support the Angular v22 @Service decorator ([#3057](https://github.com/angular-eslint/angular-eslint/pull/3057))
- ⚠️ drop support for eslint v8 and legacy eslintrc config format ([#3056](https://github.com/angular-eslint/angular-eslint/pull/3056))

### ⚠️ Breaking Changes

- drop support for eslint v8 and legacy eslintrc config format ([#3056](https://github.com/angular-eslint/angular-eslint/pull/3056))

### ❤️ Thank You

- James Henry @JamesHenry

## 21.4.0 (2026-05-13)

### 🩹 Fixes

- **eslint-plugin:** append fixes in prefer-on-push-change-detection, use-injectable-provided-in ([#2969](https://github.com/angular-eslint/angular-eslint/pull/2969))

### ❤️ Thank You

- Evgeny Stepanovych @undsoft

## 21.3.1 (2026-03-17)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 21.3.0 (2026-03-05)

### 🚀 Features

- add support for ESLint v10 ([#2903](https://github.com/angular-eslint/angular-eslint/pull/2903))

### ❤️ Thank You

- Jason Weinzierl

## 21.2.0 (2026-01-29)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 21.1.0 (2025-12-08)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 21.0.1 (2025-11-23)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

# 21.0.0 (2025-11-22)

### 🩹 Fixes

- ⚠️ **eslint-plugin:** make component-selector and directive-selector configurations strict and clear ([938362cb](https://github.com/angular-eslint/angular-eslint/commit/938362cb))

### ⚠️ Breaking Changes

- **eslint-plugin:** make component-selector and directive-selector configurations strict and clear ([938362cb](https://github.com/angular-eslint/angular-eslint/commit/938362cb))
  The selector validation logic has been updated to be more strict and
  predictable:
  Default Prefix Change:
  - Both component-selector and directive-selector now default to prefix: 'app' to match
    Angular CLI defaults
  - This means selectors without the 'app' prefix will now fail validation unless a
    different prefix is explicitly configured
    Style and Prefix Validation Changes:
  - Single-word selectors (e.g., 'appselector') are now appropriately considered valid for
    both camelCase and kebab-case styles
  - Style validation is now completely independent from prefix validation
  - When a prefix is defined and found in a selector, the rule now correctly validates
    whether the prefix is properly separated according to the style:
    - For kebab-case: prefix must be followed by a hyphen (e.g., 'app-selector' ✓,
      'appselector' ✗)
    - For camelCase: prefix must be followed by an uppercase letter (e.g., 'appSelector' ✓,
      'appselector' ✗)
      Changes to error reporting:
  - Selectors that have valid style but improper prefix usage now report 'prefixFailure'
    instead of 'styleAndPrefixFailure'
  - Example: 'sgggg-bar' with prefix 'sg' and style 'kebab-case' now reports
    'prefixFailure' (valid kebab-case, but prefix not properly separated)
    Migration Guide:
  - If you have components/directives without prefixes that were previously passing, either:
    1. Add the 'app' prefix to your selectors
    2. Configure a different prefix that matches your existing selectors
    3. Explicitly set prefix: [] or prefix: '' in your ESLint config to disable prefix checking
       These changes make the rules more predictable and align better with developer expectations
       while maintaining compatibility with Angular's compiler requirements for web components.

### ❤️ Thank You

- JamesHenry @JamesHenry

## 20.7.0 (2025-11-22)

### 🩹 Fixes

- **eslint-plugin:** false negatives in pipe-prefix, component-selector and directive-selector when linting selectors that only contain a prefix ([#2769](https://github.com/angular-eslint/angular-eslint/pull/2769))

### ❤️ Thank You

- Evgeny Stepanovych @undsoft

## 20.6.0 (2025-11-09)

### 🚀 Features

- **eslint-plugin:** support multiple configs for component-selector and directive-selector ([#2762](https://github.com/angular-eslint/angular-eslint/pull/2762))

### ❤️ Thank You

- James Henry @JamesHenry

## 20.5.2 (2025-11-08)

### 🩹 Fixes

- **eslint-plugin-template:** [use-lifecycle-interface] fix fixer when class contains generics ([#2749](https://github.com/angular-eslint/angular-eslint/pull/2749))

### ❤️ Thank You

- Evgeny Stepanovych @undsoft

## 20.5.1 (2025-11-03)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 20.5.0 (2025-10-27)

### 🚀 Features

- **eslint-plugin:** add rule prefer-host-metadata-property ([#2615](https://github.com/angular-eslint/angular-eslint/pull/2615))

### ❤️ Thank You

- jase @jase88

## 20.4.0 (2025-10-12)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 20.3.0 (2025-09-14)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 20.2.0 (2025-08-22)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 20.1.1 (2025-06-19)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 20.1.0 (2025-06-16)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

# 20.0.0 (2025-06-06)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 19.8.0 (2025-06-06)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 19.7.1 (2025-06-03)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 19.7.0 (2025-06-02)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 19.6.0 (2025-05-27)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 19.5.0 (2025-05-25)

### 🚀 Features

- **eslint-plugin:** introduce sort keys in type-decorator rule ([#2187](https://github.com/angular-eslint/angular-eslint/pull/2187))

### ❤️ Thank You

- Benjamin Schäublin

## 19.4.0 (2025-05-08)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 19.3.0 (2025-03-22)

This was a version bump only for @angular-eslint/utils to align it with other projects, there were no code changes.

## 19.2.1 (2025-03-08)

This was a version bump only for utils to align it with other projects, there were no code changes.

## 19.2.0 (2025-03-02)

### 🩹 Fixes

- **eslint-plugin:** [no-output-native] update native event names ([#2236](https://github.com/angular-eslint/angular-eslint/pull/2236))
- **eslint-plugin-template:** find inline templates on components in blocks ([#2238](https://github.com/angular-eslint/angular-eslint/pull/2238))

### ❤️ Thank You

- Dave @reduckted

## 19.1.0 (2025-02-09)

This was a version bump only for utils to align it with other projects, there were no code changes.

## 19.0.2 (2024-12-10)

This was a version bump only for utils to align it with other projects, there were no code changes.

## 19.0.1 (2024-12-06)

This was a version bump only for utils to align it with other projects, there were no code changes.

# 19.0.0 (2024-11-29)

This was a version bump only for utils to align it with other projects, there were no code changes.

## 18.4.3 (2024-11-29)

This was a version bump only for utils to align it with other projects, there were no code changes.

## 18.4.2 (2024-11-23)

### 🩹 Fixes

- **eslint-plugin:** fix placement of lifecycle interface for subclasses ([#1965](https://github.com/angular-eslint/angular-eslint/pull/1965))
- **eslint-plugin:** handle `output()` and `input()` functions in various rules ([#2098](https://github.com/angular-eslint/angular-eslint/pull/2098))

### ❤️ Thank You

- Aleksandr Martirosyan
- Dave @reduckted

## 18.4.1 (2024-11-18)

This was a version bump only for utils to align it with other projects, there were no code changes.

## 18.4.0 (2024-10-21)

### 🩹 Fixes

- update typescript-eslint packages to v8.10.0 ([#2046](https://github.com/angular-eslint/angular-eslint/pull/2046))
- **eslint-plugin:** update list of native events ([#1881](https://github.com/angular-eslint/angular-eslint/pull/1881))

### ❤️ Thank You

- Dementii K @demkalkov

## 18.3.1 (2024-09-11)

This was a version bump only for utils to align it with other projects, there were no code changes.

## 18.3.0 (2024-08-13)

This was a version bump only for utils to align it with other projects, there were no code changes.

## 18.2.0 (2024-07-31)

### 🚀 Features

- update typescript-eslint to v8 stable, eslint v9.8.0

### ❤️ Thank You

- James Henry

## 18.1.0 (2024-07-01)

### 🩹 Fixes

- update typescript-eslint packages to v8.0.0-alpha.37

### ❤️ Thank You

- Christian Svensson
- Daniel Kimmich
- Dave
- Martijn van der Meij
- Maximilian Main

## 18.0.1 (2024-05-30)

### 🩹 Fixes

- move typescript-eslint packages to peerDeps, consistently allow v7 and v8

### ❤️ Thank You

- James Henry

# 18.0.0 (2024-05-29)

### 🚀 Features

- ⚠️ angular-eslint v18

#### ⚠️ Breaking Changes

- ⚠️ angular-eslint v18

### ❤️ Thank You

- James Henry

## 17.5.2 (2024-05-28)

### 🩹 Fixes

- update typescript-eslint packages to v7.11.0

## 17.5.1 (2024-05-23)

### 🩹 Fixes

- update dependency @angular/compiler to v17.3.10

## 17.5.0 (2024-05-22)

### 🩹 Fixes

- update dependency @angular/compiler to v17.3.9

- update typescript-eslint packages to v7.10.0

### ❤️ Thank You

- Auke Bruinsma
- Jonathan Kolberg
- m-akinc
- Mateusz

## 17.4.1 (2024-05-15)

### 🩹 Fixes

- update dependency @angular/compiler to v17.3.8

### ❤️ Thank You

- James Henry

## 17.4.0 (2024-05-07)

### 🩹 Fixes

- update dependency @angular/compiler to v17.3.4

- update dependency eslint-scope to v8.0.1

- update typescript-eslint packages to v7.6.0

- update typescript-eslint packages to v7.7.0

- update dependency @angular/compiler to v17.3.6

- update typescript-eslint packages to v7.8.0

### ❤️ Thank You

- “JamesHenry”
- Adrian Baran
- Brad Kovach

## 17.3.0 (2024-03-15)

### 🩹 Fixes

- update dependency tmp to v0.2.3

- migrate to nx 18

- update dependency ignore to v5.3.1

- update dependency eslint to v8.57.0

- update typescript-eslint packages to v7 (major)

- update dependency @angular/compiler to v17.3.0

- output declaration files in all packages

### ❤️ Thank You

- Christian Svensson
- Dave
- James Henry
- Joey Jacobs
- Luis Estevez

## 17.2.1 (2024-01-20)

### 🩹 Fixes

- update typescript-eslint packages to v6.18.1

- update typescript-eslint packages to v6.19.0

- update dependency @angular/compiler to v17.1.0

### ❤️ Thank You

- Adam Reisinger
- Matt Lewis

## 17.2.0 (2024-01-06)

### 🚀 Features

- **eslint-plugin:** [no-async-lifecycle-method] add rule

### 🩹 Fixes

- update dependency eslint to v8.56.0

- update typescript-eslint packages to v6.18.0

- update dependency @angular/compiler to v17.0.8

- update dependency eslint-scope to v8

### ❤️ Thank You

- Matt Lewis
- Steven Chim

## 17.1.1

### 🩹 Fixes

- update nrwl monorepo to v17.1.3

- update typescript-eslint packages to v6.12.0

- update dependency ignore to v5.3.0

- update dependency eslint to v8.54.0

- update typescript-eslint packages to v6.13.0

- update typescript-eslint packages to v6.13.1

### ❤️ Thank You

- Christian Svensson
- Daniel Kimmich
- Luis Estevez

## 17.1.0

This was a version bump only for utils to align it with other projects, there were no code changes.

# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [17.0.1](https://github.com/angular-eslint/angular-eslint/compare/v17.0.0...v17.0.1) (2023-11-09)

**Note:** Version bump only for package @angular-eslint/utils

# [17.0.0](https://github.com/angular-eslint/angular-eslint/compare/v16.3.1...v17.0.0) (2023-11-08)

**Note:** Version bump only for package @angular-eslint/utils

## [16.3.1](https://github.com/angular-eslint/angular-eslint/compare/v16.3.0...v16.3.1) (2023-11-08)

**Note:** Version bump only for package @angular-eslint/utils

# [16.3.0](https://github.com/angular-eslint/angular-eslint/compare/v16.2.0...v16.3.0) (2023-11-08)

**Note:** Version bump only for package @angular-eslint/utils

# [16.2.0](https://github.com/angular-eslint/angular-eslint/compare/v16.1.2...v16.2.0) (2023-09-17)

### Features

- **eslint-plugin:** [sort-lifecycle-methods] add rule ([#1320](https://github.com/angular-eslint/angular-eslint/issues/1320)) ([47f7975](https://github.com/angular-eslint/angular-eslint/commit/47f7975aefb18e81aac5919f6586054d65b84f6f))

## [16.1.2](https://github.com/angular-eslint/angular-eslint/compare/v16.1.1...v16.1.2) (2023-09-04)

**Note:** Version bump only for package @angular-eslint/utils

## [16.1.1](https://github.com/angular-eslint/angular-eslint/compare/v16.1.0...v16.1.1) (2023-08-20)

**Note:** Version bump only for package @angular-eslint/utils

# [16.1.0](https://github.com/angular-eslint/angular-eslint/compare/v16.0.3...v16.1.0) (2023-07-12)

### Bug Fixes

- update typescript-eslint packages to v5.59.8 ([#1393](https://github.com/angular-eslint/angular-eslint/issues/1393)) ([5b0e87e](https://github.com/angular-eslint/angular-eslint/commit/5b0e87e47756685e2b71fb29d4657cbe715496b6))
- update typescript-eslint packages to v5.59.9 ([#1420](https://github.com/angular-eslint/angular-eslint/issues/1420)) ([fdd817f](https://github.com/angular-eslint/angular-eslint/commit/fdd817f706031826c921013f750331b3342053ed))
- update typescript-eslint packages to v5.62.0 ([#1444](https://github.com/angular-eslint/angular-eslint/issues/1444)) ([4affbf4](https://github.com/angular-eslint/angular-eslint/commit/4affbf421f92528b5616c2b3cd60373b136374c7))

## [16.0.3](https://github.com/angular-eslint/angular-eslint/compare/v16.0.2...v16.0.3) (2023-05-29)

### Bug Fixes

- update typescript-eslint packages to v5.59.7 ([#1392](https://github.com/angular-eslint/angular-eslint/issues/1392)) ([cf40e34](https://github.com/angular-eslint/angular-eslint/commit/cf40e349943ec8acf97515dec344099a24f9c2c5))

## [16.0.2](https://github.com/angular-eslint/angular-eslint/compare/v16.0.1...v16.0.2) (2023-05-17)

**Note:** Version bump only for package @angular-eslint/utils

## [16.0.1](https://github.com/angular-eslint/angular-eslint/compare/v16.0.0...v16.0.1) (2023-05-03)

**Note:** Version bump only for package @angular-eslint/utils

# [16.0.0](https://github.com/angular-eslint/angular-eslint/compare/v16.0.0-alpha.1...v16.0.0) (2023-05-03)

**Note:** Version bump only for package @angular-eslint/utils

## [15.2.1](https://github.com/angular-eslint/angular-eslint/compare/v15.2.0...v15.2.1) (2023-02-10)

### Bug Fixes

- update typescript-eslint packages to v5.48.2 ([#1278](https://github.com/angular-eslint/angular-eslint/issues/1278)) ([69d56a7](https://github.com/angular-eslint/angular-eslint/commit/69d56a7dfac576bff136329ce46917a8257a6aab))

# [15.2.0](https://github.com/angular-eslint/angular-eslint/compare/v15.1.0...v15.2.0) (2023-01-14)

### Bug Fixes

- **eslint-plugin:** [component-selector] enhance check for prefix and kebab-case ([#1250](https://github.com/angular-eslint/angular-eslint/issues/1250)) ([16827e4](https://github.com/angular-eslint/angular-eslint/commit/16827e4cfb203de588a4a0b7adf0eadc56542b38))
- update typescript-eslint packages to v5.45.1 ([#1239](https://github.com/angular-eslint/angular-eslint/issues/1239)) ([abb7f79](https://github.com/angular-eslint/angular-eslint/commit/abb7f794b685a57ce696db9624a2ce66f81c6b4b))
- update typescript-eslint packages to v5.48.1 ([#1255](https://github.com/angular-eslint/angular-eslint/issues/1255)) ([11151d1](https://github.com/angular-eslint/angular-eslint/commit/11151d17dc82d04276169e3c898e2aa7f11136b1))
- **utils:** use test case filename when specified ([#1259](https://github.com/angular-eslint/angular-eslint/issues/1259)) ([37bfd14](https://github.com/angular-eslint/angular-eslint/commit/37bfd14cfa14e213c13bad5fe87c057487bac6c3))
- **utils:** use tsconfigRootDir as root dir when specified ([#1260](https://github.com/angular-eslint/angular-eslint/issues/1260)) ([19fe26c](https://github.com/angular-eslint/angular-eslint/commit/19fe26cbad8047567f939e7a6f8b910b42439f54))

# [15.1.0](https://github.com/angular-eslint/angular-eslint/compare/v15.0.0...v15.1.0) (2022-11-24)

### Bug Fixes

- update typescript-eslint packages to v5.44.0 ([#1222](https://github.com/angular-eslint/angular-eslint/issues/1222)) ([5750e3a](https://github.com/angular-eslint/angular-eslint/commit/5750e3af9c7d9b91f5f4cd2fb524625b215bf4b0))

# [15.0.0](https://github.com/angular-eslint/angular-eslint/compare/v15.0.0-alpha.5...v15.0.0) (2022-11-20)

**Note:** Version bump only for package @angular-eslint/utils

# [14.4.0](https://github.com/angular-eslint/angular-eslint/compare/v14.3.1...v14.4.0) (2022-11-20)

### Features

- **utils:** export template parser services ([#1211](https://github.com/angular-eslint/angular-eslint/issues/1211)) ([34a62d2](https://github.com/angular-eslint/angular-eslint/commit/34a62d25f02716eb0d55f095ce732876a4f7590b))

## [14.3.1](https://github.com/angular-eslint/angular-eslint/compare/v14.3.0...v14.3.1) (2022-11-20)

**Note:** Version bump only for package @angular-eslint/utils

# [14.3.0](https://github.com/angular-eslint/angular-eslint/compare/v14.2.0...v14.3.0) (2022-11-17)

**Note:** Version bump only for package @angular-eslint/utils

# [14.2.0](https://github.com/angular-eslint/angular-eslint/compare/v14.1.2...v14.2.0) (2022-11-15)

### Bug Fixes

- update typescript-eslint packages to v5.38.1 ([#1152](https://github.com/angular-eslint/angular-eslint/issues/1152)) ([8f6d0ef](https://github.com/angular-eslint/angular-eslint/commit/8f6d0ef1048eac4113cb3efe53ed466b50aff056))
- update typescript-eslint packages to v5.43.0 ([#1190](https://github.com/angular-eslint/angular-eslint/issues/1190)) ([2a4716a](https://github.com/angular-eslint/angular-eslint/commit/2a4716abd83230c2fe4c3ba377fc4fbe527d7b12))

### Features

- update typescript-eslint packages to v5.38.0 ([#1140](https://github.com/angular-eslint/angular-eslint/issues/1140)) ([85b4b47](https://github.com/angular-eslint/angular-eslint/commit/85b4b47acea84ae8f633f348805e22aea36de113))

## [14.1.2](https://github.com/angular-eslint/angular-eslint/compare/v14.1.1...v14.1.2) (2022-09-21)

**Note:** Version bump only for package @angular-eslint/utils

## [14.1.1](https://github.com/angular-eslint/angular-eslint/compare/v14.1.0...v14.1.1) (2022-09-18)

**Note:** Version bump only for package @angular-eslint/utils

# [14.1.0](https://github.com/angular-eslint/angular-eslint/compare/v14.0.4...v14.1.0) (2022-09-18)

### Features

- update typescript-eslint packages to v5.37.0 ([#1138](https://github.com/angular-eslint/angular-eslint/issues/1138)) ([96435a8](https://github.com/angular-eslint/angular-eslint/commit/96435a881f40ca9a124c8f44009a6f656f31e1f2))

## [14.0.4](https://github.com/angular-eslint/angular-eslint/compare/v14.0.3...v14.0.4) (2022-09-08)

### Bug Fixes

- support TS 4.8 with Angular 14.2, update dependencies ([#1123](https://github.com/angular-eslint/angular-eslint/issues/1123)) ([a780b59](https://github.com/angular-eslint/angular-eslint/commit/a780b592b42a61f149ae3d1d0f5c55808cb755df))

## [14.0.3](https://github.com/angular-eslint/angular-eslint/compare/v14.0.2...v14.0.3) (2022-08-23)

**Note:** Version bump only for package @angular-eslint/utils

## [14.0.2](https://github.com/angular-eslint/angular-eslint/compare/v14.0.1...v14.0.2) (2022-07-09)

**Note:** Version bump only for package @angular-eslint/utils

## [14.0.1](https://github.com/angular-eslint/angular-eslint/compare/v14.0.0...v14.0.1) (2022-07-08)

**Note:** Version bump only for package @angular-eslint/utils

# [14.0.0](https://github.com/angular-eslint/angular-eslint/compare/v13.5.0...v14.0.0) (2022-06-23)

### Features

- update typescript-eslint packages to v5.28.0 ([#1045](https://github.com/angular-eslint/angular-eslint/issues/1045)) ([9e8c340](https://github.com/angular-eslint/angular-eslint/commit/9e8c3406de716d1d5e7f45e06b06700af3861f65))
- update typescript-eslint packages to v5.29.0 ([#1063](https://github.com/angular-eslint/angular-eslint/issues/1063)) ([02856cb](https://github.com/angular-eslint/angular-eslint/commit/02856cbc6116491eaa634a3cbdcd38d6bffda64c))

# [13.5.0](https://github.com/angular-eslint/angular-eslint/compare/v13.4.0...v13.5.0) (2022-06-12)

**Note:** Version bump only for package @angular-eslint/utils

# [13.4.0](https://github.com/angular-eslint/angular-eslint/compare/v13.3.0...v13.4.0) (2022-06-11)

### Features

- update typescript-eslint packages to v5.27.1 ([#1022](https://github.com/angular-eslint/angular-eslint/issues/1022)) ([99e8d4a](https://github.com/angular-eslint/angular-eslint/commit/99e8d4a256b8d2d71ee9b809649cb0846fdadeb9))

# [13.3.0](https://github.com/angular-eslint/angular-eslint/compare/v13.2.1...v13.3.0) (2022-06-10)

**Note:** Version bump only for package @angular-eslint/utils

## [13.2.1](https://github.com/angular-eslint/angular-eslint/compare/v13.2.0...v13.2.1) (2022-04-14)

**Note:** Version bump only for package @angular-eslint/utils

# [13.2.0](https://github.com/angular-eslint/angular-eslint/compare/v13.1.0...v13.2.0) (2022-04-03)

**Note:** Version bump only for package @angular-eslint/utils

# [13.1.0](https://github.com/angular-eslint/angular-eslint/compare/v13.0.1...v13.1.0) (2022-02-13)

**Note:** Version bump only for package @angular-eslint/utils

## [13.0.1](https://github.com/angular-eslint/angular-eslint/compare/v13.0.0...v13.0.1) (2021-11-19)

**Note:** Version bump only for package @angular-eslint/utils

# [13.0.0](https://github.com/angular-eslint/angular-eslint/compare/v12.7.0...v13.0.0) (2021-11-18)

### Features

- angular-eslint v13 ([#780](https://github.com/angular-eslint/angular-eslint/issues/780)) ([f7ce631](https://github.com/angular-eslint/angular-eslint/commit/f7ce631524dd7834a422a5ac93a4c0534f9f23fa))

# [12.7.0](https://github.com/angular-eslint/angular-eslint/compare/v12.6.1...v12.7.0) (2021-11-18)

**Note:** Version bump only for package @angular-eslint/utils

## [12.6.1](https://github.com/angular-eslint/angular-eslint/compare/v12.6.0...v12.6.1) (2021-10-26)

**Note:** Version bump only for package @angular-eslint/utils

# [12.6.0](https://github.com/angular-eslint/angular-eslint/compare/v12.5.0...v12.6.0) (2021-10-25)

### Features

- **bundled-angular-compiler:** create own bundle for `@angular/compiler` ([#720](https://github.com/angular-eslint/angular-eslint/issues/720)) ([0c42299](https://github.com/angular-eslint/angular-eslint/commit/0c422993496bb2670fbd31f55a5fe829704f5112))

# [12.5.0](https://github.com/angular-eslint/angular-eslint/compare/v12.4.1...v12.5.0) (2021-09-20)

### Features

- **utils:** publicly expose utils related to eslint-plugin ([#676](https://github.com/angular-eslint/angular-eslint/issues/676)) ([07711f1](https://github.com/angular-eslint/angular-eslint/commit/07711f14f497d01ab767089742d0b77fa25958c7))

## [12.4.1](https://github.com/angular-eslint/angular-eslint/compare/v12.4.0...v12.4.1) (2021-09-09)

### Bug Fixes

- **utils:** add missing filename option for invalid case utils ([#674](https://github.com/angular-eslint/angular-eslint/issues/674)) ([80b72b3](https://github.com/angular-eslint/angular-eslint/commit/80b72b32fc41f240cbf6962883f20ed4c0f37548))

# [12.4.0](https://github.com/angular-eslint/angular-eslint/compare/v12.3.1...v12.4.0) (2021-09-09)

### Features

- **utils:** make package public ([#673](https://github.com/angular-eslint/angular-eslint/issues/673)) ([0386082](https://github.com/angular-eslint/angular-eslint/commit/0386082feea5291e7d745ce60a6ee29add486299))

## [12.3.1](https://github.com/angular-eslint/angular-eslint/compare/v12.3.0...v12.3.1) (2021-07-15)

**Note:** Version bump only for package @angular-eslint/utils

# [12.3.0](https://github.com/angular-eslint/angular-eslint/compare/v12.2.2...v12.3.0) (2021-07-13)

### Features

- **schematics:** better support @angular/cli 12.1 ([#591](https://github.com/angular-eslint/angular-eslint/issues/591)) ([c5da07b](https://github.com/angular-eslint/angular-eslint/commit/c5da07b2d0c506dde24f0abc3e212db9deeaca82))

## [12.2.2](https://github.com/angular-eslint/angular-eslint/compare/v12.2.1...v12.2.2) (2021-07-10)

**Note:** Version bump only for package @angular-eslint/utils

## [12.2.1](https://github.com/angular-eslint/angular-eslint/compare/v12.2.0...v12.2.1) (2021-07-10)

**Note:** Version bump only for package @angular-eslint/utils

# [12.2.0](https://github.com/angular-eslint/angular-eslint/compare/v12.1.0...v12.2.0) (2021-06-20)

**Note:** Version bump only for package @angular-eslint/utils

# [12.1.0](https://github.com/angular-eslint/angular-eslint/compare/v12.0.0...v12.1.0) (2021-05-30)

### Bug Fixes

- **utils:** support passing `data` and `suggestions` individually for each error ([#491](https://github.com/angular-eslint/angular-eslint/issues/491)) ([70b01bd](https://github.com/angular-eslint/angular-eslint/commit/70b01bd83ddcaf3c57cab0701edb424dabf3a25f))

### Features

- **utils:** add support for suggestions ([#458](https://github.com/angular-eslint/angular-eslint/issues/458)) ([0ea02ae](https://github.com/angular-eslint/angular-eslint/commit/0ea02ae3d54137347de33614803cc6fb72759080))

# [12.0.0](https://github.com/angular-eslint/angular-eslint/compare/v4.3.0...v12.0.0) (2021-05-13)

### Features

- update eslint to ^7.26.0, [@typescript-eslint](https://github.com/typescript-eslint) to 4.23.0 ([9e31c38](https://github.com/angular-eslint/angular-eslint/commit/9e31c3881a13d6ce3b642b9c23c67e2e0f2d1aa1))

# [4.3.0](https://github.com/angular-eslint/angular-eslint/compare/v4.2.1...v4.3.0) (2021-05-12)

**Note:** Version bump only for package @angular-eslint/utils

## [4.2.1](https://github.com/angular-eslint/angular-eslint/compare/v4.2.0...v4.2.1) (2021-05-12)

**Note:** Version bump only for package @angular-eslint/utils

# [4.2.0](https://github.com/angular-eslint/angular-eslint/compare/v4.1.0...v4.2.0) (2021-04-28)

**Note:** Version bump only for package @angular-eslint/utils

# [4.1.0](https://github.com/angular-eslint/angular-eslint/compare/v4.0.0...v4.1.0) (2021-04-28)

**Note:** Version bump only for package @angular-eslint/utils

# [4.0.0](https://github.com/angular-eslint/angular-eslint/compare/v3.0.1...v4.0.0) (2021-04-18)

### Features

- **schematics:** options for convert-tslint-to-eslint ([#419](https://github.com/angular-eslint/angular-eslint/issues/419)) ([18fd863](https://github.com/angular-eslint/angular-eslint/commit/18fd863d6948578db96252da57702338a8ea5ea0))

## [3.0.1](https://github.com/angular-eslint/angular-eslint/compare/v3.0.0...v3.0.1) (2021-04-18)

**Note:** Version bump only for package @angular-eslint/utils

# [3.0.0](https://github.com/angular-eslint/angular-eslint/compare/v2.1.1...v3.0.0) (2021-04-17)

### Features

- v3.0.0 ([#388](https://github.com/angular-eslint/angular-eslint/issues/388)) ([f92b184](https://github.com/angular-eslint/angular-eslint/commit/f92b184c5b0b57328d0a323ac8c89f1b3017b8d4))

## [2.1.1](https://github.com/angular-eslint/angular-eslint/compare/v2.1.0...v2.1.1) (2021-04-17)

**Note:** Version bump only for package @angular-eslint/utils

# [2.1.0](https://github.com/angular-eslint/angular-eslint/compare/v2.0.2...v2.1.0) (2021-04-11)

**Note:** Version bump only for package @angular-eslint/utils

## [2.0.2](https://github.com/angular-eslint/angular-eslint/compare/v2.0.1...v2.0.2) (2021-03-16)

**Note:** Version bump only for package @angular-eslint/utils

## [2.0.1](https://github.com/angular-eslint/angular-eslint/compare/v2.0.0...v2.0.1) (2021-03-14)

**Note:** Version bump only for package @angular-eslint/utils

# [2.0.0](https://github.com/angular-eslint/angular-eslint/compare/v1.2.0...v2.0.0) (2021-03-13)

### Features

- v2.0.0 ([#358](https://github.com/angular-eslint/angular-eslint/issues/358)) ([737fd04](https://github.com/angular-eslint/angular-eslint/commit/737fd04946a9533698c04665c771d944ffbe430c)), closes [#328](https://github.com/angular-eslint/angular-eslint/issues/328) [#245](https://github.com/angular-eslint/angular-eslint/issues/245)

### BREAKING CHANGES

- The format of results output has changed
- The rule no longer exists for use

- feat(template-parser): updated use of parseTemplate to improve loc data
- Requires @angular/compiler 11.2.0 and above

- feat(schematics): change way indent and quotes are handled by conversion schematics
- The conversion schematic handle these rules differently

# [1.2.0](https://github.com/angular-eslint/angular-eslint/compare/v1.1.0...v1.2.0) (2021-02-06)

### Features

- **eslint-plugin:** add fixer for use-pipe-transform-interface ([#260](https://github.com/angular-eslint/angular-eslint/issues/260)) ([e3f4db6](https://github.com/angular-eslint/angular-eslint/commit/e3f4db6e5d4c062aabfc19d872dc9ee6861fcd44))

# [1.1.0](https://github.com/angular-eslint/angular-eslint/compare/v1.0.0...v1.1.0) (2021-01-14)

**Note:** Version bump only for package @angular-eslint/utils
