/**
 * Device, browser and system from a User-Agent, in broad strokes: what a visit needs, and
 * nothing that could single out a person. The User-Agent itself is never stored.
 */

export interface Device {
  device: 'desktop' | 'mobile' | 'tablet';
  browser: string | null;
  os: string | null;
}

// Crawlers, link previews, monitors and scripts. Cubot is a phone maker, not a robot
const BOT = new RegExp(
  [
    '(?<!cu)bot',
    'crawl|spider|slurp|scrap|externalagent|externalhit',
    'google-|-google|googleother',
    'chatgpt-user|claude-user|perplexity-user',
    'preview|whatsapp/|monitor|uptime|lighthouse|headless|phantomjs',
    'curl|wget|python|okhttp|axios|node-fetch|undici|go-http|java/',
  ].join('|'),
  'i',
);

/** Known bots, and requests with no User-Agent at all. */
export const isBot = (userAgent: string | null | undefined): boolean =>
  !userAgent || BOT.test(userAgent);

type Rules = ReadonlyArray<readonly [name: string, pattern: RegExp]>;

// In order: most browsers also name Chrome and Safari, and apps that open links in
// themselves name the browser they are built on
const BROWSERS: Rules = [
  ['LinkedIn', /LinkedInApp/],
  ['Instagram', /Instagram/],
  ['Facebook', /FBAN|FBAV|FB_IAB/],
  ['Edge', /Edg(e|A|iOS)?\//],
  ['Opera', /OPR\/|Opera|OPiOS/],
  ['Samsung Internet', /SamsungBrowser/],
  ['Firefox', /Firefox\/|FxiOS/],
  ['Chrome', /Chrome\/|CriOS/],
  ['Safari', /Safari\//],
];

// iPhone before macOS ("like Mac OS X") and Android before Linux
const SYSTEMS: Rules = [
  ['iOS', /iPhone|iPad|iPod/],
  ['Android', /Android/],
  ['Windows', /Windows/],
  ['ChromeOS', /CrOS/],
  ['macOS', /Mac OS X|Macintosh/],
  ['Linux', /Linux|X11/],
];

const firstMatch = (rules: Rules, userAgent: string) =>
  rules.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? null;

/** An iPad in its default mode presents itself as a Mac, and counts as one. */
export function parseUserAgent(userAgent: string): Device {
  const tablet =
    /iPad|Tablet/.test(userAgent) ||
    (/Android/.test(userAgent) && !/Mobile/.test(userAgent));
  const mobile = /Mobile|iPhone|iPod|Android/.test(userAgent);
  return {
    device: tablet ? 'tablet' : mobile ? 'mobile' : 'desktop',
    browser: firstMatch(BROWSERS, userAgent),
    os: firstMatch(SYSTEMS, userAgent),
  };
}
