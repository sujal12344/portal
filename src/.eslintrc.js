const ERROR = 'error';
const WARN = 'error';
const OFF = 'off';

module.exports = {
    parser: '@typescript-eslint/parser',
    plugins: ['react', 'react-hooks'],
    env: {
        browser: true,
        es2021: true,
        jest: true,
    },
    globals: {
        $: 'readable',
        jQuery: 'readable',
        JSX: 'readable',
        Intercom: 'readable',
    },
    extends: [
        'airbnb',
        'airbnb/hooks',
        'plugin:import/errors',
        'plugin:import/warnings',
        'prettier',
        '../configs/eslint/.eslintrc.js',
        'plugin:jsx-a11y/recommended',
        'plugin:react/recommended',
        'plugin:react-hooks/recommended',
    ],
    parserOptions: {
        ecmaFeatures: {
            jsx: true,
        },
        sourceType: 'module',
        impliedStrict: true,
    },
    settings: {
        'react': {
            version: 'detect',
        },
        'import/resolver': {
            node: {
                extensions: ['.js', '.jsx', '.ts', '.tsx'],
                paths: ['src'],
                moduleDirectory: ['node_modules', 'src/'],
            },
        },
    },
    rules: {
        /* ************************************* */
        /* ************************************* */
        /* *** SHOULD ACCEPT UNCONDITIONALLY *** */
        /* ************************************* */
        /* ************************************* */

        /**
         * Reports use of a default export as a locally named import {@link https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/no-named-default.md}
         * Prevents useful reexporting syntax {@example `export { default } './module'`}
         */
        'import/no-named-default': OFF,

        /**
         * Guarantees default props for optional props {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/require-default-props.md}
         * Could be applicable if not for the TS
         */
        'react/require-default-props': OFF,

        /**
         * Forbid the use of certain prop types {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/forbid-prop-types.md}
         * We aren't using prop types
         */
        'react/forbid-prop-types': OFF,

        /**
         * Prevent definitions of unused propTypes {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/no-unused-prop-types.md}
         * Great help
         */
        'react/no-unused-prop-types': WARN,

        /**
         * Guards components with prop types usage {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/prop-types.md}
         * We aren't using prop types
         */
        'react/prop-types': OFF,

        /**
         * Prevent missing React when using JSX {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/react-in-jsx-scope.md}
         * Can be turned off since version 17 of react
         */
        'react/react-in-jsx-scope': OFF,

        /**
         * Prevent usage of unknown DOM property {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/no-unknown-property.md}
         * Unnecessary due to use of TS
         */
        'react/no-unknown-property': OFF,

        /**
         * Enforce consistent usage of destructuring assignment of props, state, and context {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/destructuring-assignment.md}
         * Mostly the rule is annoying
         */
        'react/destructuring-assignment': OFF,

        /**
         * Prevent usage of unsafe `target='_blank'` {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/jsx-no-target-blank.md}
         * Security measures
         */
        'react/jsx-no-target-blank': ERROR,

        /**
         * Check if anchor has a valid href prop {@link https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/anchor-is-valid.md}
         * Disabled to ease HTML writing
         */
        'jsx-a11y/anchor-is-valid': OFF,

        /**
         * Check if controls has correct a11y texts {@link https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/control-has-associated-label.md}
         * Disabled to ease HTML writing
         */
        'jsx-a11y/control-has-associated-label': OFF,

        /**
         * Require associated label for inputs {@link https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/label-has-associated-control.md}
         */
        'jsx-a11y/label-has-associated-control': OFF, // TODO: Can be customized

        /** ****************************** **/
        /** ****************************** **/
        /** ******* SHOULD DISCUSS ******* **/
        /** ****************************** **/
        /** ****************************** **/
        /** Disallows the use of 'Math.pow' in favor of the '**' operator {@link https://eslint.org/docs/rules/prefer-exponentiation-operator} */
        'prefer-exponentiation-operator': WARN,

        /** Enforce a convention in module import order {@link https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/order.md} */
        'import/order': [
            WARN,
            {
                'groups': ['external', 'builtin', 'internal', ['parent', 'sibling'], 'index'],
                'pathGroups': [
                    {
                        group: 'external',
                        pattern: '*',
                        position: 'before',
                    },
                    {
                        group: 'internal',
                        pattern: '$shared/**',
                        position: 'before',
                    },
                    {
                        group: 'internal',
                        pattern: '$/**',
                    },
                ],
                'newlines-between': 'always',
                'pathGroupsExcludedImportTypes': ['builtin'],
            },
        ],

        /** Enforces having one or more empty lines after the last top-level import statement or require call {@link https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/newline-after-import.md} */
        'import/newline-after-import': [ERROR, { count: 1 }],

        /** Preferring default export when nothing else is exporting {@link https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/prefer-default-export.md} */
        'import/prefer-default-export': WARN,

        /** Forbid the use of extraneous packages {@link https://github.com/import-js/eslint-plugin-import/blob/main/docs/rules/no-extraneous-dependencies.md} */
        'import/no-extraneous-dependencies': OFF,

        /** Prevent usage of dangerous JSX properties {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/no-danger.md} */
        'react/no-danger': WARN,

        /** Prevent 'this' from being used in stateless functional components {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/no-this-in-sfc.md} */
        'react/no-this-in-sfc': ERROR,

        /** Iterators as key prop {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/no-array-index-key.md} */
        'react/no-array-index-key': WARN,

        /** Prevent missing 'displayName' in a React component definition {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/display-name.md} */
        'react/display-name': WARN,

        /** Enforce state initialization style {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/state-in-constructor.md} */
        'react/state-in-constructor': OFF,

        /** Enforce component methods order {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/sort-comp.md} */
        'react/sort-comp': [
            WARN,
            { order: ['static-methods', 'lifecycle', 'everything-else', '/^on.+$/', '/^render.+$/', 'render'] },
        ],

        /** Enforce boolean attributes notation in JSX {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/jsx-boolean-value.md} */
        'react/jsx-boolean-value': [WARN, 'never'],

        /** Spread operator inside component props {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/jsx-props-no-spreading.md} */
        'react/jsx-props-no-spreading': OFF,

        /** Restricts the use of JSX syntax to certain file types {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/jsx-filename-extension.md} */
        'react/jsx-filename-extension': [ERROR, { extensions: ['.jsx', '.tsx'] }],

        /** Prevent usage of 'button' elements without an explicit 'type' attribute {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/button-has-type.md} */
        'react/button-has-type': WARN,

        /** Prevent using string references {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/no-string-refs.md} */
        'react/no-string-refs': WARN,

        /** Prevent using 'this.state' within a 'this.setState' {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/no-access-state-in-setstate.md} */
        'react/no-access-state-in-setstate': ERROR,

        /** This option enforces a specific function type for function components {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/function-component-definition.md} */
        'react/function-component-definition': [
            ERROR,
            { namedComponents: 'arrow-function', unnamedComponents: 'arrow-function' },
        ],

        /** Prevent declaring unused methods of component class {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/no-unused-class-component-methods.md} */
        'react/no-unused-class-component-methods': ERROR,

        /** Prevent definitions of unused state {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/no-unused-state.md} */
        'react/no-unused-state': WARN,

        /** Disallow unnecessary fragments {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/jsx-no-useless-fragment.md} */
        'react/jsx-no-useless-fragment': [WARN, { allowExpressions: true }],

        /** Enforce curly braces or disallow unnecessary curly braces in JSX props and/or children {@link https://github.com/yannickcr/eslint-plugin-react/blob/master/docs/rules/jsx-curly-brace-presence.md} */
        'react/jsx-curly-brace-presence': [ERROR, { props: 'never', children: 'never' }],

        /** Checks effect dependencies {@link https://www.npmjs.com/package/eslint-plugin-react-hooks} */
        'react-hooks/exhaustive-deps': WARN,

        /** {@link https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/no-noninteractive-element-interactions.md} */
        'jsx-a11y/no-noninteractive-element-interactions': OFF,

        /** Enforce img alt attribute does not contain the word image, picture, or photo {@link https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/img-redundant-alt.md} */
        'jsx-a11y/img-redundant-alt': WARN,

        /** Ensures 'caption' attribute provision for media elements {@link https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/media-has-caption.md} */
        'jsx-a11y/media-has-caption': WARN,

        /** Ensures elements to become more semantic {@link https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/no-static-element-interactions.md}} */
        'jsx-a11y/no-static-element-interactions': WARN,

        /** Enforce 'onClick' is accompanied by at least one of the following: 'onKeyUp', 'onKeyDown', 'onKeyPress' {@link https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/main/docs/rules/click-events-have-key-events.md} */
        'jsx-a11y/click-events-have-key-events': WARN,

        /** New rules **/
        '@typescript-eslint/no-explicit-any': WARN,

        'prettier/prettier': 0,
    },
};
