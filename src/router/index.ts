import type { Ref } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import { useNavigation } from '@/shared/composables/useNavigation';
import i18n from '@/core/i18n';
import { scrollToHash } from './scrollToHash';
import { PAGES, pageTitle } from '@/core/config/pages';
import { requireBodies, type BodyKind } from '@/core/content';
import { isViewTransitioning } from '@/shared/composables/useViewTransition';
import { setNavigating } from '@/shared/composables/useLoading';
import { onlyHashChanged } from '@/shared/composables/useHashDialog';

declare module 'vue-router' {
  interface RouteMeta {
    titleKey?: string;
    bare: boolean;
    bodies: BodyKind | null;
    hashDialog: boolean;
  }
}

// Component for each page in the table (core/config/pages.js), by name
const VIEWS = {
  home: () => import('@/modules/home/views/HomeView.vue'),
  overview: () => import('@/modules/about/views/OverviewView.vue'),
  projects: () => import('@/modules/projects/views/ProjectsListView.vue'),
  'project-detail': () =>
    import('@/modules/projects/views/ProjectDetailView.vue'),
  researches: () => import('@/modules/researches/views/ResearchesView.vue'),
  certifications: () =>
    import('@/modules/certifications/views/CertificationsView.vue'),
  gallery: () => import('@/modules/gallery/views/GalleryView.vue'),
  'gallery-detail': () =>
    import('@/modules/gallery/views/GalleryDetailView.vue'),
  graph: () => import('@/modules/graph/views/GraphView.vue'),
  contact: () => import('@/modules/contact/views/ContactView.vue'),
  terminal: () => import('@/modules/terminal/views/TerminalView.vue'),
  construction: () => import('@/modules/home/views/ConstructionView.vue'),
  'not-found': () => import('@/shared/views/NotFoundView.vue'),
};

// i18n is created in JS with legacy: false, but vue-i18n's types only see that from a TS
// literal: read from here, global.locale would look like a string, and it is a ref
const locale = () => (i18n.global.locale as unknown as Ref<string>).value;

const routes = PAGES.map(
  ({ name, path, titleKey, bare, props, bodies, hashDialog }) => ({
    path,
    name,
    component: VIEWS[name as keyof typeof VIEWS],
    props: Boolean(props),
    meta: {
      titleKey,
      bare: Boolean(bare),
      bodies: (bodies as BodyKind | undefined) || null,
      hashDialog: Boolean(hashDialog),
    },
  }),
);

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    // In an animated swap (View Transition) the transition itself positions the page
    if (isViewTransitioning.value) return false;
    if (to.meta.hashDialog && onlyHashChanged(to, from)) return false;
    // A page change jumps straight to its position: 'instant', because scroll-behavior: smooth
    // on <html> would make the default ('auto') smooth. Smooth is for anchors
    if (savedPosition) return { ...savedPosition, behavior: 'instant' };
    if (to.hash) return scrollToHash(to.hash);
    return { top: 0, behavior: 'instant' };
  },
  routes,
});

// Every navigation flags loading (LoadingScreen shows only past 0.3s). On pages with the
// full text of nodes, the bodies start downloading along with the page chunk
// (beforeEach) and the navigation waits for both (beforeResolve, the same request)
router.beforeEach((to) => {
  setNavigating(true);
  if (to.meta.bodies) requireBodies(to.meta.bodies, locale()).catch(() => {});
});
router.beforeResolve((to) =>
  to.meta.bodies ? requireBodies(to.meta.bodies, locale()) : undefined,
);

// End of navigation, finished or not (afterEach also gets cancelled ones); onError, when
// a chunk or the bodies fail to arrive
router.onError(() => setNavigating(false));

router.afterEach((to) => {
  setNavigating(false);
  // Every navigation closes the mobile menu
  const { closeNav } = useNavigation();
  closeNav();

  document.title = pageTitle(
    to.meta.titleKey && i18n.global.t(to.meta.titleKey),
    to.name,
  );
});

export default router;
