import { waitForElement } from '@/shared/composables/useViewTransition';

// Altura da navbar fixa, mais um respiro, para o card não ficar escondido atrás dela
const NAVBAR_OFFSET = 96;

const FLASH_MS = 1600;

/** Destaca o elemento por um instante (classe .is-flash em utilities.css). */
function flash(el: HTMLElement) {
  el.classList.remove('is-flash');
  void el.offsetWidth; // reinicia a transição se o mesmo card for destacado de novo
  el.classList.add('is-flash');
  setTimeout(() => el.classList.remove('is-flash'), FLASH_MS);
}

/**
 * Posição de rolagem para uma rota com âncora (/certifications#aws-serverless-mindset):
 * o card com esse id, abaixo da navbar, destacado. Sem o card, o topo da página.
 * Usa getElementById porque ids de nós podem começar com dígito (2023-ifc-tecnico),
 * o que não é um seletor CSS válido.
 */
export async function scrollToHash(hash: string) {
  const el = await waitForElement(decodeURIComponent(hash.slice(1)));
  if (!el) return { top: 0, behavior: 'smooth' } as const;

  flash(el);
  return { el, top: NAVBAR_OFFSET, behavior: 'smooth' } as const;
}
