/**
 * E-mail checks for the contact form (n7), run before anything is sent:
 * the format, a throwaway (disposable) domain, and a domain that can receive
 * mail (an MX record, asked over DNS-over-HTTPS from the browser).
 *
 * Pure functions, no Vue: the composable (useContactForm) calls them, the
 * tests run them in Node.
 */

/** Why an address was refused, or null when it passes. */
export type EmailProblem = 'format' | 'disposable' | 'no-mail';

/** Result of the DNS lookup: `unknown` when the lookup itself failed. */
export type MailCheck = 'ok' | 'no-mail' | 'unknown';

const LOCAL_PART = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i;
const LABEL = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/i;
const TLD = /^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/i;

/** Trims the address and lowercases the domain (the local part is left as typed). */
export function normalizeEmail(raw: string): string {
  const email = raw.trim();
  const at = email.lastIndexOf('@');
  if (at < 0) return email;
  return email.slice(0, at) + '@' + email.slice(at + 1).toLowerCase();
}

/** Domain of an address, lowercased; empty when there is no @. */
export function emailDomain(email: string): string {
  const at = email.lastIndexOf('@');
  return at < 0
    ? ''
    : email
        .slice(at + 1)
        .trim()
        .toLowerCase();
}

/**
 * The common shape of an address, not the whole RFC 5322: one @, a local part
 * without spaces or quotes, a domain of valid labels with a TLD of letters.
 */
export function isEmailFormat(raw: string): boolean {
  const email = raw.trim();
  if (email.length > 254) return false;

  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;

  if (!local || local.length > 64 || !LOCAL_PART.test(local)) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..'))
    return false;

  const labels = domain.split('.');
  if (labels.length < 2) return false;
  if (!labels.every((label) => LABEL.test(label))) return false;
  return TLD.test(labels[labels.length - 1]);
}

/**
 * Throwaway inbox services. Not every one in existence: the ones people reach
 * for. A subdomain counts too (`x.mailinator.com`).
 */
export const DISPOSABLE_DOMAINS: ReadonlySet<string> = new Set([
  '10minutemail.com',
  '10minutemail.net',
  '20minutemail.com',
  '33mail.com',
  'anonbox.net',
  'burnermail.io',
  'byom.de',
  'discard.email',
  'dispostable.com',
  'dropmail.me',
  'emailondeck.com',
  'fakeinbox.com',
  'fakemail.net',
  'getairmail.com',
  'getnada.com',
  'guerrillamail.biz',
  'guerrillamail.com',
  'guerrillamail.de',
  'guerrillamail.info',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamailblock.com',
  'harakirimail.com',
  'inboxbear.com',
  'incognitomail.org',
  'jetable.org',
  'mail-temp.com',
  'mailcatch.com',
  'maildrop.cc',
  'mailinator.com',
  'mailinator.net',
  'mailnesia.com',
  'mailnull.com',
  'mailpoof.com',
  'mintemail.com',
  'moakt.com',
  'mohmal.com',
  'mytemp.email',
  'nada.email',
  'sharklasers.com',
  'spam4.me',
  'spambox.us',
  'spamgourmet.com',
  'temp-mail.io',
  'temp-mail.org',
  'tempail.com',
  'tempinbox.com',
  'tempmail.com',
  'tempmail.dev',
  'tempmail.net',
  'tempmailo.com',
  'tempr.email',
  'throwawaymail.com',
  'trashmail.com',
  'trashmail.de',
  'trashmail.net',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
]);

export function isDisposableDomain(domain: string): boolean {
  const labels = domain.trim().toLowerCase().split('.');
  // The domain itself and every parent of it, down to two labels
  for (let i = 0; i <= labels.length - 2; i++) {
    if (DISPOSABLE_DOMAINS.has(labels.slice(i).join('.'))) return true;
  }
  return false;
}

/** The checks that need no network. */
export function checkEmailOffline(raw: string): EmailProblem | null {
  if (!isEmailFormat(raw)) return 'format';
  if (isDisposableDomain(emailDomain(raw))) return 'disposable';
  return null;
}

/** DNS-over-HTTPS resolver with a JSON API and open CORS. */
export const DOH_ENDPOINT = 'https://cloudflare-dns.com/dns-query';

const DNS_NOERROR = 0;
const DNS_NXDOMAIN = 3;
const DNS_TYPE_MX = 15;

interface DohAnswer {
  type: number;
  data: string;
}

interface DohResponse {
  Status: number;
  Answer?: DohAnswer[];
}

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

/**
 * Whether the domain has a mail server: at least one MX record that is not the
 * null MX (`0 .`, RFC 7505, "this domain takes no mail"). A domain that does
 * not exist, or has no MX, gets `no-mail`.
 *
 * A failed lookup (offline, blocked, slow) gives `unknown`, and the form sends
 * anyway: the check is there to catch typos, not to lock anyone out.
 */
export async function checkMailDomain(
  domain: string,
  {
    fetch: fetchFn = globalThis.fetch,
    timeoutMs = 4000,
  }: { fetch?: Fetch; timeoutMs?: number } = {},
): Promise<MailCheck> {
  const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(domain)}&type=MX`;
  try {
    const response = await fetchFn(url, {
      headers: { accept: 'application/dns-json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return 'unknown';

    const body = (await response.json()) as DohResponse;
    if (body.Status === DNS_NXDOMAIN) return 'no-mail';
    if (body.Status !== DNS_NOERROR) return 'unknown';

    const exchanges = (body.Answer ?? [])
      .filter((answer) => answer.type === DNS_TYPE_MX)
      .map((answer) => answer.data.trim().split(/\s+/)[1] ?? '');
    return exchanges.some((host) => host !== '' && host !== '.')
      ? 'ok'
      : 'no-mail';
  } catch {
    return 'unknown';
  }
}
