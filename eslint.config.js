import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'dist/**',
    'coverage/**',
    'coverage-e2e/**',
    '.nyc_output/**',
    'public/mockServiceWorker.js',
    'cypress/screenshots/**',
    'cypress/videos/**',
    'cypress/downloads/**',
  ]),

  {
    files: ['**/*.{js,jsx,cjs,mjs}'],
    extends: [js.configs.recommended],

    rules: {
      'no-debugger': 'error',
    },
  },

  {
    files: ['src/**/*.{js,jsx}'],

    extends: [
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],

    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },

    rules: {
      'no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^[A-Z_]',
        },
      ],
    },
  },

  {
    files: [
      'src/**/*.test.{js,jsx}',
      'src/**/*.spec.{js,jsx}',
      'src/tests/**/*.{js,jsx,cjs}',
    ],

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,
      },
    },
  },

  {
    files: ['cypress/**/*.{js,jsx}'],

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.mocha,
        cy: 'readonly',
        Cypress: 'readonly',
        expect: 'readonly',
        assert: 'readonly',
      },
    },
  },

  {
    files: ['*.config.js', '*.config.cjs', '*.config.mjs'],

    languageOptions: {
      globals: globals.node,
    },
  },
])