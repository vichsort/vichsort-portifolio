import { ref } from 'vue';
import { useSettings } from './useSettings';

// Tempo máximo esperando o elemento: a troca de página (transição out-in) atrasa a montagem
const WAIT_MS = 2000;

/**
 * true durante uma troca de página animada pela View Transitions API.
 * O App.vue desliga o fade entre páginas e o router não rola a página:
 * quem anima e posiciona é a própria transição.
 */
export const isViewTransitioning = ref(false);

/**
 * Espera um elemento com esse id aparecer no DOM, ou null se não aparecer a tempo.
 * Verifica por setTimeout, não requestAnimationFrame: dentro de uma View Transition
 * o navegador pausa a renderização (e com ela os frames).
 *
 * @param {string} id
 * @returns {Promise<HTMLElement | null>}
 */
export function waitForElement(id) {
  return new Promise((resolve) => {
    const start = performance.now();
    const check = () => {
      const el = document.getElementById(id);
      if (el) return resolve(el);
      if (performance.now() - start > WAIT_MS) return resolve(null);
      setTimeout(check, 16);
    };
    check();
  });
}

/**
 * Navega animando entre as duas páginas: elementos com o mesmo
 * view-transition-name nas duas (ex.: a janela do terminal) se transformam
 * um no outro. Sem suporte do navegador, ou com animações desligadas,
 * é uma navegação comum.
 *
 * O router vem de quem chama (useRouter() num componente, o contexto num comando
 * do terminal): importar o do app daqui faria o shared depender da camada de cima.
 *
 * @param {import('vue-router').Router} router
 * @param {import('vue-router').RouteLocationRaw} to
 * @param {{ waitFor?: string, center?: boolean }} [options]
 *   waitFor: id do elemento que precisa estar na tela nova antes da captura
 *   center: centraliza esse elemento na tela (ao voltar para o meio de uma página)
 */
export async function navigateWithTransition(
  router,
  to,
  { waitFor, center = false } = {},
) {
  const { isMotionAllowed } = useSettings();

  const settle = async () => {
    if (!waitFor) return;
    const el = await waitForElement(waitFor);
    if (el && center)
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
  };

  if (
    typeof document === 'undefined' ||
    !document.startViewTransition ||
    !isMotionAllowed.value
  ) {
    await router.push(to);
    await settle();
    return;
  }

  isViewTransitioning.value = true;
  try {
    const transition = document.startViewTransition(async () => {
      await router.push(to);
      await settle();
    });
    await transition.finished;
  } finally {
    isViewTransitioning.value = false;
  }
}
