import js from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';
import boundaries from 'eslint-plugin-boundaries';
import vueI18n from '@intlify/eslint-plugin-vue-i18n';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

/** Another layer reaches a library only through its index.ts. */
const LIB_API = { element: { type: 'lib', fileInternalPath: 'index.ts' } };

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'test-results/**',
      'playwright-report/**',
      '.wrangler/**',
      'src/content/**',
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
    },
  },
  {
    files: ['scripts/**', '*.config.{js,mjs}', 'e2e/**'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    rules: {
      // A leading _ marks what is discarded on purpose (a field pulled out of an object with ...rest)
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
      // Every v-html on the site is HTML the build renders from the vault (own content), not visitor input
      'vue/no-v-html': 'off',
    },
  },

  // Layers (a19): app (main, App, router) -> modules -> shared -> core. Each imports
  // only the ones below; from another module, only its index.ts. The router is the
  // exception that imports views directly, so each page becomes its own chunk.
  // Libraries (src/lib/*, ADR 0012) sit apart: anyone imports them through their
  // index.ts, and they import nothing from the site
  {
    files: ['src/**/*.{js,ts,vue}'],
    ignores: ['**/__tests__/**'],
    plugins: { boundaries },
    settings: {
      'boundaries/elements': [
        { type: 'app', pattern: 'src/router', partialMatch: false },
        {
          type: 'module',
          pattern: 'src/modules/*',
          partialMatch: false,
          capture: ['module'],
        },
        { type: 'shared', pattern: 'src/shared', partialMatch: false },
        { type: 'core', pattern: 'src/core', partialMatch: false },
        {
          type: 'lib',
          pattern: 'src/lib/*',
          partialMatch: false,
          capture: ['lib'],
        },
      ],
      'boundaries/files': [
        { pattern: 'src/main.js', category: 'app' },
        { pattern: 'src/App.vue', category: 'app' },
      ],
      'import/resolver': { typescript: { alwaysTryTypes: true } },
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: [
                { element: { type: 'app' } },
                { file: { categories: 'app' } },
              ],
              allow: {
                to: [
                  { element: { type: ['app', 'shared', 'core'] } },
                  { file: { categories: 'app' } },
                  {
                    element: {
                      type: 'module',
                      fileInternalPath: ['index.ts', 'views/*.vue'],
                    },
                  },
                  LIB_API,
                ],
              },
            },
            {
              from: { element: { type: 'module' } },
              allow: {
                to: [
                  { element: { type: 'module', fileInternalPath: 'index.ts' } },
                  { element: { type: ['shared', 'core'] } },
                  LIB_API,
                ],
              },
            },
            {
              from: { element: { type: 'shared' } },
              allow: {
                to: [{ element: { type: ['shared', 'core'] } }, LIB_API],
              },
            },
            {
              from: { element: { type: 'core' } },
              allow: { to: [{ element: { type: 'core' } }, LIB_API] },
            },
            {
              from: { element: { type: 'lib' } },
              allow: {
                to: {
                  element: { type: 'lib', captured: { lib: '{{from.lib}}' } },
                },
              },
            },
          ],
        },
      ],
    },
  },

  // The API runs on Cloudflare: from the site, only the contract both sides share (ADR 0015)
  {
    files: ['functions/**/*.ts'],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: 'src/(?!core/analytics/contract\\.ts$)',
              message: 'functions/ imports only the analytics contract.',
            },
            { regex: '^@/|^vue', message: 'functions/ knows no site code.' },
          ],
        },
      ],
    },
  },

  // A library knows no framework and no site code (ADR 0012)
  {
    files: ['src/lib/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['vue', 'vue-*', '@vueuse/*', '@/*', '../../*'] },
      ],
    },
  },

  // Interface text only through the dictionaries (a20)
  {
    files: ['src/**/*.vue'],
    plugins: { '@intlify/vue-i18n': vueI18n },
    settings: {
      'vue-i18n': {
        localeDir: './src/{core/i18n,modules/*}/locales/*.json',
        messageSyntaxVersion: '^11.0.0',
      },
    },
    rules: {
      '@intlify/vue-i18n/no-raw-text': [
        'error',
        {
          attributes: { '/.+/': ['aria-label', 'title', 'alt', 'placeholder'] },
          // With no letter at all (@, $, ↗, quotes, dashes) it is not interface text
          ignorePattern: '^[^A-Za-zÀ-ÿ]*$',
          // Brands, the same in every language: the name (NeatWordmark), the design system, the terminal shell
          ignoreText: ['VITOR', 'NEAT', 'VSH'],
        },
      ],
    },
  },

  prettier,
);
