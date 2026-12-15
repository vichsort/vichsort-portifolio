import { describe, expect, it } from 'vitest';
import { parseSession } from '../contract.ts';
import {
  IDLE_MS,
  buildSession,
  createSessionStore,
  readAcquisition,
  viewportStep,
} from '../session.ts';
import { session } from './batch.ts';

const SITE = 'https://vichsort.com';

describe('readAcquisition', () => {
  it('the five UTM fields and the host of the referrer', () => {
    expect(
      readAcquisition(
        `${SITE}/projects?utm_source=linkedin&utm_medium=social&utm_campaign=launch&utm_term=vue&utm_content=post&ref=vue`,
        'https://www.linkedin.com/feed/?secret=1',
      ),
    ).toEqual({
      referrer: 'www.linkedin.com',
      utm: {
        source: 'linkedin',
        medium: 'social',
        campaign: 'launch',
        term: 'vue',
        content: 'post',
      },
    });
  });

  it('nothing when the visit is direct, or comes from the site itself', () => {
    expect(readAcquisition(`${SITE}/`, '')).toEqual({});
    expect(readAcquisition(`${SITE}/`, `${SITE}/projects`)).toEqual({});
    expect(readAcquisition(`${SITE}/?utm_source=`, 'nonsense')).toEqual({});
  });

  it('an app that opens links names itself', () => {
    expect(
      readAcquisition(`${SITE}/`, 'android-app://com.linkedin.android/'),
    ).toEqual({ referrer: 'com.linkedin.android' });
  });

  it('cuts long values and takes e-mail addresses out', () => {
    const { utm } = readAcquisition(
      `${SITE}/?utm_source=${'a'.repeat(300)}&utm_content=to-ana%40example.com`,
      '',
    );
    expect(utm).toEqual({ source: 'a'.repeat(100), content: '(email)' });
  });
});

describe('buildSession', () => {
  const { browserLang, referrer, utm, ...required } = session();

  it('keeps the optional fields', () => {
    expect(buildSession(required, { browserLang, referrer, utm })).toEqual(
      session(),
    );
  });

  it('an odd optional field does not cost the visit', () => {
    const built = buildSession(required, { referrer: '[::1]:3000' });
    expect(built).toEqual(required);
    expect(parseSession(built)).not.toBeNull();
  });
});

describe('viewportStep', () => {
  it.each([
    [390, '<480'],
    [480, '<768'],
    [768, '<1024'],
    [1280, '<1440'],
    [1440, '1440+'],
  ])('%i', (width, step) => {
    expect(viewportStep(width)).toBe(step);
  });
});

describe('createSessionStore', () => {
  const memory = (initial: Record<string, string> = {}) => {
    const values = new Map(Object.entries(initial));
    return {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
      removeItem: (key: string) => void values.delete(key),
    };
  };
  const first = session();
  const other = session({ id: '11111111-1111-4111-8111-111111111111' });

  it('a reload continues the session as it was, until it is idle', () => {
    const storage = memory();
    let clock = 0;
    const now = () => clock;
    createSessionStore(storage, now, () => first).open();

    const reload = () => createSessionStore(storage, now, () => other);
    clock = IDLE_MS - 1;
    expect(reload().isAlive()).toBe(true);
    expect(reload().open()).toEqual(first);
    clock += IDLE_MS;
    expect(reload().open()).toEqual(other);
  });

  it('what is stored and broken is ignored', () => {
    for (const value of ['{', 'null', '{"session":{"id":"x"},"last":0}']) {
      const storage = memory({ 'analytics-session': value });
      expect(
        createSessionStore(
          storage,
          () => 0,
          () => first,
        ).open(),
      ).toBe(first);
    }
  });

  it('with the storage blocked, works in memory', () => {
    const blocked = () => {
      throw new Error('SecurityError');
    };
    const store = createSessionStore(
      { getItem: blocked, setItem: blocked, removeItem: blocked },
      () => 0,
      () => first,
    );
    expect(store.open()).toBe(first);
    expect(store.isAlive()).toBe(true);
    expect(() => store.forget()).not.toThrow();
  });
});
