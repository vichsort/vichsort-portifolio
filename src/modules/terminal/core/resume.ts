import { fallbackChain } from '../../../core/i18n/languages.js';

// Resumes in src/assets/resume/resume.<lang>.pdf (resume.pt.pdf, resume.en.pdf...).
// The glob runs at build time: with no PDF, the resume command says so and the VFS
// does not list the file
const resumeModules = import.meta.glob<string>('@/assets/resume/resume.*.pdf', {
  query: '?url',
  import: 'default',
  eager: true,
});

const RESUMES: Record<string, string> = Object.fromEntries(
  Object.entries(resumeModules).map(([path, url]) => [
    path.match(/resume\.(\w+)\.pdf$/)?.[1] ?? '',
    url,
  ]),
);

export const hasResume = Object.keys(RESUMES).length > 0;

/** Resume in the requested language; without it, follows the site's fallback order (en, then pt). */
export function resumeFor(
  locale: string,
): { lang: string; url: string } | null {
  const lang = fallbackChain(locale).find((code) => RESUMES[code]);
  return lang ? { lang, url: RESUMES[lang] } : null;
}
