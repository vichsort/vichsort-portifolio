import js from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';
import boundaries from 'eslint-plugin-boundaries';
import vueI18n from '@intlify/eslint-plugin-vue-i18n';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'test-results/**',
      'playwright-report/**',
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
      // _ no começo marca o que é descartado de propósito (campo tirado de um objeto com ...resto)
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
      // Todo v-html do site é HTML que o build gera do vault (conteúdo próprio), não entrada de visitante
      'vue/no-v-html': 'off',
    },
  },

  // Camadas (a19): app (main, App, router) -> modules -> shared -> core. Cada uma só
  // importa as de baixo; de outro módulo, só o index.ts. O router é a exceção que
  // importa as views direto, para cada página virar um chunk próprio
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
                ],
              },
            },
            {
              from: { element: { type: 'module' } },
              allow: {
                to: [
                  { element: { type: 'module', fileInternalPath: 'index.ts' } },
                  { element: { type: ['shared', 'core'] } },
                ],
              },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { type: ['shared', 'core'] } } },
            },
            {
              from: { element: { type: 'core' } },
              allow: { to: { element: { type: 'core' } } },
            },
          ],
        },
      ],
    },
  },

  // Texto da interface só pelos dicionários (a20)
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
          // Sem letra nenhuma (@, $, ↗, aspas, traços) não é texto a traduzir
          ignorePattern: '^[^A-Za-zÀ-ÿ]*$',
          // Marcas, iguais em todo idioma: o nome (NeatWordmark), o design system e o shell do terminal
          ignoreText: ['VITOR', 'NEAT', 'VSH'],
        },
      ],
    },
  },

  prettier,
);
