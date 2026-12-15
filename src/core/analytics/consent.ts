import { SITE_URL } from '../config/profile.js';

/** Stored only by the settings switch, on any device: 'true' or 'false'. */
export const STORAGE_KEY = 'user-analytics-enabled';

const SITE_HOST = new URL(SITE_URL).host;

export interface Circumstances {
  /** What the switch stored, or null with no choice made. */
  stored: string | null;
  /** navigator.globalPrivacyControl */
  gpc: boolean;
  host: string;
  /** navigator.webdriver: a browser driven by a test or a script. */
  automated: boolean;
}

/**
 * Whether to collect. Global Privacy Control wins over everything; then the choice made on
 * the site; with none, only the published site and its previews collect, so development,
 * CI and the e2e tests send nothing unless they ask for it with the same key.
 */
export function isAllowed({ stored, gpc, host, automated }: Circumstances) {
  if (gpc) return false;
  if (stored === 'true') return true;
  if (stored === 'false' || automated) return false;
  return host === SITE_HOST || host.endsWith('.pages.dev');
}

/** The browser asks every site not to track (globalprivacycontrol.org). */
export const hasPrivacyControl = () =>
  (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl ===
  true;

/** isAllowed, here and now. With the storage blocked a refusal could not be kept: no collection. */
export function isCollecting(): boolean {
  try {
    return isAllowed({
      stored: localStorage.getItem(STORAGE_KEY),
      gpc: hasPrivacyControl(),
      host: location.host,
      automated: navigator.webdriver,
    });
  } catch {
    return false;
  }
}
