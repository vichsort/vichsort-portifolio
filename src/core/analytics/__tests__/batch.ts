import type { Batch, Session } from '../contract.ts';

/** A valid batch for the tests, on both sides of the API. */

export const SESSION_ID = '0b5f2c1e-7a6d-4c3b-9f10-2d4e6a8c0b1d';
export const VIEW_ID = '7c9e6679-7425-40de-944b-e07fc1f90ae7';

export const session = (changes: Partial<Session> = {}): Session => ({
  id: SESSION_ID,
  lang: 'pt',
  langChosen: false,
  theme: 'dark',
  viewport: '1440+',
  browserLang: 'pt-BR',
  referrer: 'www.linkedin.com',
  utm: { source: 'linkedin', campaign: 'launch' },
  ...changes,
});

export const batch = (changes: Partial<Batch> = {}): Batch => ({
  v: 1,
  session: session(),
  items: [
    {
      type: 'view',
      id: VIEW_ID,
      route: 'project-detail',
      node: 'plante',
      lang: 'pt',
    },
    { type: 'time', view: VIEW_ID, seconds: 42 },
    {
      type: 'event',
      view: VIEW_ID,
      name: 'github_click',
      node: 'plante',
      target: 'github.com/vichsort/plante',
    },
  ],
  ...changes,
});
