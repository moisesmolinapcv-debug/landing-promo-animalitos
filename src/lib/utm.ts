export const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
  'aff_id',
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

const STORAGE_KEY = 'parley_promo_utms_v1';

/**
 * Reads persisted UTM/referral parameters from sessionStorage.
 */
export function getStoredUtms(): UtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const result: UtmParams = {};
    for (const key of UTM_KEYS) {
      const value = parsed[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        result[key] = value.trim();
      }
    }
    return result;
  } catch {
    return {};
  }
}

/**
 * Captures UTM and affiliate parameters from window.location.search,
 * merges them with previously stored values in sessionStorage, and persists them.
 */
export function captureUtmsFromLocation(): UtmParams {
  if (typeof window === 'undefined') return {};
  const stored = getStoredUtms();
  const searchParams = new URLSearchParams(window.location.search);
  const merged: UtmParams = { ...stored };

  let hasUpdates = false;
  for (const key of UTM_KEYS) {
    const value = searchParams.get(key);
    if (value !== null && value.trim().length > 0) {
      merged[key] = value.trim();
      hasUpdates = true;
    }
  }

  if (hasUpdates) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }

  return merged;
}

/**
 * Appends captured UTM/referral parameters to a destination URL,
 * preserving existing query parameters and hash fragments.
 */
export function appendUtmsToUrl(url: string, extraUtms?: UtmParams): string {
  const utms = extraUtms ?? captureUtmsFromLocation();
  const entries = Object.entries(utms).filter(
    ([, value]) => typeof value === 'string' && value.length > 0,
  );

  if (entries.length === 0) return url;

  try {
    const base =
      typeof window !== 'undefined' ? window.location.origin : 'https://parley.la';
    const parsed = new URL(url, base);

    for (const [key, value] of entries) {
      if (value && !parsed.searchParams.has(key)) {
        parsed.searchParams.set(key, value);
      }
    }

    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Client-side helper that captures UTMs from the current URL and updates
 * all `<a data-utm="true">` elements in the DOM.
 */
export function hydrateUtmLinks(root: ParentNode = document): UtmParams {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {};
  }

  const utms = captureUtmsFromLocation();
  const hasParams = Object.keys(utms).length > 0;
  if (!hasParams) return utms;

  const links = root.querySelectorAll<HTMLAnchorElement>('a[data-utm="true"]');
  links.forEach((anchor) => {
    const originalHref = anchor.dataset.originalHref ?? anchor.getAttribute('href');
    if (!originalHref || originalHref.startsWith('#') || originalHref.startsWith('javascript:')) {
      return;
    }
    if (!anchor.dataset.originalHref) {
      anchor.dataset.originalHref = originalHref;
    }
    anchor.href = appendUtmsToUrl(originalHref, utms);
  });

  return utms;
}
