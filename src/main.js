import '@/core/styles/index.css';
import { createApp } from 'vue';
import App from './App.vue';
import router from '@/router';
import i18n, { addLocaleFiles, loadLocale } from '@/core/i18n';

addLocaleFiles(
  import.meta.glob('./modules/**/locales/*.json', { import: 'default' }),
);

const app = createApp(App);

app.use(router);
app.use(i18n);

// Monta só com a primeira página resolvida (o chunk dela já baixado) e o idioma carregado
// (dicionário e textos do conteúdo): até lá fica a tela de carregamento do index.html, em vez
// da navbar e do footer colados sem conteúdo no meio
Promise.all([router.isReady(), loadLocale(i18n.global.locale.value)]).then(() =>
  app.mount('#app'),
);
