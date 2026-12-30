import { describe, expect, it } from 'vitest';
import {
  checkEmailOffline,
  checkMailDomain,
  emailDomain,
  isDisposableDomain,
  isEmailFormat,
  normalizeEmail,
} from '../email.ts';

describe('isEmailFormat', () => {
  it('accepts common addresses', () => {
    expect(isEmailFormat('ana@example.com')).toBe(true);
    expect(isEmailFormat('ana.souza+site@mail.example.com.br')).toBe(true);
    expect(isEmailFormat('  ana@example.io  ')).toBe(true);
    expect(isEmailFormat('ana@xn--exmpl-gra.com')).toBe(true);
  });

  it('refuses what is not an address', () => {
    expect(isEmailFormat('')).toBe(false);
    expect(isEmailFormat('ana')).toBe(false);
    expect(isEmailFormat('ana@')).toBe(false);
    expect(isEmailFormat('@example.com')).toBe(false);
    expect(isEmailFormat('ana@example')).toBe(false);
    expect(isEmailFormat('ana@@example.com')).toBe(false);
    expect(isEmailFormat('ana souza@example.com')).toBe(false);
    expect(isEmailFormat('ana@example.c')).toBe(false);
    expect(isEmailFormat('ana@example.123')).toBe(false);
    expect(isEmailFormat('ana@-example.com')).toBe(false);
    expect(isEmailFormat('ana@example..com')).toBe(false);
    expect(isEmailFormat('.ana@example.com')).toBe(false);
    expect(isEmailFormat('an..a@example.com')).toBe(false);
  });

  it('refuses parts over the length limits', () => {
    expect(isEmailFormat(`${'a'.repeat(65)}@example.com`)).toBe(false);
    expect(isEmailFormat(`ana@${'a'.repeat(250)}.com`)).toBe(false);
  });
});

describe('normalizeEmail and emailDomain', () => {
  it('trims and lowercases only the domain', () => {
    expect(normalizeEmail('  Ana.Souza@Example.COM ')).toBe(
      'Ana.Souza@example.com',
    );
    expect(emailDomain('Ana@Example.COM')).toBe('example.com');
    expect(emailDomain('ana')).toBe('');
  });
});

describe('isDisposableDomain', () => {
  it('catches throwaway domains and their subdomains', () => {
    expect(isDisposableDomain('mailinator.com')).toBe(true);
    expect(isDisposableDomain('YOPMAIL.com')).toBe(true);
    expect(isDisposableDomain('inbox.mailinator.com')).toBe(true);
  });

  it('lets ordinary domains through', () => {
    expect(isDisposableDomain('gmail.com')).toBe(false);
    expect(isDisposableDomain('proton.me')).toBe(false);
    expect(isDisposableDomain('notmailinator.com')).toBe(false);
  });
});

describe('checkEmailOffline', () => {
  it('names the first problem, or null', () => {
    expect(checkEmailOffline('ana')).toBe('format');
    expect(checkEmailOffline('ana@yopmail.com')).toBe('disposable');
    expect(checkEmailOffline('ana@example.com')).toBeNull();
  });
});

describe('checkMailDomain', () => {
  const answering = (body: unknown, ok = true) => ({
    fetch: async () => ({ ok, json: async () => body }) as unknown as Response,
  });

  it('is ok with an MX record', async () => {
    const result = await checkMailDomain(
      'example.com',
      answering({
        Status: 0,
        Answer: [{ type: 15, data: '10 mx.example.com.' }],
      }),
    );
    expect(result).toBe('ok');
  });

  it('asks for the MX of the domain, as DNS JSON', async () => {
    let asked = '';
    let accept = '';
    await checkMailDomain('example.com', {
      fetch: async (url, init) => {
        asked = url;
        accept = new Headers(init?.headers).get('accept') ?? '';
        return { ok: true, json: async () => ({ Status: 0 }) } as Response;
      },
    });
    expect(asked).toContain('name=example.com');
    expect(asked).toContain('type=MX');
    expect(accept).toBe('application/dns-json');
  });

  it('is no-mail for a domain that does not exist', async () => {
    expect(
      await checkMailDomain('nope.invalid', answering({ Status: 3 })),
    ).toBe('no-mail');
  });

  it('is no-mail without MX records, or with only the null MX', async () => {
    expect(
      await checkMailDomain(
        'example.com',
        answering({ Status: 0, Answer: [{ type: 5, data: 'other.com.' }] }),
      ),
    ).toBe('no-mail');
    expect(
      await checkMailDomain(
        'example.com',
        answering({ Status: 0, Answer: [{ type: 15, data: '0 .' }] }),
      ),
    ).toBe('no-mail');
  });

  it('is unknown when the lookup fails, so the form still sends', async () => {
    expect(await checkMailDomain('example.com', answering({}, false))).toBe(
      'unknown',
    );
    expect(await checkMailDomain('example.com', answering({ Status: 2 }))).toBe(
      'unknown',
    );
    expect(
      await checkMailDomain('example.com', {
        fetch: async () => {
          throw new TypeError('offline');
        },
      }),
    ).toBe('unknown');
  });
});
