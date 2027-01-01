import { convertAnnotatedSourceToFailureCase } from '@angular-eslint/test-utils';
import type {
  InvalidTestCase,
  ValidTestCase,
} from '@typescript-eslint/rule-tester';
import type {
  MessageIds,
  Options,
} from '../../../src/rules/sort-keys-in-type-decorator';

export const valid: readonly (string | ValidTestCase<Options>)[] = [
  // All known Component properties in default order
  `
@Component({
  selector: 'app-test',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './test.component.html',
  template: '<div>Test</div>',
  styleUrl: './test.component.css',
  styleUrls: ['./test.component.css'],
  styles: ['div { color: red; }'],
  providers: [TestService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  viewProviders: [ViewService],
  host: { '[class.test]': 'true' },
  hostDirectives: [TestDirective],
  inputs: ['value'],
  outputs: ['change'],
  animations: [trigger('test', [])],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  exportAs: 'appTest',
  queries: { contentChild: new ContentChild('test') },
  preserveWhitespaces: false,
  jit: true,
  moduleId: 'test-module',
  interpolation: ['{{', '}}']
})
export class TestComponent {}
  `,
  // All known Directive properties in default order
  `
@Directive({
  selector: '[appTest]',
  standalone: true,
  providers: [TestService],
  host: { '[class.test]': 'true' },
  hostDirectives: [OtherDirective],
  inputs: ['value'],
  outputs: ['change'],
  exportAs: 'appTest',
  queries: { contentChild: new ContentChild('test') },
  jit: true
})
export class TestDirective {}
  `,
  // All known NgModule properties in default order
  `
@NgModule({
  id: 'test-module',
  imports: [CommonModule],
  declarations: [TestComponent],
  providers: [TestService],
  exports: [TestComponent],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  jit: true
})
export class TestModule {}
  `,
  // All known Pipe properties in default order
  `
@Pipe({
  name: 'testPipe',
  standalone: true,
  pure: false
})
export class TestPipe {}
  `,
  {
    code: `
    @Type({
      a: 'a',
      b: 'b',
      c: 'c'
    })
    class Test {}
    `,
  },
  {
    code: `
    @Type({})
    class Test {}
    `,
  },
  {
    code: `
    @Type({
      a: 'a'
    })
    class Test {}
    `,
  },
  {
    code: `
      @Component({
        selector: 'app-root',
        imports: [CommonModule],
        standalone: true,
        templateUrl: './app.component.html',
        styleUrl: './app.component.css',
        encapsulation: ViewEncapsulation.None,
        changeDetection: ChangeDetectionStrategy.OnPush
      })
      class Test {}
    `,
    options: [
      {
        Component: [
          'selector',
          'imports',
          'standalone',
          'templateUrl',
          'styleUrl',
          'encapsulation',
          'changeDetection',
        ],
      },
    ],
  },
  {
    code: `
      @Directive({
        selector: '[app-test]',
        standalone: true
      })
      class Test {}
    `,
    options: [
      {
        Directive: ['selector', 'standalone'],
      },
    ],
  },
  {
    code: `
      @NgModule({
        declarations: [AppComponent],
        imports: [CommonModule]
      })
      class Test {}
    `,
    options: [
      {
        NgModule: ['declarations', 'imports'],
      },
    ],
  },
  {
    code: `
      @Pipe({
        name: 'myPipe',
        standalone: true
      })
      class Test {}
    `,
    options: [
      {
        Pipe: ['name', 'standalone'],
      },
    ],
  },
  {
    code: `
      @Component({
        selector: 'app-root',
        templateUrl: './app.component.html',
        styleUrl: './app.component.css'
      })
      class Test {}
    `,
    options: [
      {
        Component: [
          'selector',
          'imports',
          'standalone',
          'templateUrl',
          'styleUrl',
          'encapsulation',
          'changeDetection',
        ],
      },
    ],
  },
  {
    code: `
      @NgModule({
        declarations: [AppComponent],
        exports: [AppComponent]
      })
      class Test {}
    `,
    options: [
      {
        NgModule: [
          'declarations',
          'imports',
          'exports',
          'providers',
          'bootstrap',
        ],
      },
    ],
  },
  {
    code: `
      @Component({
        // Comment above selector
        selector: 'app-root', // Inline comment for selector
        /* Multi-line comment 
           above imports */
        imports: [
          CommonModule,
          FormsModule
        ], // Inline comment after imports
        standalone: true,
        templateUrl: './app.component.html',
        styleUrl: './app.component.css',
        // Comment above encapsulation
        encapsulation: ViewEncapsulation.None,
        changeDetection: ChangeDetectionStrategy.OnPush
      })
      class Test {}
    `,
    options: [
      {
        Component: [
          'selector',
          'imports',
          'standalone',
          'templateUrl',
          'styleUrl',
          'encapsulation',
          'changeDetection',
        ],
      },
    ],
  },
  {
    code: `
      @NgModule({
        // Leading comment for declarations
        declarations: [
          /* Component list comment */
          AppComponent,
          HeaderComponent
        ],
        imports: [
          CommonModule, // Common module comment
          RouterModule /* Router module comment */
        ],
        /* Multi-line export comment
           with multiple lines
           before the property */
        exports: [AppComponent]
      })
      class Test {}
    `,
    options: [
      {
        NgModule: [
          'declarations',
          'imports',
          'exports',
          'providers',
          'bootstrap',
        ],
      },
    ],
  },
  {
    code: `
      @Component({
        selector: 'app-root',
        custom: true
      })
      class Test {}
    `,
    options: [
      {
        Component: ['selector'],
        allowUnconfiguredProperties: true,
      },
    ],
  },
  {
    code: `
      @Component({
        selector: 'app-root',
        template: '<div></div>'
      })
      class Test {}
    `,
    options: [
      {
        Component: ['selector', 'template'],
        allowUnconfiguredProperties: false,
      },
    ],
  },
  {
    code: `
      @Component({
        moduleId: 'test-module',
        standalone: true,
        selector: 'app-root',
        imports: [CommonModule],
        template: '<div></div>',
        styleUrl: './app.component.css',
        encapsulation: ViewEncapsulation.None,
        changeDetection: ChangeDetectionStrategy.OnPush,
        providers: [TestService],
        host: {'[class.test]': 'true'}
      })
      class TestComponent {}

      @Directive({
        standalone: true,
        selector: '[appTest]',
        inputs: ['value'],
        outputs: ['change'],
        providers: [TestService],
        host: {'[class.test]': 'true'}
      })
      class TestDirective {}

      @Injectable({
        providedIn: 'root'
      })
      class TestService {}

      @NgModule({
        id: 'test-module',
        imports: [CommonModule],
        declarations: [TestComponent],
        providers: [TestService],
        exports: [TestComponent],
        bootstrap: [AppComponent],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      })
      class TestModule {}

      @Pipe({
        standalone: true,
        name: 'testPipe',
        pure: true
      })
      class TestPipe {}
    `,
    options: [
      {
        Component: [
          'moduleId',
          'standalone',
          'signal',
          'selector',
          'imports',
          'template',
          'templateUrl',
          'styleUrl',
          'styleUrls',
          'styles',
          'encapsulation',
          'changeDetection',
          'providers',
          'viewProviders',
          'animations',
          'entryComponents',
          'preserveWhitespaces',
          'interpolation',
          'hostDirectives',
          'host',
        ],
        Directive: [
          'standalone',
          'selector',
          'inputs',
          'outputs',
          'providers',
          'exportAs',
          'queries',
          'hostDirectives',
          'host',
          'jit',
        ],
        Injectable: ['providedIn'],
        NgModule: [
          'id',
          'jit',
          'imports',
          'declarations',
          'providers',
          'exports',
          'entryComponents',
          'bootstrap',
          'schemas',
        ],
        Pipe: ['standalone', 'name', 'pure'],
        allowUnconfiguredProperties: false,
      },
    ],
  },
  {
    code: `
      @Component({
        selector: 'app-root'
      })
      class TestComponent {}

      @Injectable({
        useFactory: createService
      })
      class TestService {}
    `,
    options: [
      {
        Component: ['selector'],
        allowUnconfiguredProperties: false,
      },
    ],
  },
];

