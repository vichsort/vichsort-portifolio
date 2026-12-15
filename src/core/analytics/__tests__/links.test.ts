import { describe, expect, it } from 'vitest';
import { EMAIL, SOCIALS } from '@/core/config/profile.js';
import { fixedPath } from '@/core/content/fixedFiles.ts';
import { classifyLink } from '../links.ts';

const SITE = 'https://vichsort.com';
const classify = (href: string) => classifyLink(href, SITE);

describe('classifyLink', () => {
  it('an e-mail link, without the address', () => {
    expect(classify(`mailto:${EMAIL}`)).toEqual({ name: 'email_click' });
  });

  it('the social links of the site', () => {
    expect(SOCIALS.map(({ url }) => classify(url))).toEqual([
      { name: 'github_click', target: 'github.com/vichsort' },
      { name: 'linkedin_click', target: 'www.linkedin.com/in/vitormignoni' },
    ]);
  });

  it('a repository', () => {
    expect(classify('https://github.com/vichsort/plante')).toEqual({
      name: 'github_click',
      target: 'github.com/vichsort/plante',
    });
  });

  it('a certificate, at the address the build gives it', () => {
    const path = fixedPath('certification', 'aws-cloud', 'certificate.pdf');
    expect(classify(`${SITE}/${path}`)).toEqual({
      name: 'certificate_open',
      node: 'aws-cloud',
    });
  });

  it('any other site, without the query', () => {
    expect(classify('https://plante.app/login?token=x#y')).toEqual({
      name: 'external_link_click',
      target: 'plante.app/login',
    });
    expect(classify('https://notgithub.com/')).toEqual({
      name: 'external_link_click',
      target: 'notgithub.com',
    });
  });

  it('pages of the site and other schemes record nothing', () => {
    for (const href of [
      `${SITE}/projects`,
      `${SITE}/certifications#aws`,
      'tel:+550000',
      'javascript:void 0',
      '',
    ])
      expect(classify(href), href).toBeNull();
  });
});
