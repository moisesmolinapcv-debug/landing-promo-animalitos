import { TAQUILLA_URL } from '@/config/site';
import {
  SORTEOS_FALLBACK,
  type Sorteo,
  type SorteoCategory,
  type SorteoLastResult,
} from '@/data/sorteos-fallback';

export const ANIMALITOS_API_URL = 'https://triples.bet/products-results/resultados-json';
const TRIPLES_BASE_URL = 'https://triples.bet/';
const DEFAULT_TIMEOUT_MS = 3000;

interface RawTriplesResult {
  draw_id: number;
  draw_name: string;
  group_draw_image?: string | null;
  product_image?: string | null;
  draw_date?: string | null;
  hour?: string | null;
  number?: string | null;
  image_complete?: string | null;
  wildcard_translated?: string | null;
  result_descripction?: string | null;
}

interface RawTriplesResponse {
  results?: RawTriplesResult[];
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toTitleCase(value: string): string {
  const cleaned = value.trim().replace(/\.$/, '').replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned
    .toLowerCase()
    .split(' ')
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

function resolveLogoUrl(row: RawTriplesResult): string | null {
  if (row.product_image && row.product_image.trim().length > 0) {
    return row.product_image.trim();
  }
  if (row.group_draw_image && row.group_draw_image.trim().length > 0) {
    const cleanPath = row.group_draw_image.trim().replace(/^\/+/, '');
    return `${TRIPLES_BASE_URL}${cleanPath}`;
  }
  return null;
}

function inferCategory(drawName: string): SorteoCategory {
  const upper = drawName.toUpperCase();
  if (upper.includes('TRIPLE') || upper.includes('TRIO')) {
    return 'tripletas';
  }
  if (
    upper.includes('PLUS') ||
    upper.includes('MEGA') ||
    upper.includes('MAX') ||
    upper.includes('MILLONARI') ||
    upper.includes('GRANJAZO')
  ) {
    return 'plus';
  }
  return 'clasicos';
}

function toSortableTimestamp(drawDate?: string | null, hour?: string | null): string {
  if (!drawDate) return '';
  const parts = drawDate.split('-');
  if (parts.length !== 3) return '';
  const [dd, mm, yyyy] = parts;
  return `${yyyy}-${mm}-${dd}T${hour ?? '00:00:00'}`;
}

function normalizeRawResults(rows: RawTriplesResult[]): Map<number, Sorteo> {
  const latestByDraw = new Map<number, RawTriplesResult>();

  for (const row of rows) {
    if (typeof row.draw_id !== 'number' || !row.draw_name) continue;
    const hasResult = typeof row.number === 'string' && row.number.trim().length > 0;
    const current = latestByDraw.get(row.draw_id);

    if (!current) {
      latestByDraw.set(row.draw_id, row);
      continue;
    }

    const currentHasResult =
      typeof current.number === 'string' && current.number.trim().length > 0;

    if (hasResult && !currentHasResult) {
      latestByDraw.set(row.draw_id, row);
    } else if (
      hasResult === currentHasResult &&
      toSortableTimestamp(row.draw_date, row.hour) >
        toSortableTimestamp(current.draw_date, current.hour)
    ) {
      latestByDraw.set(row.draw_id, row);
    }
  }

  const normalized = new Map<number, Sorteo>();
  for (const [drawId, row] of latestByDraw.entries()) {
    const hasResult = typeof row.number === 'string' && row.number.trim().length > 0;
    const rawAnimal =
      row.wildcard_translated?.trim() ||
      row.result_descripction?.replace(row.number ?? '', '').trim() ||
      '';

    const lastResult: SorteoLastResult | null = hasResult
      ? {
          number: row.number!.trim(),
          animalName: toTitleCase(rawAnimal) || row.number!.trim(),
          hour: row.hour?.trim() ?? '',
          date: row.draw_date?.trim() ?? '',
          imageUrl: row.image_complete?.trim() || null,
        }
      : null;

    normalized.set(drawId, {
      drawId,
      name: toTitleCase(row.draw_name),
      slug: slugify(row.draw_name),
      logoUrl: resolveLogoUrl(row),
      category: inferCategory(row.draw_name),
      appliesBonus: true,
      taquillaUrl: TAQUILLA_URL,
      lastResult,
    });
  }

  return normalized;
}

/**
 * Fetches live results from triples.bet with a short timeout (3s)
 * and cleanly merges with SORTEOS_FALLBACK so the landing never fails or blocks.
 */
export async function getSorteos(timeoutMs: number = DEFAULT_TIMEOUT_MS): Promise<Sorteo[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(ANIMALITOS_API_URL, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return [...SORTEOS_FALLBACK];
    }

    const payload = (await response.json()) as RawTriplesResponse;
    if (!Array.isArray(payload.results) || payload.results.length === 0) {
      return [...SORTEOS_FALLBACK];
    }

    const liveByDrawId = normalizeRawResults(payload.results);
    const liveBySlug = new Map<string, Sorteo>();
    for (const live of liveByDrawId.values()) {
      liveBySlug.set(live.slug, live);
    }

    const consumedDrawIds = new Set<number>();

    const merged: Sorteo[] = SORTEOS_FALLBACK.map((fallback) => {
      const live = liveByDrawId.get(fallback.drawId) ?? liveBySlug.get(fallback.slug);
      if (!live) return { ...fallback };

      consumedDrawIds.add(live.drawId);
      return {
        ...fallback,
        drawId: live.drawId,
        logoUrl: live.logoUrl ?? fallback.logoUrl,
        lastResult: live.lastResult ?? fallback.lastResult,
      };
    });

    for (const live of liveByDrawId.values()) {
      if (!consumedDrawIds.has(live.drawId)) {
        merged.push(live);
      }
    }

    return merged;
  } catch {
    return [...SORTEOS_FALLBACK];
  } finally {
    clearTimeout(timer);
  }
}

export type { Sorteo, SorteoCategory, SorteoLastResult };