export const invalid: readonly InvalidTestCase<MessageIds, Options>[] = [
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when Component decorator keys are not sorted according to specified order',
    annotatedSource: `
      @Component({
        changeDetection: ChangeDetectionStrategy.OnPush,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        selector: 'app-root',
        imports: [CommonModule],
        standalone: true,
        templateUrl: './app.component.html',
        styleUrl: './app.component.css',
        encapsulation: ViewEncapsulation.None
      })
      class Test {
      }
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'Component',
      expectedOrder:
        'selector, imports, standalone, templateUrl, styleUrl, encapsulation, changeDetection',
    },
    options: [
      {
        Component: [
          'selector',
          'imports',
          'standalone',
          'templateUrl',
          'styleUrl',
          'encapsulation',
          'changeDetection',
        ],
      },
    ],
    annotatedOutput: `
      @Component({
        selector: 'app-root',
        imports: [CommonModule],
        standalone: true,
        templateUrl: './app.component.html',
        styleUrl: './app.component.css',
        encapsulation: ViewEncapsulation.None,
        changeDetection: ChangeDetectionStrategy.OnPush
      })
      class Test {
      }
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when Directive decorator keys are not sorted according to specified order',
    annotatedSource: `
      @Directive({
        standalone: true,
        ~~~~~~~~~~~~~~~~
        selector: '[app-test]'
      })
      class Test {
      }
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'Directive',
      expectedOrder: 'selector, standalone',
    },
    options: [
      {
        Directive: ['selector', 'standalone'],
      },
    ],
    annotatedOutput: `
      @Directive({
        selector: '[app-test]',
        standalone: true
      })
      class Test {
      }
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when NgModule decorator keys are not sorted according to specified order',
    annotatedSource: `
      @NgModule({
        imports: [CommonModule],
        ~~~~~~~~~~~~~~~~~~~~~~~
        declarations: [AppComponent]
      })
      class Test {
      }
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'NgModule',
      expectedOrder: 'declarations, imports',
    },
    options: [
      {
        NgModule: ['declarations', 'imports'],
      },
    ],
    annotatedOutput: `
      @NgModule({
        declarations: [AppComponent],
        imports: [CommonModule]
      })
      class Test {
      }
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when Pipe decorator keys are not sorted according to specified order',
    annotatedSource: `
      @Pipe({
        standalone: true,
        ~~~~~~~~~~~~~~~~
        name: 'myPipe'
      })
      class Test {
      }
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'Pipe',
      expectedOrder: 'name, standalone',
    },
    options: [
      {
        Pipe: ['name', 'standalone'],
      },
    ],
    annotatedOutput: `
      @Pipe({
        name: 'myPipe',
        standalone: true
      })
      class Test {
      }
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should fail when partial properties are not in correct order',
    annotatedSource: `
      @Component({
        styleUrl: './app.component.css',
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        selector: 'app-root',
        templateUrl: './app.component.html'
      })
      class Test {
      }
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'Component',
      expectedOrder: 'selector, templateUrl, styleUrl',
    },
    options: [
      {
        Component: [
          'selector',
          'imports',
          'standalone',
          'templateUrl',
          'styleUrl',
          'encapsulation',
          'changeDetection',
        ],
      },
    ],
    annotatedOutput: `
      @Component({
        selector: 'app-root',
        templateUrl: './app.component.html',
        styleUrl: './app.component.css'
      })
      class Test {
      }
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should fail when partial NgModule properties are not in correct order',
    annotatedSource: `
      @NgModule({
        exports: [AppComponent],
        ~~~~~~~~~~~~~~~~~~~~~~~
        declarations: [AppComponent]
      })
      class Test {
      }
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'NgModule',
      expectedOrder: 'declarations, exports',
    },
    options: [
      {
        NgModule: [
          'declarations',
          'imports',
          'exports',
          'providers',
          'bootstrap',
        ],
      },
    ],
    annotatedOutput: `
      @NgModule({
        declarations: [AppComponent],
        exports: [AppComponent]
      })
      class Test {
      }
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should handle basic inline comments when sorting properties',
    annotatedSource: `
      @Component({
        styleUrl: './app.component.css', // Inline comment for styleUrl
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        selector: 'app-root' // Inline comment for selector
      })
      class Test {}
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'Component',
      expectedOrder: 'selector, styleUrl',
    },
    options: [
      {
        Component: ['selector', 'styleUrl'],
      },
    ],
    annotatedOutput: `
      @Component({
        selector: 'app-root', // Inline comment for selector
        styleUrl: './app.component.css' // Inline comment for styleUrl
      })
      class Test {}
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should preserve leading comments when sorting properties',
    annotatedSource: `
      @Component({
        // Comment above styleUrl
        styleUrl: './app.component.css',
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        // Comment above selector
        selector: 'app-root'
      })
      class Test {}
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'Component',
      expectedOrder: 'selector, styleUrl',
    },
    options: [
      {
        Component: ['selector', 'styleUrl'],
      },
    ],
    annotatedOutput: `
      @Component({
        // Comment above selector
        selector: 'app-root',
        // Comment above styleUrl
        styleUrl: './app.component.css'
      })
      class Test {}
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should preserve multi-line comments when sorting properties',
    annotatedSource: `
      @Component({
        /* This is a multi-line comment
           above styleUrl property */
        styleUrl: './app.component.css',
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        /* This is a multi-line comment
           above selector property */
        selector: 'app-root'
      })
      class Test {}
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'Component',
      expectedOrder: 'selector, styleUrl',
    },
    options: [
      {
        Component: ['selector', 'styleUrl'],
      },
    ],
    annotatedOutput: `
      @Component({
        /* This is a multi-line comment
           above selector property */
        selector: 'app-root',
        /* This is a multi-line comment
           above styleUrl property */
        styleUrl: './app.component.css'
      })
      class Test {}
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description: 'should properly handle comments when sorting properties',
    annotatedSource: `
      @Component({
        // Comment above changeDetection
        changeDetection: ChangeDetectionStrategy.OnPush, // Inline comment for changeDetection
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        /* Multi-line comment
           above selector */
        selector: 'app-root', /* Inline multi-line comment after selector */
        // Comment above imports
        imports: [
          // Comment inside imports array
          CommonModule, // Comment after CommonModule
          FormsModule /* Comment after FormsModule */
        ],
        /* Comment above standalone */
        standalone: true, // Comment after standalone
        // Comment above templateUrl
        templateUrl: './app.component.html',
        /* Multi-line comment
           above styleUrl */
        styleUrl: './app.component.css',
        // Comment above encapsulation
        encapsulation: ViewEncapsulation.None /* Inline comment for encapsulation */
      })
      class Test {}
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'Component',
      expectedOrder:
        'selector, imports, standalone, templateUrl, styleUrl, encapsulation, changeDetection',
    },
    options: [
      {
        Component: [
          'selector',
          'imports',
          'standalone',
          'templateUrl',
          'styleUrl',
          'encapsulation',
          'changeDetection',
        ],
      },
    ],
    annotatedOutput: `
      @Component({
        /* Multi-line comment
           above selector */
        selector: 'app-root', /* Inline multi-line comment after selector */
        // Comment above imports
        imports: [
          // Comment inside imports array
          CommonModule, // Comment after CommonModule
          FormsModule /* Comment after FormsModule */
        ],
        /* Comment above standalone */
        standalone: true, // Comment after standalone
        // Comment above templateUrl
        templateUrl: './app.component.html',
        /* Multi-line comment
           above styleUrl */
        styleUrl: './app.component.css',
        // Comment above encapsulation
        encapsulation: ViewEncapsulation.None, /* Inline comment for encapsulation */
        // Comment above changeDetection
        changeDetection: ChangeDetectionStrategy.OnPush // Inline comment for changeDetection
      })
      class Test {}
    `,
  }),
  convertAnnotatedSourceToFailureCase({
    description:
      'should preserve unconfigured properties like providers when sorting',
    annotatedSource: `
      @Component({
        styleUrl: './app.component.css',
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        selector: 'app-root',
        templateUrl: './app.component.html',
        providers: [MyService, myProvider]
      })
      class Test {
      }
    `,
    messageId: 'incorrectOrder',
    data: {
      decorator: 'Component',
      expectedOrder: 'selector, templateUrl, styleUrl',
    },
    options: [
      {
        Component: [
          'selector',
          'imports',
          'standalone',
          'templateUrl',
          'styleUrl',
          'encapsulation',
          'changeDetection',
          // providers is intentionally not configured here to cover: https://github.com/angular-eslint/angular-eslint/issues/2455
        ],
      },
    ],
    annotatedOutput: `
      @Component({
        selector: 'app-root',
        templateUrl: './app.component.html',
        styleUrl: './app.component.css',
        providers: [MyService, myProvider]
      })
      class Test {
      }
    `,
  }),
  {
    code: `
      @Component({
        custom: true
      })
      class Test {}
    `,
    options: [
      {
        Component: ['selector'],
        allowUnconfiguredProperties: false,
      },
    ],
    errors: [
      {
        messageId: 'unconfiguredProperty',
        data: {
          decorator: 'Component',
          property: 'custom',
        },
      },
    ],
  },
  {
    code: `
      @Component({
        template: '<div></div>',
        custom: true,
        selector: 'app-root'
      })
      class Test {}
    `,
    options: [
      {
        Component: ['selector', 'template'],
        allowUnconfiguredProperties: false,
      },
    ],
    errors: [
      {
        messageId: 'incorrectOrder',
        data: {
          decorator: 'Component',
          expectedOrder: 'selector, template',
        },
      },
      {
        messageId: 'unconfiguredProperty',
        data: {
          decorator: 'Component',
          property: 'custom',
        },
      },
    ],
    output: `
      @Component({
        selector: 'app-root',
        template: '<div></div>',
        custom: true
      })
      class Test {}
    `,
  },
  {
    code: `
      @Injectable({
        useFactory: createService,
        providedIn: 'root'
      })
      class TestService {}
    `,
    errors: [
      {
        messageId: 'incorrectOrder',
        data: {
          decorator: 'Injectable',
          expectedOrder: 'providedIn, useFactory',
        },
      },
    ],
    output: `
      @Injectable({
        providedIn: 'root',
        useFactory: createService
      })
      class TestService {}
    `,
  },
  {
    // should not fix if there is a spread, as sorting could change which value is used
    code: `
      @NgModule({
        providers: [],
        ...sharedModule,
        imports: []
      })
      class Test {}
    `,
    errors: [
      {
        messageId: 'incorrectOrder',
        data: {
          decorator: 'NgModule',
          expectedOrder: 'imports, providers',
        },
      },
    ],
    output: null,
  },
  {
    // should not fix if there are several keys without a plain name
    code: `
      @Component({
        template: '',
        'first-key': 1,
        'second-key': 2,
        selector: 'app-root'
      })
      class Test {}
    `,
    errors: [
      {
        messageId: 'incorrectOrder',
        data: {
          decorator: 'Component',
          expectedOrder: 'selector, template',
        },
      },
    ],
    output: null,
  },
  {
    // should keep comments after the last property
    code: `
      @Component({
        template: '',
        selector: 'app-root', // same line
        // providers: [],
        /* last */
      })
      class Test {}
    `,
    errors: [
      {
        messageId: 'incorrectOrder',
        data: {
          decorator: 'Component',
          expectedOrder: 'selector, template',
        },
      },
    ],
    output: `
      @Component({
        selector: 'app-root', // same line
        template: ''
        // providers: [],
        /* last */
      })
      class Test {}
    `,
  },
];
