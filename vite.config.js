import { fileURLToPath, URL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite';
import { contentPlugin } from './scripts/contentPlugin.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Libraries every page uses: in a file of their own, the browser cache survives deploys
const VENDOR =
  /\/node_modules\/(vue|@vue|vue-router|vue-i18n|@intlify|@vueuse)\//;

/**
 * How the build splits its files (a13): libraries, one dictionary per language (every
 * module's together) and the content of each language (scripts/contentPlugin.mjs).
 */
function chunkOf(id) {
  if (VENDOR.test(id)) return 'vendor';
  const locale = id.match(/\/locales\/(\w+)\.json$/);
  if (locale) return `i18n-${locale[1]}`;
  const content = id.match(/^\0virtual:content\/(texts|html|plain)\/(\w+)$/);
  if (content)
    return content[1] === 'texts'
      ? `content-${content[2]}`
      : `content-${content[2]}-${content[1]}`;
}

export default defineConfig({
  plugins: [
    vue(),
    VueI18nPlugin({
      include: [
        resolve(__dirname, './src/core/i18n/locales/**'),
        resolve(__dirname, './src/modules/**/locales/**'),
      ],
      strictMessage: false,
      // The plugin precompiles the dictionaries, so the message compiler stays out of the site
      dropMessageCompiler: true,
    }),
    contentPlugin(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: chunkOf,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
