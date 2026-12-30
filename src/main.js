import '@/core/styles/index.css';
import { createApp } from 'vue';
import App from './App.vue';
import router from '@/router';
import i18n, { addLocaleFiles, loadLocale } from '@/core/i18n';
import { startAnalytics } from '@/core/analytics';

addLocaleFiles(
  import.meta.glob('./modules/**/locales/*.json', { import: 'default' }),
);

const app = createApp(App);

app.use(router);
app.use(i18n);

// Mounts only once the first page is resolved (its chunk downloaded) and the language loaded
// (dictionary and content texts): until then the loading screen from index.html stays, instead
// of the navbar and footer stuck together with nothing between them
Promise.all([router.isReady(), loadLocale(i18n.global.locale.value)]).then(
  () => {
    app.mount('#app');
    // After the mount, so it cannot delay the first page. Without this line, no analytics
    startAnalytics(router);
  },
);
