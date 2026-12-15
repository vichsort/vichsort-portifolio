import { describe, expect, it } from 'vitest';
import { isBot, parseUserAgent } from '../userAgent.ts';

const WEBKIT = 'AppleWebKit/537.36 (KHTML, like Gecko)';
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';

describe('parseUserAgent', () => {
  it.each([
    [
      `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${WEBKIT} Chrome/140.0.0.0 Safari/537.36`,
      ['desktop', 'Chrome', 'Windows'],
    ],
    [
      `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${WEBKIT} Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0`,
      ['desktop', 'Edge', 'Windows'],
    ],
    [
      'Mozilla/5.0 (X11; Linux x86_64; rv:143.0) Gecko/20100101 Firefox/143.0',
      ['desktop', 'Firefox', 'Linux'],
    ],
    [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15',
      ['desktop', 'Safari', 'macOS'],
    ],
    [
      `${IPHONE} Version/18.5 Mobile/15E148 Safari/604.1`,
      ['mobile', 'Safari', 'iOS'],
    ],
    [
      `${IPHONE} CriOS/140.0.0.0 Mobile/15E148 Safari/604.1`,
      ['mobile', 'Chrome', 'iOS'],
    ],
    [
      `${IPHONE} Mobile/15E148 [LinkedInApp]/9.31.1234`,
      ['mobile', 'LinkedIn', 'iOS'],
    ],
    [
      `Mozilla/5.0 (Linux; Android 10; K) ${WEBKIT} Chrome/140.0.0.0 Mobile Safari/537.36`,
      ['mobile', 'Chrome', 'Android'],
    ],
    [
      `Mozilla/5.0 (Linux; Android 14; SM-X710) ${WEBKIT} SamsungBrowser/28.0 Chrome/130.0.0.0 Safari/537.36`,
      ['tablet', 'Samsung Internet', 'Android'],
    ],
    ['Something/1.0', ['desktop', null, null]],
  ])('%s', (userAgent, [device, browser, os]) => {
    expect(parseUserAgent(userAgent)).toEqual({ device, browser, os });
    expect(isBot(userAgent)).toBe(false);
  });
});

describe('isBot', () => {
  it.each([
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)',
    'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
    'WhatsApp/2.23.20.0',
    `Mozilla/5.0 (X11; Linux x86_64) ${WEBKIT} HeadlessChrome/140.0.0.0 Safari/537.36`,
    'curl/8.5.0',
    'python-requests/2.32.0',
    '',
    null,
  ])('%s', (userAgent) => {
    expect(isBot(userAgent)).toBe(true);
  });

  it('a Cubot phone is a phone', () => {
    expect(
      isBot(
        `Mozilla/5.0 (Linux; Android 13; CUBOT_P80) ${WEBKIT} Chrome/140.0.0.0 Mobile Safari/537.36`,
      ),
    ).toBe(false);
  });
});
