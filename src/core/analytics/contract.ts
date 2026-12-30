import { isLang } from '../i18n/languages.js';

/**
 * What the browser sends to /api/track, and its limits (docs/analytics.md, section 3).
 * Both sides import this file: the tracker, so it never queues what would be refused, and
 * the Function, which trusts nothing it receives. No Vite, Vue or DOM here.
 */

export const VERSION = 1;
export const ENDPOINT = '/api/track';

export const MAX_BODY_BYTES = 8 * 1024;
export const MAX_ITEMS = 20;
export const MAX_TEXT = 100;
export const MAX_PATH = 200;
export const MAX_PROPS = 5;
export const MAX_SECONDS = 24 * 60 * 60;

export const UTM_FIELDS = [
  'source',
  'medium',
  'campaign',
  'term',
  'content',
] as const;
export const VIEWPORTS = ['<480', '<768', '<1024', '<1440', '1440+'] as const;
export const THEMES = ['dark', 'light'] as const;

export type Utm = Partial<Record<(typeof UTM_FIELDS)[number], string>>;
export type Viewport = (typeof VIEWPORTS)[number];
export type Theme = (typeof THEMES)[number];
export type Props = Record<string, string | number | boolean>;

/** Fixed when the session starts, and repeated in every batch. */
export interface Session {
  id: string;
  /** Language the site was in. */
  lang: string;
  /** The visitor picked that language on the site; false when it came from the browser. */
  langChosen: boolean;
  theme: Theme;
  viewport: Viewport;
  browserLang?: string;
  /** Host of the external page that led here. */
  referrer?: string;
  utm?: Utm;
}

export interface ViewItem {
  type: 'view';
  id: string;
  /** Page name in core/config/pages.js. */
  route: string;
  lang: string;
  node?: string;
  ref?: string;
  /** Only for not-found. */
  path?: string;
  /** Language the node text was shown in, when it is not `lang`. */
  textLang?: string;
}

/** Running total of a view, not an increment: the server keeps the largest. */
export interface TimeItem {
  type: 'time';
  view: string;
  seconds: number;
}

export interface EventItem {
  type: 'event';
  view: string;
  name: string;
  node?: string;
  target?: string;
  props?: Props;
}

export type Item = ViewItem | TimeItem | EventItem;

export interface Batch {
  v: typeof VERSION;
  session: Session;
  items: Item[];
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const ROUTE = /^[a-z][a-z-]{1,39}$/;
const NODE = /^(?=.{1,100}$)[a-z0-9]+(-[a-z0-9]+)*$/;
const EVENT = /^[a-z][a-z_]{1,39}$/;
const LANG_TAG = /^[a-z0-9-]{2,35}$/i;
const HOST = /^[a-z0-9._:-]{1,100}$/i;

type Check<T> = (value: unknown) => value is T;
type Fields = Record<string, unknown>;

const matches =
  (pattern: RegExp): Check<string> =>
  (value): value is string =>
    typeof value === 'string' && pattern.test(value);

const oneOf =
  <T>(values: readonly T[]): Check<T> =>
  (value): value is T =>
    values.includes(value as T);

const text =
  (max: number): Check<string> =>
  (value): value is string =>
    typeof value === 'string' && value.length > 0 && value.length <= max;

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isSiteLang: Check<string> = (value): value is string => isLang(value);
const isBoolean: Check<boolean> = (value) => typeof value === 'boolean';
const isSeconds: Check<number> = (value): value is number =>
  Number.isInteger(value) &&
  (value as number) >= 0 &&
  (value as number) <= MAX_SECONDS;

const isProps: Check<Props> = (value): value is Props =>
  isObject(value) &&
  Object.keys(value).length <= MAX_PROPS &&
  Object.entries(value).every(
    ([key, prop]) =>
      EVENT.test(key) &&
      (text(MAX_TEXT)(prop) || isBoolean(prop) || Number.isFinite(prop)),
  );

const isUtm: Check<Utm> = (value): value is Utm =>
  isObject(value) &&
  Object.entries(value).every(
    ([key, field]) =>
      oneOf<string>(UTM_FIELDS)(key) &&
      (field === undefined || text(MAX_TEXT)(field)),
  );

type Shape = Record<string, { check: Check<unknown>; optional?: boolean }>;

const required = (check: Check<unknown>) => ({ check });
const optional = (check: Check<unknown>) => ({ check, optional: true });

const SESSION: Shape = {
  id: required(matches(UUID)),
  lang: required(isSiteLang),
  langChosen: required(isBoolean),
  theme: required(oneOf(THEMES)),
  viewport: required(oneOf(VIEWPORTS)),
  browserLang: optional(matches(LANG_TAG)),
  referrer: optional(matches(HOST)),
  utm: optional(isUtm),
};

const ITEMS: Record<Item['type'], Shape> = {
  view: {
    id: required(matches(UUID)),
    route: required(matches(ROUTE)),
    lang: required(isSiteLang),
    node: optional(matches(NODE)),
    ref: optional(matches(NODE)),
    path: optional(text(MAX_PATH)),
    textLang: optional(isSiteLang),
  },
  time: { view: required(matches(UUID)), seconds: required(isSeconds) },
  event: {
    view: required(matches(UUID)),
    name: required(matches(EVENT)),
    node: optional(matches(NODE)),
    target: optional(text(MAX_PATH)),
    props: optional(isProps),
  },
};

/** The known fields of the value, or null when one is missing or malformed. Others are left out. */
function pick(value: unknown, shape: Shape): Fields | null {
  if (!isObject(value)) return null;
  const picked: Fields = {};
  for (const [field, { check, optional }] of Object.entries(shape)) {
    const found = value[field];
    if (found === undefined && optional) continue;
    if (!check(found)) return null;
    picked[field] = found;
  }
  return picked;
}

export const parseSession = (value: unknown): Session | null =>
  pick(value, SESSION) as Session | null;

export function parseItem(value: unknown): Item | null {
  if (!isObject(value) || typeof value.type !== 'string') return null;
  if (!Object.hasOwn(ITEMS, value.type)) return null;
  const item = pick(value, ITEMS[value.type as Item['type']]);
  if (!item) return null;
  if (item.path !== undefined && item.route !== 'not-found') return null;
  return { type: value.type, ...item } as Item;
}

/** A whole batch, or null: one malformed item refuses all of it. */
export function parseBatch(value: unknown): Batch | null {
  if (!isObject(value) || value.v !== VERSION) return null;
  const session = parseSession(value.session);
  if (!session || !Array.isArray(value.items)) return null;
  if (!value.items.length || value.items.length > MAX_ITEMS) return null;
  const items = value.items.map(parseItem);
  return items.every((item) => item !== null)
    ? { v: VERSION, session, items }
    : null;
}
