import type { Router } from 'vue-router';
import { navigateWithTransition } from '@/shared/composables/useViewTransition';
import type { Command } from '../../types.ts';

const onTerminalPage = (router: Router | null): router is Router =>
  router?.currentRoute.value.name === 'terminal';

// Same path as the window buttons: the window "shrinks" back into the home section
const backToHome = (router: Router) =>
  navigateWithTransition(
    router,
    { path: '/', hash: '#terminal' },
    { waitFor: 'terminal', center: true },
  );

/**
 * Ends the session, like the red button: screen, history and directory start
 * over. On the /terminal page, also goes back home.
 */
export const exitCommand: Command = {
  name: 'exit',
  aliases: ['logout'],
  async execute(args, flags, { restart, clear, router }) {
    restart();
    // The "exit" line goes away with the ended session
    clear();
    if (onTerminalPage(router)) backToHome(router);
    return null;
  },
};

/**
 * Back to the graphical interface keeping the session, like the yellow button.
 * On the home page the terminal is already inside the interface: it only says so.
 */
export const guiCommand: Command = {
  name: 'gui',
  aliases: ['startx'],
  async execute(args, flags, { router, t }) {
    if (!onTerminalPage(router))
      return { type: 'text', payload: t('terminal.output.gui.already') };
    backToHome(router);
    return null;
  },
};
