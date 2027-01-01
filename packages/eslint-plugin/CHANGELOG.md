## 22.9.1 (2027-01-01)

### 🩹 Fixes

- **eslint-plugin:** [sort-keys-in-type-decorator] do not remove spreads and comments ([#3460](https://github.com/angular-eslint/angular-eslint/pull/3460))
- **eslint-plugin:** [use-lifecycle-interface, use-pipe-transform-interface] keep type arguments of the base class ([#3462](https://github.com/angular-eslint/angular-eslint/pull/3462))
- **eslint-plugin:** remove trailing commas when a fix removes the only argument ([#3452](https://github.com/angular-eslint/angular-eslint/pull/3452))
- **eslint-plugin:** speed up no-output-native and no-output-on-prefix selectors ([#3461](https://github.com/angular-eslint/angular-eslint/pull/3461))
- update typescript-eslint packages to v8.77.0 ([#3466](https://github.com/angular-eslint/angular-eslint/pull/3466))
- **eslint-plugin:** [computed-must-return] do not report a callback that always throws ([#3411](https://github.com/angular-eslint/angular-eslint/pull/3411))

### ❤️ Thank You

- AI-JamesHenry @AI-JamesHenry
- Cohesive-Staff-Envelope @Cohesive-Staff-Envelope
- frodo233
- leoschifrin
- Surkov Sergei @SynTronic
- tlebreton

## 22.9.0 (2026-12-22)

### 🚀 Features

- **eslint-plugin:** [reactive-context-must-read-signal] add followLocalCalls option ([#3350](https://github.com/angular-eslint/angular-eslint/pull/3350))

### 🩹 Fixes

- **eslint-plugin:** [reactive-context-must-read-signal] notice getters behind element access, unions and abstract properties ([#3388](https://github.com/angular-eslint/angular-eslint/pull/3388))

### ❤️ Thank You

- AI-JamesHenry @AI-JamesHenry
- mbaracz @mbaracz

## 22.8.0 (2026-11-18)

### 🚀 Features

- **eslint-plugin:** add `no-global-document` rule ([#3297](https://github.com/angular-eslint/angular-eslint/pull/3297))

### ❤️ Thank You

- Steffen Schroeder

## 22.7.0 (2026-11-15)

### 🚀 Features

- **eslint-plugin:** [no-experimental] add ignorePackages option ([#3305](https://github.com/angular-eslint/angular-eslint/pull/3305))

### 🩹 Fixes

- **eslint-plugin:** [no-input-prefix] check signal and model inputs ([#3331](https://github.com/angular-eslint/angular-eslint/pull/3331))
- **eslint-plugin:** [reactive-context-must-read-signal] treat call() and apply() as unknown ([#3320](https://github.com/angular-eslint/angular-eslint/pull/3320))

### ❤️ Thank You

- Daniel Pinto @Cayan
- Ivan Krivonos
- mbaracz @mbaracz

## 22.6.0 (2026-10-11)

### 🚀 Features

- **eslint-plugin:** [prefer-standalone] add allowExplicitStandalone option ([#3237](https://github.com/angular-eslint/angular-eslint/pull/3237))

### 🩹 Fixes

- **eslint-plugin:** [prefer-signal-model] rewrite the emit calls of the removed output ([#3200](https://github.com/angular-eslint/angular-eslint/pull/3200))
- **eslint-plugin:** ensure `prefix` rule option schema is fully typed ([#3246](https://github.com/angular-eslint/angular-eslint/pull/3246))
- **eslint-plugin:** [reactive-context-must-read-signal] ignore inherited primitive names ([#3201](https://github.com/angular-eslint/angular-eslint/pull/3201))

### ❤️ Thank You

- Andrew Kazakov @andreww2012
- Guillaume DROUARD
- Michael Doyle @MichaelDoyle
- Максим Иванов

## 22.5.0 (2026-09-07)

### 🚀 Features

- **eslint-plugin:** [sort-keys-in-type-decorator] disallow unconfigured properties ([#3193](https://github.com/angular-eslint/angular-eslint/pull/3193))

### ❤️ Thank You

- Максим Иванов

## 22.4.0 (2026-09-07)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 22.3.0 (2026-09-07)

### 🚀 Features

- **eslint-plugin:** [reactive-context-must-read-signal] add new rule ([#3090](https://github.com/angular-eslint/angular-eslint/pull/3090))
- **eslint-plugin:** [inject-at-top] add additionalInjectFunctions option ([#3169](https://github.com/angular-eslint/angular-eslint/pull/3169))
- **eslint-plugin:** [use-injectable-provided-in] add allowProvidedInNull option ([#3152](https://github.com/angular-eslint/angular-eslint/pull/3152))

### 🩹 Fixes

- **eslint-plugin:** [reactive-context-must-read-signal] improve getter and function detection ([#3175](https://github.com/angular-eslint/angular-eslint/pull/3175))
- **eslint-plugin:** [prefer-signal-model] don't report when input and output types differ ([#3089](https://github.com/angular-eslint/angular-eslint/pull/3089))
- **eslint-plugin:** [prefer-signal-model] skip inputs with transform option ([#3050](https://github.com/angular-eslint/angular-eslint/pull/3050))
- **eslint-plugin:** [no-implicit-take-until-destroyed] report methods also called outside DI context ([#3164](https://github.com/angular-eslint/angular-eslint/pull/3164))

### ❤️ Thank You

- Anas B.
- Guillaume DROUARD
- James Henry @JamesHenry
- Omar Jimenez @omy13
- xonaib @xonaib
- Zonaib Bokhari @xonaib

## 22.2.0 (2026-08-30)

### 🚀 Features

- **eslint-plugin:** add allowExplicitOnPush option, auto-remove explicit OnPush when false ([#3153](https://github.com/angular-eslint/angular-eslint/pull/3153))

### 🩹 Fixes

- **eslint-plugin:** [no-duplicates-in-metadata-arrays] cover `@Component` `providers`, `viewProviders` and `styleUrls` ([#3121](https://github.com/angular-eslint/angular-eslint/pull/3121))

### ❤️ Thank You

- Evgeny Stepanovych @undsoft
- Guillaume DROUARD

## 22.1.0 (2026-07-12)

### 🚀 Features

- **eslint-plugin:** [inject-at-top] add rule requiring inject() at the top of the class ([#3009](https://github.com/angular-eslint/angular-eslint/pull/3009))
- **eslint-plugin:** add `prefer-service-decorator` rule ([#3073](https://github.com/angular-eslint/angular-eslint/pull/3073))

### 🩹 Fixes

- **eslint-plugin:** [no-implicit-take-until-destroyed] avoid false positive for methods called from constructor ([#3011](https://github.com/angular-eslint/angular-eslint/pull/3011))

### ❤️ Thank You

- Adi-Marian Mutu
- Guillaume DROUARD
- Pierluigi Lenoci

# 22.0.0 (2026-06-07)

### 🚀 Features

- ⚠️ **eslint-plugin:** remove deprecated no-conflicting-lifecycle rule ([#3060](https://github.com/angular-eslint/angular-eslint/pull/3060))
- ⚠️ **eslint-plugin:** [prefer-on-push-component-change-detection] flag only opting out of OnPush, make recommended ([#3058](https://github.com/angular-eslint/angular-eslint/pull/3058))
- support the Angular v22 @Service decorator ([#3057](https://github.com/angular-eslint/angular-eslint/pull/3057))
- ⚠️ drop support for eslint v8 and legacy eslintrc config format ([#3056](https://github.com/angular-eslint/angular-eslint/pull/3056))

### ⚠️ Breaking Changes

- **eslint-plugin:** remove deprecated no-conflicting-lifecycle rule ([#3060](https://github.com/angular-eslint/angular-eslint/pull/3060))
- **eslint-plugin:** [prefer-on-push-component-change-detection] flag only opting out of OnPush, make recommended ([#3058](https://github.com/angular-eslint/angular-eslint/pull/3058))
  prefer-on-push-component-change-detection no longer reports components that omit changeDetection (omission now means OnPush in v22); it now only reports components that opt out of OnPush via ChangeDetectionStrategy.Eager or the deprecated ChangeDetectionStrategy.Default. The rule is also now part of the recommended config, so projects extending it may see new reports — notably on components the Angular v22 migration set to Eager. The suggestion message id suggestAddChangeDetectionOnPush has been renamed to suggestChangeToOnPush.
- drop support for eslint v8 and legacy eslintrc config format ([#3056](https://github.com/angular-eslint/angular-eslint/pull/3056))

### ❤️ Thank You

- James Henry @JamesHenry

## 21.4.0 (2026-05-13)

### 🩹 Fixes

- **eslint-plugin:** append fixes in prefer-on-push-change-detection, use-injectable-provided-in ([#2969](https://github.com/angular-eslint/angular-eslint/pull/2969))

### ❤️ Thank You

- Evgeny Stepanovych @undsoft

## 21.3.1 (2026-03-17)

### 🩹 Fixes

- **eslint-plugin:** [no-uncalled-signals] properly handle statements with unary operators ([#2926](https://github.com/angular-eslint/angular-eslint/pull/2926))
- narrow build target cache outputs to avoid clobbering compile artifacts" ([#2943](https://github.com/angular-eslint/angular-eslint/pull/2943))
- narrow build target cache outputs to avoid clobbering compile artifacts ([#2940](https://github.com/angular-eslint/angular-eslint/pull/2940))

### ❤️ Thank You

- AI-JamesHenry @AI-JamesHenry
- Daniil Demenev @BEGEMOT9I
- James Henry @JamesHenry

## 21.3.0 (2026-03-05)

### 🚀 Features

- **eslint-plugin:** [no-uncalled-signals] detect Signal member access ([#2848](https://github.com/angular-eslint/angular-eslint/pull/2848))
- add support for ESLint v10 ([#2903](https://github.com/angular-eslint/angular-eslint/pull/2903))
- **eslint-plugin:** add computed-must-return rule ([#2882](https://github.com/angular-eslint/angular-eslint/pull/2882))

### 🩹 Fixes

- **eslint-plugin:** [no-uncalled-signals] detect `Signal` type correctly ([#2907](https://github.com/angular-eslint/angular-eslint/pull/2907))
- **eslint-plugin:** [no-uncalled-signals] add check `InputSignalWithTransform` ([#2879](https://github.com/angular-eslint/angular-eslint/pull/2879))

### ❤️ Thank You

- Dave @reduckted
- Evgeny Stepanovych @undsoft
- Guillaume DROUARD
- Jason Weinzierl

## 21.2.0 (2026-01-29)

### 🚀 Features

- **eslint-plugin:** [no-implicit-takeuntil-destroyed] add rule ([#2803](https://github.com/angular-eslint/angular-eslint/pull/2803))

### ❤️ Thank You

- Gabriel J. @rznn7

## 21.1.0 (2025-12-08)

### 🚀 Features

- **eslint-plugin:** add prefer-signal-model rule to encourage using model() for two-way bindings ([#2818](https://github.com/angular-eslint/angular-eslint/pull/2818))

### ❤️ Thank You

- Karan Mistry

## 21.0.1 (2025-11-23)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

# 21.0.0 (2025-11-22)

### 🚀 Features

- ⚠️ **eslint-plugin:** formally deprecate [no-conflicting-lifecycle] and remove from "all" config ([5d845924](https://github.com/angular-eslint/angular-eslint/commit/5d845924))

### 🩹 Fixes

- ⚠️ **eslint-plugin:** make component-selector and directive-selector configurations strict and clear ([938362cb](https://github.com/angular-eslint/angular-eslint/commit/938362cb))

### ⚠️ Breaking Changes

- ⚠️ **eslint-plugin:** formally deprecate [no-conflicting-lifecycle] and remove from "all" config ([5d845924](https://github.com/angular-eslint/angular-eslint/commit/5d845924))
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

- **eslint-plugin:** [use-component-selector] detect variables ([#2797](https://github.com/angular-eslint/angular-eslint/pull/2797))
- **eslint-plugin:** false negatives in pipe-prefix, component-selector and directive-selector when linting selectors that only contain a prefix ([#2769](https://github.com/angular-eslint/angular-eslint/pull/2769))
- **eslint-plugin:** [prefer-inject] improve test coverage and documentation ([#2770](https://github.com/angular-eslint/angular-eslint/pull/2770))

### ❤️ Thank You

- Dmitry Zakharov @pumano
- Evgeny Stepanovych @undsoft
- James Henry @JamesHenry

## 20.6.0 (2025-11-09)

### 🚀 Features

- **eslint-plugin:** support multiple configs for component-selector and directive-selector ([#2762](https://github.com/angular-eslint/angular-eslint/pull/2762))

### ❤️ Thank You

- James Henry @JamesHenry

## 20.5.2 (2025-11-08)

### 🩹 Fixes

- **eslint-plugin:** update style guide links ([#2689](https://github.com/angular-eslint/angular-eslint/pull/2689))
- **eslint-plugin-template:** [use-lifecycle-interface] fix fixer when class contains generics ([#2749](https://github.com/angular-eslint/angular-eslint/pull/2749))

### ❤️ Thank You

- Aristeidis Bampakos @bampakoa
- Evgeny Stepanovych @undsoft

## 20.5.1 (2025-11-03)

### 🩹 Fixes

- **eslint-plugin:** [no-uncalled-signals] fix false positives ([#2705](https://github.com/angular-eslint/angular-eslint/pull/2705))

### ❤️ Thank You

- Dave @reduckted

## 20.5.0 (2025-10-27)

### 🚀 Features

- **eslint-plugin:** add rule prefer-host-metadata-property ([#2615](https://github.com/angular-eslint/angular-eslint/pull/2615))

### ❤️ Thank You

- jase @jase88

## 20.4.0 (2025-10-12)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 20.3.0 (2025-09-14)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 20.2.0 (2025-08-22)

### 🩹 Fixes

- **eslint-plugin:** [no-uncalled-signals] do not report signal sets within logical expressions ([#2581](https://github.com/angular-eslint/angular-eslint/pull/2581))
- **eslint-plugin:** [relative-url-prefix] handle template literals ([#2576](https://github.com/angular-eslint/angular-eslint/pull/2576))

### ❤️ Thank You

- Dave @reduckted
- James Henry @JamesHenry

## 20.1.1 (2025-06-19)

### 🩹 Fixes

- **eslint-plugin:** [no-output-on-prefix] update style guide link ([#2514](https://github.com/angular-eslint/angular-eslint/pull/2514))

### ❤️ Thank You

- Victor Santelé

## 20.1.0 (2025-06-16)

### 🚀 Features

- **eslint-plugin:** add rules to ban experimental and developer preview ([#2037](https://github.com/angular-eslint/angular-eslint/pull/2037))

### ❤️ Thank You

- Daniel Kimmich @json-derulo

# 20.0.0 (2025-06-06)

### 🚀 Features

- ⚠️ **eslint-lint:** add prefer-inject to recommended ([c8367d3b](https://github.com/angular-eslint/angular-eslint/commit/c8367d3b))
- ⚠️ **eslint-plugin:** remove (component|directive)-class-suffix from recommended ([c1022ee6](https://github.com/angular-eslint/angular-eslint/commit/c1022ee6))
- ⚠️ **eslint-plugin:** switch prefer-standalone fix to suggestion, reference guide ([4583034f](https://github.com/angular-eslint/angular-eslint/commit/4583034f))

### 🩹 Fixes

- ⚠️ **eslint-plugin:** [sort-keys-in-type-decorator] default orders now include all known keys ([9183385d](https://github.com/angular-eslint/angular-eslint/commit/9183385d))

### ⚠️ Breaking Changes

- ⚠️ **eslint-plugin:** [sort-keys-in-type-decorator] default orders now include all known keys ([9183385d](https://github.com/angular-eslint/angular-eslint/commit/9183385d))
- ⚠️ **eslint-lint:** add prefer-inject to recommended ([c8367d3b](https://github.com/angular-eslint/angular-eslint/commit/c8367d3b))
- ⚠️ **eslint-plugin:** remove (component|directive)-class-suffix from recommended ([c1022ee6](https://github.com/angular-eslint/angular-eslint/commit/c1022ee6))
- ⚠️ **eslint-plugin:** switch prefer-standalone fix to suggestion, reference guide ([4583034f](https://github.com/angular-eslint/angular-eslint/commit/4583034f))

### ❤️ Thank You

- JamesHenry @JamesHenry

## 19.8.0 (2025-06-06)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 19.7.1 (2025-06-03)

### 🩹 Fixes

- **eslint-plugin:** [no-uncalled-signals] handle direct signal calls in member expressions ([#2491](https://github.com/angular-eslint/angular-eslint/pull/2491))

### ❤️ Thank You

- James Henry @JamesHenry

## 19.7.0 (2025-06-02)

### 🚀 Features

- **eslint-plugin:** [require-localize-metadata] add requireCustomId option ([#2430](https://github.com/angular-eslint/angular-eslint/pull/2430))
- **eslint-plugin:** add no-uncalled-signals rule ([#2383](https://github.com/angular-eslint/angular-eslint/pull/2383))

### 🩹 Fixes

- **eslint-plugin-template:** any valid DOM element with role button is interactive ([#2488](https://github.com/angular-eslint/angular-eslint/pull/2488))

### ❤️ Thank You

- Igor Dimitrijevic
- James Henry @JamesHenry
- Stephen Jackson

## 19.6.0 (2025-05-27)

### 🚀 Features

- **eslint-plugin:** [prefer-inject] add new rule ([#2461](https://github.com/angular-eslint/angular-eslint/pull/2461))

### 🩹 Fixes

- **eslint-plugin:** [use-lifecycle-interface] do not report if the method uses override ([#2463](https://github.com/angular-eslint/angular-eslint/pull/2463))
- **eslint-plugin:** [sort-keys-in-type-decorator] preserve unconfigured properties during autofix ([#2456](https://github.com/angular-eslint/angular-eslint/pull/2456))

### ❤️ Thank You

- James Henry @JamesHenry

## 19.5.0 (2025-05-25)

### 🚀 Features

- **eslint-plugin:** introduce sort keys in type-decorator rule ([#2187](https://github.com/angular-eslint/angular-eslint/pull/2187))

### ❤️ Thank You

- Benjamin Schäublin

## 19.4.0 (2025-05-08)

### 🚀 Features

- **eslint-plugin:** add rule prefer-output-emitter-ref ([#2324](https://github.com/angular-eslint/angular-eslint/pull/2324))

### ❤️ Thank You

- Dave @reduckted

## 19.3.0 (2025-03-22)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 19.2.1 (2025-03-08)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 19.2.0 (2025-03-02)

### 🚀 Features

- **eslint-plugin:** add rule require-lifecycle-on-prototype ([#2259](https://github.com/angular-eslint/angular-eslint/pull/2259))

### 🩹 Fixes

- **eslint-plugin-template:** find inline templates on components in blocks ([#2238](https://github.com/angular-eslint/angular-eslint/pull/2238))

### ❤️ Thank You

- Dave @reduckted

## 19.1.0 (2025-02-09)

### 🚀 Features

- **eslint-plugin:** prefer-signals now checks .asReadonly() calls ([#2218](https://github.com/angular-eslint/angular-eslint/pull/2218))
- **eslint-plugin:** prefer-signals read-only suggestion is now a fix ([#2175](https://github.com/angular-eslint/angular-eslint/pull/2175))

### 🩹 Fixes

- **eslint-plugin:** [no-input-prefix] false positive on input initializer value ([#2184](https://github.com/angular-eslint/angular-eslint/pull/2184))
- **eslint-plugin:** [prefer-signals] support linkedSignal ([#2213](https://github.com/angular-eslint/angular-eslint/pull/2213))

### ❤️ Thank You

- Cédric Exbrayat @cexbrayat
- Dave @reduckted
- Lucas Neto Moreira

## 19.0.2 (2024-12-10)

### 🩹 Fixes

- **eslint-plugin:** [prefer-standalone] error range should only include property and value ([#2172](https://github.com/angular-eslint/angular-eslint/pull/2172))

### ❤️ Thank You

- James Henry @JamesHenry

## 19.0.1 (2024-12-06)

### 🩹 Fixes

- **eslint-plugin:** adding prefer-signals rule to exported config ([#2150](https://github.com/angular-eslint/angular-eslint/pull/2150))

### ❤️ Thank You

- Quentin Deroubaix @quentinderoubaix

# 19.0.0 (2024-11-29)

### 🚀 Features

- ⚠️ **eslint-plugin:** promote prefer-standalone to recommended ([8dfdc4f4](https://github.com/angular-eslint/angular-eslint/commit/8dfdc4f4))
- **eslint-plugin:** new rule prefer-signals ([#1872](https://github.com/angular-eslint/angular-eslint/pull/1872))
- ⚠️ **eslint-plugin:** remove deprecated no-host-metadata-property rule ([#2113](https://github.com/angular-eslint/angular-eslint/pull/2113))
- ⚠️ **eslint-plugin:** remove deprecated sort-ngmodule-metadata-arrays rule ([#2114](https://github.com/angular-eslint/angular-eslint/pull/2114))
- ⚠️ **eslint-plugin:** prefer-standalone recognizes that standalone is the default ([#2096](https://github.com/angular-eslint/angular-eslint/pull/2096))
- ⚠️ **eslint-plugin:** remove deprecated prefer-standalone-component rule ([#2112](https://github.com/angular-eslint/angular-eslint/pull/2112))

### ⚠️ Breaking Changes

- ⚠️ **eslint-plugin:** promote prefer-standalone to recommended ([8dfdc4f4](https://github.com/angular-eslint/angular-eslint/commit/8dfdc4f4))
- ⚠️ **eslint-plugin:** remove deprecated no-host-metadata-property rule ([#2113](https://github.com/angular-eslint/angular-eslint/pull/2113))
- ⚠️ **eslint-plugin:** remove deprecated sort-ngmodule-metadata-arrays rule ([#2114](https://github.com/angular-eslint/angular-eslint/pull/2114))
- ⚠️ **eslint-plugin:** prefer-standalone recognizes that standalone is the default ([#2096](https://github.com/angular-eslint/angular-eslint/pull/2096))
- ⚠️ **eslint-plugin:** remove deprecated prefer-standalone-component rule ([#2112](https://github.com/angular-eslint/angular-eslint/pull/2112))

### ❤️ Thank You

- Daniel Kimmich @json-derulo
- Dave @reduckted
- James Henry @JamesHenry
- JamesHenry @JamesHenry

## 18.4.3 (2024-11-29)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 18.4.2 (2024-11-23)

### 🩹 Fixes

- **eslint-plugin:** fix placement of lifecycle interface for subclasses ([#1965](https://github.com/angular-eslint/angular-eslint/pull/1965))
- **eslint-plugin:** handle `output()` and `input()` functions in various rules ([#2098](https://github.com/angular-eslint/angular-eslint/pull/2098))

### ❤️ Thank You

- Aleksandr Martirosyan
- Dave @reduckted

## 18.4.1 (2024-11-18)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 18.4.0 (2024-10-21)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 18.3.1 (2024-09-11)

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

## 18.3.0 (2024-08-13)

### 🚀 Features

- **eslint-plugin:** new rule runtime-localize

### ❤️ Thank You

- m-akinc

## 18.2.0 (2024-07-31)

### 🚀 Features

- update typescript-eslint to v8 stable, eslint v9.8.0

### 🩹 Fixes

- **eslint-plugin:** [prefer-standalone] ignore empty Directive decorators

### ❤️ Thank You

- James Henry
- Paweł Maniecki

## 18.1.0 (2024-07-01)

### 🚀 Features

- **eslint-plugin:** [prefer-output-readonly] support output() function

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

### 🚀 Features

- **eslint-plugin:** [use-lifecycle-interface] add fixer for the rule

### 🩹 Fixes

- update dependency @angular/compiler to v17.3.9

- update typescript-eslint packages to v7.10.0

- **eslint-plugin:** [no-input-rename] incorrectly triggers on input transforms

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

### 🚀 Features

- **eslint-plugin:** [no-duplicates-in-metadata-arrays] new rule

### 🩹 Fixes

- update dependency @angular/compiler to v17.3.4

- update dependency eslint-scope to v8.0.1

- update typescript-eslint packages to v7.6.0

- update typescript-eslint packages to v7.7.0

- update dependency @angular/compiler to v17.3.6

- update typescript-eslint packages to v7.8.0

- **eslint-plugin:** [sort-ngmodule-metadata-arrays] deprecate rule

### ❤️ Thank You

- “JamesHenry”
- Adrian Baran
- Brad Kovach

## 17.3.0 (2024-03-15)

### 🚀 Features

- **eslint-plugin:** consistent-component-styles

- **eslint-plugin:** add prefer-standalone rule for checking all directives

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

- **eslint-plugin:** fix max inline declarations rule for styles string

### ❤️ Thank You

- Christian Svensson
- Daniel Kimmich
- Luis Estevez

## 17.1.0

This was a version bump only for eslint-plugin to align it with other projects, there were no code changes.

# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [17.0.1](https://github.com/angular-eslint/angular-eslint/compare/v17.0.0...v17.0.1) (2023-11-09)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [17.0.0](https://github.com/angular-eslint/angular-eslint/compare/v16.3.1...v17.0.0) (2023-11-08)

### Bug Fixes

- no declarations for eslint plugins ([2498238](https://github.com/angular-eslint/angular-eslint/commit/2498238ac64caaa539ac9d165157c6c4c937e747))

## [16.3.1](https://github.com/angular-eslint/angular-eslint/compare/v16.3.0...v16.3.1) (2023-11-08)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [16.3.0](https://github.com/angular-eslint/angular-eslint/compare/v16.2.0...v16.3.0) (2023-11-08)

### Bug Fixes

- generate type declarations for published packages ([#1586](https://github.com/angular-eslint/angular-eslint/issues/1586)) ([ba5740b](https://github.com/angular-eslint/angular-eslint/commit/ba5740bc76c994d1fe35be7c1c7fee3ced647aff))

# [16.2.0](https://github.com/angular-eslint/angular-eslint/compare/v16.1.2...v16.2.0) (2023-09-17)

### Bug Fixes

- **eslint-plugin:** [use-component-selector] applies to template literals ([#1468](https://github.com/angular-eslint/angular-eslint/issues/1468)) ([cbe60d3](https://github.com/angular-eslint/angular-eslint/commit/cbe60d3acd0dafe4256c56fa0147e377ef5e6471))

### Features

- **eslint-plugin:** [sort-lifecycle-methods] add rule ([#1320](https://github.com/angular-eslint/angular-eslint/issues/1320)) ([47f7975](https://github.com/angular-eslint/angular-eslint/commit/47f7975aefb18e81aac5919f6586054d65b84f6f))

## [16.1.2](https://github.com/angular-eslint/angular-eslint/compare/v16.1.1...v16.1.2) (2023-09-04)

### Bug Fixes

- **angular-eslint:** ignore hostDirectives for no-output-rename and no-outputs-metadata-property ([#1466](https://github.com/angular-eslint/angular-eslint/issues/1466)) ([208bf25](https://github.com/angular-eslint/angular-eslint/commit/208bf25ec3662a1d6fdcaa32a27a9015ddf5e9ce))

## [16.1.1](https://github.com/angular-eslint/angular-eslint/compare/v16.1.0...v16.1.1) (2023-08-20)

### Bug Fixes

- **eslint-plugin:** export require-localize-metadata rule ([#1469](https://github.com/angular-eslint/angular-eslint/issues/1469)) ([e3dc936](https://github.com/angular-eslint/angular-eslint/commit/e3dc9366a8f0c56c7637228e340d2b51c8297448))

# [16.1.0](https://github.com/angular-eslint/angular-eslint/compare/v16.0.3...v16.1.0) (2023-07-12)

### Bug Fixes

- update typescript-eslint packages to v5.59.8 ([#1393](https://github.com/angular-eslint/angular-eslint/issues/1393)) ([5b0e87e](https://github.com/angular-eslint/angular-eslint/commit/5b0e87e47756685e2b71fb29d4657cbe715496b6))
- update typescript-eslint packages to v5.59.9 ([#1420](https://github.com/angular-eslint/angular-eslint/issues/1420)) ([fdd817f](https://github.com/angular-eslint/angular-eslint/commit/fdd817f706031826c921013f750331b3342053ed))
- update typescript-eslint packages to v5.62.0 ([#1444](https://github.com/angular-eslint/angular-eslint/issues/1444)) ([4affbf4](https://github.com/angular-eslint/angular-eslint/commit/4affbf421f92528b5616c2b3cd60373b136374c7))

### Features

- **eslint-plugin:** add prefer-standalone-component rule ([#1317](https://github.com/angular-eslint/angular-eslint/issues/1317)) ([94e4d4e](https://github.com/angular-eslint/angular-eslint/commit/94e4d4e88f91d262baed21c42a52ad0c823970fa))

## [16.0.3](https://github.com/angular-eslint/angular-eslint/compare/v16.0.2...v16.0.3) (2023-05-29)

### Bug Fixes

- update typescript-eslint packages to v5.59.7 ([#1392](https://github.com/angular-eslint/angular-eslint/issues/1392)) ([cf40e34](https://github.com/angular-eslint/angular-eslint/commit/cf40e349943ec8acf97515dec344099a24f9c2c5))

## [16.0.2](https://github.com/angular-eslint/angular-eslint/compare/v16.0.1...v16.0.2) (2023-05-17)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

## [16.0.1](https://github.com/angular-eslint/angular-eslint/compare/v16.0.0...v16.0.1) (2023-05-03)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [16.0.0](https://github.com/angular-eslint/angular-eslint/compare/v16.0.0-alpha.1...v16.0.0) (2023-05-03)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

## [15.2.1](https://github.com/angular-eslint/angular-eslint/compare/v15.2.0...v15.2.1) (2023-02-10)

### Bug Fixes

- update typescript-eslint packages to v5.48.2 ([#1278](https://github.com/angular-eslint/angular-eslint/issues/1278)) ([69d56a7](https://github.com/angular-eslint/angular-eslint/commit/69d56a7dfac576bff136329ce46917a8257a6aab))

# [15.2.0](https://github.com/angular-eslint/angular-eslint/compare/v15.1.0...v15.2.0) (2023-01-14)

### Bug Fixes

- **eslint-plugin:** [component-selector] enhance check for prefix and kebab-case ([#1250](https://github.com/angular-eslint/angular-eslint/issues/1250)) ([16827e4](https://github.com/angular-eslint/angular-eslint/commit/16827e4cfb203de588a4a0b7adf0eadc56542b38))
- **eslint-plugin:** [no-inputs-metadata-property] do not report on directive composition API ([#1248](https://github.com/angular-eslint/angular-eslint/issues/1248)) ([539cf9f](https://github.com/angular-eslint/angular-eslint/commit/539cf9f0cd33eae888cd27087ec9c22379161c93))
- update typescript-eslint packages to v5.45.1 ([#1239](https://github.com/angular-eslint/angular-eslint/issues/1239)) ([abb7f79](https://github.com/angular-eslint/angular-eslint/commit/abb7f794b685a57ce696db9624a2ce66f81c6b4b))
- update typescript-eslint packages to v5.48.1 ([#1255](https://github.com/angular-eslint/angular-eslint/issues/1255)) ([11151d1](https://github.com/angular-eslint/angular-eslint/commit/11151d17dc82d04276169e3c898e2aa7f11136b1))

### Features

- **eslint-plugin:** [require-localize-metadata] option to require meaning ([#1235](https://github.com/angular-eslint/angular-eslint/issues/1235)) ([b870123](https://github.com/angular-eslint/angular-eslint/commit/b8701230c14798705be7624af9a03e73792c6f2c))

# [15.1.0](https://github.com/angular-eslint/angular-eslint/compare/v15.0.0...v15.1.0) (2022-11-24)

### Bug Fixes

- **eslint-plugin:** [no-input-rename] do not report on directive composition API ([#1231](https://github.com/angular-eslint/angular-eslint/issues/1231)) ([119fba7](https://github.com/angular-eslint/angular-eslint/commit/119fba7142845f53ccbbad106f5b572b0d13bc9e))
- update typescript-eslint packages to v5.44.0 ([#1222](https://github.com/angular-eslint/angular-eslint/issues/1222)) ([5750e3a](https://github.com/angular-eslint/angular-eslint/commit/5750e3af9c7d9b91f5f4cd2fb524625b215bf4b0))

# [15.0.0](https://github.com/angular-eslint/angular-eslint/compare/v15.0.0-alpha.5...v15.0.0) (2022-11-20)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [14.4.0](https://github.com/angular-eslint/angular-eslint/compare/v14.3.1...v14.4.0) (2022-11-20)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

## [14.3.1](https://github.com/angular-eslint/angular-eslint/compare/v14.3.0...v14.3.1) (2022-11-20)

### Bug Fixes

- **no-input-rename:** allow input aliases that match the directive name applied to an element ([#1207](https://github.com/angular-eslint/angular-eslint/issues/1207)) ([aff3344](https://github.com/angular-eslint/angular-eslint/commit/aff33442e0c35440827f144916e07d180965d0e9))

# [14.3.0](https://github.com/angular-eslint/angular-eslint/compare/v14.2.0...v14.3.0) (2022-11-17)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [14.2.0](https://github.com/angular-eslint/angular-eslint/compare/v14.1.2...v14.2.0) (2022-11-15)

### Bug Fixes

- update typescript-eslint packages to v5.38.1 ([#1152](https://github.com/angular-eslint/angular-eslint/issues/1152)) ([8f6d0ef](https://github.com/angular-eslint/angular-eslint/commit/8f6d0ef1048eac4113cb3efe53ed466b50aff056))
- update typescript-eslint packages to v5.43.0 ([#1190](https://github.com/angular-eslint/angular-eslint/issues/1190)) ([2a4716a](https://github.com/angular-eslint/angular-eslint/commit/2a4716abd83230c2fe4c3ba377fc4fbe527d7b12))

### Features

- update typescript-eslint packages to v5.38.0 ([#1140](https://github.com/angular-eslint/angular-eslint/issues/1140)) ([85b4b47](https://github.com/angular-eslint/angular-eslint/commit/85b4b47acea84ae8f633f348805e22aea36de113))

## [14.1.2](https://github.com/angular-eslint/angular-eslint/compare/v14.1.1...v14.1.2) (2022-09-21)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

## [14.1.1](https://github.com/angular-eslint/angular-eslint/compare/v14.1.0...v14.1.1) (2022-09-18)

### Bug Fixes

- **eslint-plugin:** [sort-ngmodule-metadata-arrays]: add intl support ([#1099](https://github.com/angular-eslint/angular-eslint/issues/1099)) ([30d133b](https://github.com/angular-eslint/angular-eslint/commit/30d133bd232c1c9587b2af92d471c919ab02bb4d))

# [14.1.0](https://github.com/angular-eslint/angular-eslint/compare/v14.0.4...v14.1.0) (2022-09-18)

### Features

- update typescript-eslint packages to v5.37.0 ([#1138](https://github.com/angular-eslint/angular-eslint/issues/1138)) ([96435a8](https://github.com/angular-eslint/angular-eslint/commit/96435a881f40ca9a124c8f44009a6f656f31e1f2))

## [14.0.4](https://github.com/angular-eslint/angular-eslint/compare/v14.0.3...v14.0.4) (2022-09-08)

### Bug Fixes

- support TS 4.8 with Angular 14.2, update dependencies ([#1123](https://github.com/angular-eslint/angular-eslint/issues/1123)) ([a780b59](https://github.com/angular-eslint/angular-eslint/commit/a780b592b42a61f149ae3d1d0f5c55808cb755df))

## [14.0.3](https://github.com/angular-eslint/angular-eslint/compare/v14.0.2...v14.0.3) (2022-08-23)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

## [14.0.2](https://github.com/angular-eslint/angular-eslint/compare/v14.0.1...v14.0.2) (2022-07-09)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

## [14.0.1](https://github.com/angular-eslint/angular-eslint/compare/v14.0.0...v14.0.1) (2022-07-08)

### Bug Fixes

- remaining references to master (now main) ([#1083](https://github.com/angular-eslint/angular-eslint/issues/1083)) ([8d36232](https://github.com/angular-eslint/angular-eslint/commit/8d36232435e5e09f870fc42c40327cedd703749f))

# [14.0.0](https://github.com/angular-eslint/angular-eslint/compare/v13.5.0...v14.0.0) (2022-06-23)

### Features

- update typescript-eslint packages to v5.28.0 ([#1045](https://github.com/angular-eslint/angular-eslint/issues/1045)) ([9e8c340](https://github.com/angular-eslint/angular-eslint/commit/9e8c3406de716d1d5e7f45e06b06700af3861f65))
- update typescript-eslint packages to v5.29.0 ([#1063](https://github.com/angular-eslint/angular-eslint/issues/1063)) ([02856cb](https://github.com/angular-eslint/angular-eslint/commit/02856cbc6116491eaa634a3cbdcd38d6bffda64c))

# [13.5.0](https://github.com/angular-eslint/angular-eslint/compare/v13.4.0...v13.5.0) (2022-06-12)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [13.4.0](https://github.com/angular-eslint/angular-eslint/compare/v13.3.0...v13.4.0) (2022-06-11)

### Features

- update typescript-eslint packages to v5.27.1 ([#1022](https://github.com/angular-eslint/angular-eslint/issues/1022)) ([99e8d4a](https://github.com/angular-eslint/angular-eslint/commit/99e8d4a256b8d2d71ee9b809649cb0846fdadeb9))

# [13.3.0](https://github.com/angular-eslint/angular-eslint/compare/v13.2.1...v13.3.0) (2022-06-10)

### Bug Fixes

- **eslint-plugin:** [sort-ngmodule-metadata-arrays] do not sort deps property ([#1001](https://github.com/angular-eslint/angular-eslint/issues/1001)) ([e6d12f2](https://github.com/angular-eslint/angular-eslint/commit/e6d12f21f94aeda5667a32d580b002fc1597cff2))

## [13.2.1](https://github.com/angular-eslint/angular-eslint/compare/v13.2.0...v13.2.1) (2022-04-14)

### Bug Fixes

- **eslint-plugin-template:** false positive conditional complexity in BoundAttribute > Interpolation ([#986](https://github.com/angular-eslint/angular-eslint/issues/986)) ([c3f3120](https://github.com/angular-eslint/angular-eslint/commit/c3f3120b57f7dfe7ff1ff3f3a8791b2cf988e905))

# [13.2.0](https://github.com/angular-eslint/angular-eslint/compare/v13.1.0...v13.2.0) (2022-04-03)

### Features

- **eslint-plugin-template:** add require-localize-metadata rule ([#844](https://github.com/angular-eslint/angular-eslint/issues/844)) ([ca1edf0](https://github.com/angular-eslint/angular-eslint/commit/ca1edf0434b497a7bb756789136499243cee8fe9))

# [13.1.0](https://github.com/angular-eslint/angular-eslint/compare/v13.0.1...v13.1.0) (2022-02-13)

### Bug Fixes

- rule docs links in create-eslint-rule utils ([#907](https://github.com/angular-eslint/angular-eslint/issues/907)) ([94f6e21](https://github.com/angular-eslint/angular-eslint/commit/94f6e2126088ac300e7a010a45e575cadd4d8e78))

## [13.0.1](https://github.com/angular-eslint/angular-eslint/compare/v13.0.0...v13.0.1) (2021-11-19)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [13.0.0](https://github.com/angular-eslint/angular-eslint/compare/v12.7.0...v13.0.0) (2021-11-18)

### Features

- angular-eslint v13 ([#780](https://github.com/angular-eslint/angular-eslint/issues/780)) ([f7ce631](https://github.com/angular-eslint/angular-eslint/commit/f7ce631524dd7834a422a5ac93a4c0534f9f23fa))

# [12.7.0](https://github.com/angular-eslint/angular-eslint/compare/v12.6.1...v12.7.0) (2021-11-18)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

## [12.6.1](https://github.com/angular-eslint/angular-eslint/compare/v12.6.0...v12.6.1) (2021-10-26)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [12.6.0](https://github.com/angular-eslint/angular-eslint/compare/v12.5.0...v12.6.0) (2021-10-25)

### Bug Fixes

- **eslint-plugin:** [sort-ngmodule-metadata-arrays] remove the property restriction ([#694](https://github.com/angular-eslint/angular-eslint/issues/694)) ([440f6dc](https://github.com/angular-eslint/angular-eslint/commit/440f6dcd0d6b330d0af879df1acd306f931e2de1))
- **eslint-plugin:** [sort-ngmodule-metadata-arrays] report the correct node ([#693](https://github.com/angular-eslint/angular-eslint/issues/693)) ([886db08](https://github.com/angular-eslint/angular-eslint/commit/886db08eb0791330c999fdbf022f042613ac127c))
- **eslint-plugin:** more appropriate language for no-attribute-decorator ([#696](https://github.com/angular-eslint/angular-eslint/issues/696)) ([4dde82c](https://github.com/angular-eslint/angular-eslint/commit/4dde82cfeded9727341abea079399a7ef1b9dd9f))

### Features

- **bundled-angular-compiler:** create own bundle for `@angular/compiler` ([#720](https://github.com/angular-eslint/angular-eslint/issues/720)) ([0c42299](https://github.com/angular-eslint/angular-eslint/commit/0c422993496bb2670fbd31f55a5fe829704f5112))

# [12.5.0](https://github.com/angular-eslint/angular-eslint/compare/v12.4.1...v12.5.0) (2021-09-20)

### Features

- **utils:** publicly expose utils related to eslint-plugin ([#676](https://github.com/angular-eslint/angular-eslint/issues/676)) ([07711f1](https://github.com/angular-eslint/angular-eslint/commit/07711f14f497d01ab767089742d0b77fa25958c7))

## [12.4.1](https://github.com/angular-eslint/angular-eslint/compare/v12.4.0...v12.4.1) (2021-09-09)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [12.4.0](https://github.com/angular-eslint/angular-eslint/compare/v12.3.1...v12.4.0) (2021-09-09)

### Bug Fixes

- **eslint-plugin:** [no-empty-lifecycle-method] incorrect suggestions and correct reports ([#606](https://github.com/angular-eslint/angular-eslint/issues/606)) ([a446e8f](https://github.com/angular-eslint/angular-eslint/commit/a446e8ff521725d354dc23242c4ad23bc52c9681))
- **eslint-plugin:** [sort-ngmodule-metadata-arrays] handle literal metadata and computed properties ([#667](https://github.com/angular-eslint/angular-eslint/issues/667)) ([f993069](https://github.com/angular-eslint/angular-eslint/commit/f99306977254e2894ad769448f0cbebd7665cbcd))
- **eslint-plugin:** properly handle computed literals for some rules ([#600](https://github.com/angular-eslint/angular-eslint/issues/600)) ([fbd6ff7](https://github.com/angular-eslint/angular-eslint/commit/fbd6ff7e5c5e4e249cbb5159c36cac3416e9ae3b))

### Features

- **eslint-plugin:** [prefer-on-push-component-change-detection] add suggestion ([#666](https://github.com/angular-eslint/angular-eslint/issues/666)) ([3723c4c](https://github.com/angular-eslint/angular-eslint/commit/3723c4ca591ba8b62b78717e683ee82e7a5a4b07))
- **eslint-plugin:** [use-injectable-provided-in] add suggestion ([#594](https://github.com/angular-eslint/angular-eslint/issues/594)) ([bdef8c7](https://github.com/angular-eslint/angular-eslint/commit/bdef8c77bcc72aa20c58c2c5c8fd0489675adcfd))

## [12.3.1](https://github.com/angular-eslint/angular-eslint/compare/v12.3.0...v12.3.1) (2021-07-15)

### Bug Fixes

- **eslint-plugin:** handle literal `outputs` properly for [_-output-_] rules ([#595](https://github.com/angular-eslint/angular-eslint/issues/595)) ([8621a62](https://github.com/angular-eslint/angular-eslint/commit/8621a62a5360caac33fd87001e2928d7995a5a01))

# [12.3.0](https://github.com/angular-eslint/angular-eslint/compare/v12.2.2...v12.3.0) (2021-07-13)

### Bug Fixes

- **eslint-plugin:** [no-input-prefix] handle alias and `inputs` metadata property ([#582](https://github.com/angular-eslint/angular-eslint/issues/582)) ([675ee11](https://github.com/angular-eslint/angular-eslint/commit/675ee11f541e9e08c87df75a9004a12d0f0403bf))
- **eslint-plugin:** [no-input-rename] handle alias and `inputs` metadata property ([#583](https://github.com/angular-eslint/angular-eslint/issues/583)) ([2883e18](https://github.com/angular-eslint/angular-eslint/commit/2883e185abca4cfd2a7191f5c10742d521f48a89))
- **eslint-plugin:** [use-component-view-encapsulation] handle literal `encapsulation` properly ([#586](https://github.com/angular-eslint/angular-eslint/issues/586)) ([3a9b7f4](https://github.com/angular-eslint/angular-eslint/commit/3a9b7f4056b33918ead342efa331d21b9b1f4309))
- **eslint-plugin:** [use-pipe-transform-interface] handle type imports properly in fix ([#592](https://github.com/angular-eslint/angular-eslint/issues/592)) ([ac3fb12](https://github.com/angular-eslint/angular-eslint/commit/ac3fb126f1171284db6a52775c044aaedef2b90e))

### Features

- **eslint-plugin:** [component-selector] handle shadow dom components properly ([#559](https://github.com/angular-eslint/angular-eslint/issues/559)) ([ecbe684](https://github.com/angular-eslint/angular-eslint/commit/ecbe68431fb73177d905676fef3df9be9c646636))
- **eslint-plugin:** [no-pipe-impure] add suggestion ([#585](https://github.com/angular-eslint/angular-eslint/issues/585)) ([149bf2f](https://github.com/angular-eslint/angular-eslint/commit/149bf2ffe0af7af1b0fc6b249321b50cf5d9f0a6))
- **schematics:** better support @angular/cli 12.1 ([#591](https://github.com/angular-eslint/angular-eslint/issues/591)) ([c5da07b](https://github.com/angular-eslint/angular-eslint/commit/c5da07b2d0c506dde24f0abc3e212db9deeaca82))

## [12.2.2](https://github.com/angular-eslint/angular-eslint/compare/v12.2.1...v12.2.2) (2021-07-10)

### Bug Fixes

- **eslint-plugin:** [no-output-on-prefix] handle `getters` and `outputs` metadata property ([#566](https://github.com/angular-eslint/angular-eslint/issues/566)) ([5884482](https://github.com/angular-eslint/angular-eslint/commit/588448214c31f01ec78ea892095ff0d05048a8c8))
- **eslint-plugin:** [no-output-rename] handle `getters` and `outputs` metadata property ([#568](https://github.com/angular-eslint/angular-eslint/issues/568)) ([c803ffd](https://github.com/angular-eslint/angular-eslint/commit/c803ffdf020a29939cfd7d763e0206198b4eac72))

## [12.2.1](https://github.com/angular-eslint/angular-eslint/compare/v12.2.0...v12.2.1) (2021-07-10)

### Bug Fixes

- **eslint-plugin:** [no-output-native] handle `getters` and `outputs` metadata property ([#567](https://github.com/angular-eslint/angular-eslint/issues/567)) ([22b378d](https://github.com/angular-eslint/angular-eslint/commit/22b378dd0fa9fe8f50bc0858c98f7f453bc5d389))
- **eslint-plugin:** [no-output-on-prefix] correct false positives ([#525](https://github.com/angular-eslint/angular-eslint/issues/525)) ([3a66274](https://github.com/angular-eslint/angular-eslint/commit/3a662740cd0a15e5d96b9f358505795eeb65a1f7))

# [12.2.0](https://github.com/angular-eslint/angular-eslint/compare/v12.1.0...v12.2.0) (2021-06-20)

### Bug Fixes

- **eslint-plugin:** [no-output-native] correct false positives ([#524](https://github.com/angular-eslint/angular-eslint/issues/524)) ([215abec](https://github.com/angular-eslint/angular-eslint/commit/215abec71cfb8bf276701cc4d7368931d7e3a61c))

### Features

- **eslint-plugin:** [use-component-view-encapsulation] add suggestion ([#501](https://github.com/angular-eslint/angular-eslint/issues/501)) ([ea9e98d](https://github.com/angular-eslint/angular-eslint/commit/ea9e98d140e6ee237bf5cb46a756ec568b14bd11))

# [12.1.0](https://github.com/angular-eslint/angular-eslint/compare/v12.0.0...v12.1.0) (2021-05-30)

### Bug Fixes

- **eslint-plugin:** [no-host-metadata-property] correct false positive with `allowStatic` option ([#482](https://github.com/angular-eslint/angular-eslint/issues/482)) ([89926d8](https://github.com/angular-eslint/angular-eslint/commit/89926d80b20b391515d4c400232cbf073c1bea4c))
- **eslint-plugin:** [no-output-on-prefix] not reporting failures on alias ([#471](https://github.com/angular-eslint/angular-eslint/issues/471)) ([f9ba372](https://github.com/angular-eslint/angular-eslint/commit/f9ba37253878183a4bd8363d63442b876486ca61))
- **eslint-plugin:** [relative-url-prefix] valid relative urls being reported ([#456](https://github.com/angular-eslint/angular-eslint/issues/456)) ([2247394](https://github.com/angular-eslint/angular-eslint/commit/2247394cf79aad9db892af5ed6378b93f8e327e6))
- **utils:** support passing `data` and `suggestions` individually for each error ([#491](https://github.com/angular-eslint/angular-eslint/issues/491)) ([70b01bd](https://github.com/angular-eslint/angular-eslint/commit/70b01bd83ddcaf3c57cab0701edb424dabf3a25f))

### Features

- **eslint-plugin:** [no-empty-lifecycle-method] add suggestion ([#463](https://github.com/angular-eslint/angular-eslint/issues/463)) ([1d1a329](https://github.com/angular-eslint/angular-eslint/commit/1d1a32971376f3b0b9cc2fee37896ebad8d25b37))
- **eslint-plugin:** [no-host-metadata-property] add option to allow static values ([#478](https://github.com/angular-eslint/angular-eslint/issues/478)) ([d64c832](https://github.com/angular-eslint/angular-eslint/commit/d64c832d6236fd53c56c67cf7c16b1c56b336aeb))
- **eslint-plugin:** [no-input-rename] add option to allow some inputs ([#475](https://github.com/angular-eslint/angular-eslint/issues/475)) ([9c861dc](https://github.com/angular-eslint/angular-eslint/commit/9c861dc8d016d89675c3bfa1f11bac5865d48b8c))
- **eslint-plugin:** [prefer-output-readonly] add suggestion ([#459](https://github.com/angular-eslint/angular-eslint/issues/459)) ([f3ff789](https://github.com/angular-eslint/angular-eslint/commit/f3ff789bfbfa298af74a8755bbacc81935a4682c))
- **eslint-plugin:** [sort-ngmodule-metadata-arrays] add fixer ([#493](https://github.com/angular-eslint/angular-eslint/issues/493)) ([32fae47](https://github.com/angular-eslint/angular-eslint/commit/32fae47cd3c69540e4a5304b5abe1adb7f3c160e))

# [12.0.0](https://github.com/angular-eslint/angular-eslint/compare/v4.3.0...v12.0.0) (2021-05-13)

### Features

- update eslint to ^7.26.0, [@typescript-eslint](https://github.com/typescript-eslint) to 4.23.0 ([9e31c38](https://github.com/angular-eslint/angular-eslint/commit/9e31c3881a13d6ce3b642b9c23c67e2e0f2d1aa1))
- update to angular v12 ([c80008d](https://github.com/angular-eslint/angular-eslint/commit/c80008df8f6b9d08daf3043dffc1be45f8cfbe81))

# [4.3.0](https://github.com/angular-eslint/angular-eslint/compare/v4.2.1...v4.3.0) (2021-05-12)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

## [4.2.1](https://github.com/angular-eslint/angular-eslint/compare/v4.2.0...v4.2.1) (2021-05-12)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [4.2.0](https://github.com/angular-eslint/angular-eslint/compare/v4.1.0...v4.2.0) (2021-04-28)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [4.1.0](https://github.com/angular-eslint/angular-eslint/compare/v4.0.0...v4.1.0) (2021-04-28)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

# [4.0.0](https://github.com/angular-eslint/angular-eslint/compare/v3.0.1...v4.0.0) (2021-04-18)

### Features

- **schematics:** options for convert-tslint-to-eslint ([#419](https://github.com/angular-eslint/angular-eslint/issues/419)) ([18fd863](https://github.com/angular-eslint/angular-eslint/commit/18fd863d6948578db96252da57702338a8ea5ea0))

## [3.0.1](https://github.com/angular-eslint/angular-eslint/compare/v3.0.0...v3.0.1) (2021-04-18)

### Bug Fixes

- **eslint-plugin:** correctly expose recommended-extra config ([#418](https://github.com/angular-eslint/angular-eslint/issues/418)) ([f727d8c](https://github.com/angular-eslint/angular-eslint/commit/f727d8c05337908b4e8b9e5f34178bb54a390fb0))

# [3.0.0](https://github.com/angular-eslint/angular-eslint/compare/v2.1.1...v3.0.0) (2021-04-17)

### Features

- v3.0.0 ([#388](https://github.com/angular-eslint/angular-eslint/issues/388)) ([f92b184](https://github.com/angular-eslint/angular-eslint/commit/f92b184c5b0b57328d0a323ac8c89f1b3017b8d4))

## [2.1.1](https://github.com/angular-eslint/angular-eslint/compare/v2.1.0...v2.1.1) (2021-04-17)

### Bug Fixes

- **eslint-plugin:** `sort-ngmodule-metadata-arrays` reporting false positives ([#408](https://github.com/angular-eslint/angular-eslint/issues/408)) ([149152a](https://github.com/angular-eslint/angular-eslint/commit/149152a43dfad6ef841fd2784ef3168c0de8d91f))
- **eslint-plugin:** directive-class-suffix reporting selectorless directives ([#394](https://github.com/angular-eslint/angular-eslint/issues/394)) ([42d4e5d](https://github.com/angular-eslint/angular-eslint/commit/42d4e5db9a76703ff8556a4050e785a530a90611))

# [2.1.0](https://github.com/angular-eslint/angular-eslint/compare/v2.0.2...v2.1.0) (2021-04-11)

### Features

- **eslint-plugin:** add rule sort-ngmodule-metadata-arrays ([#386](https://github.com/angular-eslint/angular-eslint/issues/386)) ([935afdd](https://github.com/angular-eslint/angular-eslint/commit/935afdda16970f879c3dc45d45b6f5ef7d898d97))

## [2.0.2](https://github.com/angular-eslint/angular-eslint/compare/v2.0.1...v2.0.2) (2021-03-16)

**Note:** Version bump only for package @angular-eslint/eslint-plugin

## [2.0.1](https://github.com/angular-eslint/angular-eslint/compare/v2.0.0...v2.0.1) (2021-03-14)

### Bug Fixes

- **eslint-plugin-template:** conditional-complexity error from bundling ([#373](https://github.com/angular-eslint/angular-eslint/issues/373)) ([f466c01](https://github.com/angular-eslint/angular-eslint/commit/f466c0157f5ecefe6eae9aa726aaf08853c1894d))

# [2.0.0](https://github.com/angular-eslint/angular-eslint/compare/v1.2.0...v2.0.0) (2021-03-13)

### Bug Fixes

- add docs url for both plugins ([#360](https://github.com/angular-eslint/angular-eslint/issues/360)) ([4c9b068](https://github.com/angular-eslint/angular-eslint/commit/4c9b068a13b2ff8e7d5ebc3730564658d7cdc5c6))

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

### Bug Fixes

- **eslint-plugin:** component-max-inline-declarations animations not being checked properly ([#313](https://github.com/angular-eslint/angular-eslint/issues/313)) ([61a2a0f](https://github.com/angular-eslint/angular-eslint/commit/61a2a0fc1caf19ced3781560052debf274d708a3))
- **eslint-plugin:** no-lifecycle-call invalid super calls not being reported ([#314](https://github.com/angular-eslint/angular-eslint/issues/314)) ([c44cd5d](https://github.com/angular-eslint/angular-eslint/commit/c44cd5d043a3d203efd1faaed4cbfee2c9ac2e9d))

### Features

- **eslint-plugin:** add fixer for use-pipe-transform-interface ([#260](https://github.com/angular-eslint/angular-eslint/issues/260)) ([e3f4db6](https://github.com/angular-eslint/angular-eslint/commit/e3f4db6e5d4c062aabfc19d872dc9ee6861fcd44))

# [1.1.0](https://github.com/angular-eslint/angular-eslint/compare/v1.0.0...v1.1.0) (2021-01-14)

### Bug Fixes

- **eslint-plugin:** handle DoBootstrap correctly in lifecycle rules ([#243](https://github.com/angular-eslint/angular-eslint/issues/243)) ([5010b3f](https://github.com/angular-eslint/angular-eslint/commit/5010b3f827b6089c089e5a5d55905aa3ac8839cc))
