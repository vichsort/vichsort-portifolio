import type { Command } from '../../types.ts';

/**
 * Session user and the profile role (the same as the overview page).
 */
export const whoamiCommand: Command = {
  name: 'whoami',
  async execute(args, flags, { user, t }) {
    return {
      type: 'text',
      payload: `${user} /// ${t('about_page.s1_profile.role')}`,
    };
  },
};
