const ERROR = 'error';
const WARN = 'warn';
const OFF = 'off';

module.exports = {
    parser: '@typescript-eslint/parser',
    plugins: ['import', '@typescript-eslint', 'prettier'],
    env: {
        node: true,
    },
    extends: [
        'eslint:recommended',
        'plugin:import/errors',
        'plugin:import/warnings',
        'plugin:@typescript-eslint/eslint-recommended',
        'plugin:@typescript-eslint/recommended',
        'plugin:prettier/recommended',
        '../../.eslintrc.js',
    ],
    settings: {
        'import/extensions': ['.js', '.jsx', '.ts', '.tsx'],
    },
    parserOptions: {
        sourceType: 'module',
        impliedStrict: true,
    },
    rules: {
        /* ************************************* */
        /* ************************************* */
        /* *** SHOULD ACCEPT UNCONDITIONALLY *** */
        /* ************************************* */
        /* ************************************* */
        /**
         * Semicolons at the end of the statements
         * Disabled due to use of prettier
         */
        'semi': OFF,

        /**
         * Max length of every line and tabulation settings {@link https://eslint.org/docs/rules/max-len}
         * Disabled due to use of prettier
         */
        'max-len': OFF,

        /**
         * Break named imports, if there's more than one {@link https://eslint.org/docs/rules/object-curly-newline}
         * Disabled due to conflicts with prettier
         */
        'object-curly-newline': OFF,

        /**
         * Spaces around curly braces in objects {@link https://eslint.org/docs/rules/curly}
         * Disabled due to use of prettier
         */
        'curly': OFF,

        /**
         * Ban call of object prototype methods directly {@link https://eslint.org/docs/rules/no-prototype-builtins}
         * Useful, but not applicable for us
         */
        'no-prototype-builtins': OFF,

        /**
         * Disallows the use of variables before they are defined {@link https://eslint.org/docs/rules/no-use-before-define}
         * Emits wrong errors {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/no-use-before-define.md#how-to-use}
         */
        'no-use-before-define': OFF,

        /**
         * Enforces return statements in callbacks of array's methods {@link https://eslint.org/docs/rules/array-callback-return}
         * There is no need of using array methods if no return value provided
         */
        'array-callback-return': ERROR,

        /**
         * Requires 'for in' loops to include an 'if' statement {@link https://eslint.org/docs/rules/guard-for-in}
         * Could be useful, but most of the time is annoying
         */
        'guard-for-in': OFF,

        /**
         * Disallows bitwise operators {@link https://eslint.org/docs/rules/no-bitwise}
         * We are using bitwise operators
         */
        'no-bitwise': OFF,

        /**
         * Ensures an imported module can be resolved to a module on the local filesystem, as defined by standard Node require.resolve behavior {@link https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/no-unresolved.md}
         * Doesn't work properly TODO: Try to fix troubling resolver
         */
        'import/no-unresolved': OFF,

        /**
         * Ensure consistent use of file extension within the import path {@link https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/extensions.md}
         * Doesn't work properly TODO: Try to fix troubling resolver
         */
        'import/extensions': [
            'error',
            'ignorePackages',
            { '': 'never', 'js': 'never', 'jsx': 'never', 'ts': 'never', 'tsx': 'never' },
        ],

        /**
         * Ensures that there is no resolvable path back to this module via its dependencies {@link https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/no-cycle.md}
         */
        'import/no-cycle': ERROR,

        /** ****************************** **/
        /** ****************************** **/
        /** ******* SHOULD DISCUSS ******* **/
        /** ****************************** **/
        /** ****************************** **/
        /** Enforces camelcase naming convention {@link https://eslint.org/docs/rules/camelcase} */
        'camelcase': [WARN, { ignoreImports: true, allow: ['^UNSAFE_'] }],

        /** Enforces the consistent use of the radix argument when using 'parseInt()' {@link https://eslint.org/docs/rules/radix} */
        'radix': WARN,

        /** Enforces dot notation whenever possible {@link https://eslint.org/docs/rules/dot-notation}  */
        'dot-notation': OFF,

        /** Enforces a maximum number of classes per file {@link https://eslint.org/docs/rules/max-classes-per-file} */
        'max-classes-per-file': [ERROR, 1],

        /** Requires a default case in switch statements {@link https://eslint.org/docs/rules/default-case} */
        'default-case': OFF,

        /** Requires variable declarations to be at the top of their scope {@link https://eslint.org/docs/rules/vars-on-top} */
        'vars-on-top': OFF,

        /** Requires or disallows named function expressions {@link https://eslint.org/docs/rules/func-names} */
        'func-names': OFF,

        /** Enforces consistent spacing after the '//' or '/*' in a comment {@link https://eslint.org/docs/rules/spaced-comment} */
        'spaced-comment': [
            WARN,
            'always',
            {
                line: {
                    markers: ['/', '**'],
                    exceptions: ['-', '+'],
                },
                block: {
                    markers: ['!', '**'],
                    exceptions: ['*'],
                    balanced: true,
                },
            },
        ],

        /** Requires braces in arrow function bodies {@link https://eslint.org/docs/rules/arrow-body-style} */
        'arrow-body-style': WARN,

        /** Requires 'return' statements to either always or never specify values {@link https://eslint.org/docs/rules/consistent-return} */
        'consistent-return': OFF,

        /** Requires or disallows assignment operator shorthand where possible {@link https://eslint.org/docs/rules/operator-assignment} */
        'operator-assignment': [WARN, 'always'],

        /** Requires or disallows method and property shorthand syntax for object literals {@link https://eslint.org/docs/rules/object-shorthand} */
        'object-shorthand': [ERROR, 'properties', { avoidQuotes: true }],

        /** Enforces default clauses in switch statements to be last {@link https://eslint.org/docs/rules/default-case-last} */
        'default-case-last': OFF,

        /** Enforces default parameters to be last {@link https://eslint.org/docs/rules/default-param-last} */
        'default-param-last': ERROR,

        /** Enforces that class methods utilize 'this' {@link https://eslint.org/docs/rules/class-methods-use-this} */
        'class-methods-use-this': OFF,

        /** Prefer the use of rest operator for arguments, rather than arguments magic var {@link https://eslint.org/docs/rules/prefer-rest-params} */
        'prefer-rest-params': ERROR,

        /** Requires const declarations for variables that are never reassigned after declared {@link https://eslint.org/docs/rules/prefer-const} */
        'prefer-const': ERROR,

        /** Requires destructuring from arrays and/or objects {@link https://eslint.org/docs/rules/prefer-destructuring} */
        'prefer-destructuring': OFF,

        /** Prefer spread operator over 'apply' method {@link https://eslint.org/docs/rules/prefer-spread} */
        'prefer-spread': WARN,

        /** Requires using arrow functions for callbacks {@link https://eslint.org/docs/rules/prefer-arrow-callback} */
        'prefer-arrow-callback': ERROR,

        /** Requires using Error objects as Promise rejection reasons {@link https://eslint.org/docs/rules/prefer-promise-reject-errors} */
        'prefer-promise-reject-errors': [WARN, { allowEmptyReject: true }],

        /** Suggests using template literals instead of string concatenation {@link https://eslint.org/docs/rules/prefer-template} */
        'prefer-template': WARN,

        /** Requires 'let' or 'const' instead of 'var' {@link https://eslint.org/docs/rules/no-var} */
        'no-var': WARN,

        /** Disallows unnecessary boolean casts {@link https://eslint.org/docs/rules/no-extra-boolean-cast#no-extra-boolean-cast} */
        'no-extra-boolean-cast': [ERROR, { enforceForLogicalOperands: true }],

        /** Disallows use of the void operator {@link https://eslint.org/docs/rules/no-void} */
        'no-void': OFF,

        /** Disallows empty block statements {@link https://eslint.org/docs/rules/no-empty#no-empty} */
        'no-empty': [ERROR, { allowEmptyCatch: true }],

        /** Disallows the use of console {@link https://eslint.org/docs/rules/no-console} */
        'no-console': [WARN, { allow: ['warn', 'error'] }],

        /** Disallows continue statements {@link https://eslint.org/docs/rules/no-continue} */
        'no-continue': OFF,

        /** Disallows the use of 'alert', 'confirm', and 'prompt' {@link https://eslint.org/docs/rules/no-alert} */
        'no-alert': WARN,

        /** Disallows unused expressions {@link https://eslint.org/docs/rules/no-unused-expressions} */
        'no-unused-expressions': [
            ERROR,
            { allowShortCircuit: true, allowTaggedTemplates: true, allowTernary: true, enforceForJSX: true },
        ],

        /** Disallows 'if' statements as the only statement in 'else' blocks {@link https://eslint.org/docs/rules/no-lonely-if} */
        'no-lonely-if': WARN,

        /** Disallows dangling underscores in identifiers {@link https://eslint.org/docs/rules/no-underscore-dangle} */
        'no-underscore-dangle': WARN,

        /** Disallows reassignment of function parameters {@link https://eslint.org/docs/rules/no-param-reassign} */
        'no-param-reassign': [ERROR, { props: true, ignorePropertyModificationsFor: ['draftState'] }],

        /** Disallows nested ternary expressions {@link https://eslint.org/docs/rules/no-nested-ternary} */
        'no-nested-ternary': WARN,

        /** Disallows lexical declarations in case/default clauses {@link https://eslint.org/docs/rules/no-case-declarations} */
        'no-case-declarations': ERROR,

        /** Disallows unnecessary escape characters {@link https://eslint.org/docs/rules/no-useless-escape} */
        'no-useless-escape': WARN,

        /** Disallows unnecessary concatenation of strings {@link https://eslint.org/docs/rules/no-useless-concat} */
        'no-useless-concat': WARN,

        /** Disallows unnecessary constructors {@link https://eslint.org/docs/rules/no-useless-constructor} */
        'no-useless-constructor': WARN,

        /** Disallows ternary operators when simpler alternatives exist {@link https://eslint.org/docs/rules/no-unneeded-ternary} */
        'no-unneeded-ternary': ERROR,

        /** Disallows 'return' before 'else' {@link https://eslint.org/docs/rules/no-else-return} */
        'no-else-return': [ERROR, { allowElseIf: false }],

        /** Disallows assignment operators in 'return' statements {@link https://eslint.org/docs/rules/no-return-assign} */
        'no-return-assign': [ERROR, 'except-parens'],

        /** Disallows unnecessary return await {@link https://eslint.org/docs/rules/no-return-await} */
        'no-return-await': ERROR,

        /** Disallows returning values from Promise executor functions {@link https://eslint.org/docs/rules/no-promise-executor-return} */
        'no-promise-executor-return': OFF,

        /** Disallows specified names in exports {@link https://eslint.org/docs/rules/no-restricted-exports} */
        'no-restricted-exports': OFF,

        /** Disallows the unary operators '++' and '--' {@link https://eslint.org/docs/rules/no-plusplus} */
        'no-plusplus': OFF,

        /** Restricts what can be thrown as an exception {@link https://eslint.org/docs/rules/no-throw-literal} */
        'no-throw-literal': ERROR,

        /** Disallows specified syntax {@link https://eslint.org/docs/rules/no-restricted-syntax} */
        'no-restricted-syntax': [
            'error',
            {
                selector: 'LabeledStatement',
                message:
                    'Labels are a form of GOTO; using them makes code confusing and hard to maintain and understand.',
            },
            {
                selector: 'WithStatement',
                message:
                    '`with` is disallowed in strict mode because it makes code impossible to predict and optimize.',
            },
        ],

        /** Disallows await inside of loops {@link https://eslint.org/docs/rules/no-await-in-loop} */
        'no-await-in-loop': WARN,

        /** Disallows returning values in constructor {@link https://eslint.org/docs/latest/rules/no-constructor-return} */
        'no-constructor-return': OFF,
    },

    overrides: [
        {
            files: ['*.ts', '*.tsx'],
            rules: {
                /** Requires using either 'T[]' or 'Array<T>' for arrays {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/array-type.md} */
                '@typescript-eslint/array-type': [ERROR, { default: 'array-simple', readonly: 'array-simple' }],

                /** Disables usage of 'any' type {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/no-explicit-any.md} */
                '@typescript-eslint/no-explicit-any': OFF,

                /** Ban the usage of certain typechecking suppression comments {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/ban-ts-comment.md} */
                '@typescript-eslint/ban-ts-comment': [
                    ERROR,
                    {
                        'ts-expect-error': 'allow-with-description',
                        'ts-ignore': true,
                        'ts-nocheck': true,
                        'ts-check': false,
                        'minimumDescriptionLength': 10,
                    },
                ],

                /** Restrict usage of a certain builtin types in TS {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/ban-types.md} */
                '@typescript-eslint/ban-types': WARN,

                /** Disallow the declaration of empty interfaces {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/no-empty-interface.md} */
                '@typescript-eslint/no-empty-interface': [ERROR, { allowSingleExtends: true }],

                /** Disallow unused variables and TS entities {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/no-unused-vars.md} */
                '@typescript-eslint/no-unused-vars': [
                    ERROR,
                    { vars: 'all', args: 'after-used', ignoreRestSiblings: true, argsIgnorePattern: '^_' },
                ],

                /** Disallows empty functions {@link https://eslint.org/docs/rules/no-empty-function} */
                '@typescript-eslint/no-empty-function': OFF,

                /** Disallow aliasing 'this' {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/no-this-alias.md} */
                '@typescript-eslint/no-this-alias': ERROR,

                /** Disallow the use of variables before they are defined {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/no-use-before-define.md} */
                '@typescript-eslint/no-use-before-define': [
                    ERROR,
                    { functions: false, enums: true, typedefs: true, ignoreTypeReferences: true },
                ],

                /** Disallows the use of require statements except in import statements {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/no-var-requires.md} */
                '@typescript-eslint/no-var-requires': OFF,

                /** Disallows explicit type declarations for variables or parameters initialized to a number, string, or boolean {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/no-inferrable-types.md} */
                '@typescript-eslint/no-inferrable-types': ERROR,

                /** Require explicit return and argument types on exported functions' and classes' public class methods {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/explicit-module-boundary-types.md} */
                '@typescript-eslint/explicit-module-boundary-types': [
                    WARN,
                    {
                        allowArgumentsExplicitlyTypedAsAny: true,
                        allowHigherOrderFunctions: true,
                        allowTypedFunctionExpressions: true,
                        allowDirectConstAssertionInArrowFunctions: true,
                        allowedNames: [
                            'componentDidMount',
                            'componentDidUpdate',
                            'shouldComponentUpdate',
                            'componentWillUnmount',
                            'getSnapshotBeforeUpdate',
                            'componentDidCatch',
                            'render',
                        ],
                    },
                ],

                /** Require explicit return types on functions and class methods {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/explicit-function-return-type.md} */
                '@typescript-eslint/explicit-function-return-type': OFF,

                /** Disallows non-null assertions using the '!' postfix operator {@link https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/docs/rules/no-non-null-assertion.md} */
                '@typescript-eslint/no-non-null-assertion': WARN,

                /** Requires or disallows an empty line between class members {@link https://typescript-eslint.io/rules/lines-between-class-members/} */
                '@typescript-eslint/lines-between-class-members': [
                    WARN,
                    'always',
                    { exceptAfterOverload: true, members: 'never' },
                ],

                // Disabling JS rules in favor of TS analogues
                'no-shadow': OFF,
                'no-undef': OFF,
                'no-unused-vars': OFF,
                'no-redeclare': OFF,
                'lines-between-class-members': OFF,
            },
        },
        {
            files: ['*.js', '*.jsx'],
            rules: {
                /** Disallows identifiers from shadowing restricted names {@link https://eslint.org/docs/rules/no-shadow-restricted-names} */
                'no-shadow': ERROR,

                /** Disallows the use of undeclared variables {@link https://eslint.org/docs/rules/no-undef} */
                'no-undef': ERROR,

                /** Disallows unused variables {@link https://eslint.org/docs/rules/no-unused-vars} */
                'no-unused-vars': [
                    ERROR,
                    { vars: 'all', args: 'after-used', ignoreRestSiblings: true, argsIgnorePattern: '^_' },
                ],

                /** Disallows variable re-declarations {@link https://eslint.org/docs/rules/no-redeclare} */
                'no-redeclare': ERROR,

                /** Requires or disallows an empty line between class members {@link https://eslint.org/docs/rules/lines-between-class-members} */
                'lines-between-class-members': [WARN, 'always', { exceptAfterSingleLine: true }],

                // Disabling TS rules for JS files
                '@typescript-eslint/no-explicit-any': OFF,
                '@typescript-eslint/ban-ts-comment': OFF,
                '@typescript-eslint/ban-types': OFF,
                '@typescript-eslint/no-empty-interface': OFF,
                '@typescript-eslint/no-unused-vars': OFF,
                '@typescript-eslint/no-empty-function': OFF,
                '@typescript-eslint/no-this-alias': OFF,
                '@typescript-eslint/no-var-requires': OFF,
                '@typescript-eslint/no-inferrable-types': OFF,
                '@typescript-eslint/explicit-module-boundary-types': OFF,
                '@typescript-eslint/lines-between-class-members': OFF,
                '@typescript-eslint/no-use-before-define': OFF,
            },
        },
    ],
};
