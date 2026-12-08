import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Search,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import type { Sorteo, SorteoCategory } from '@/data/sorteos-fallback';
import { appendUtmsToUrl, captureUtmsFromLocation, type UtmParams } from '@/lib/utm';

export interface SorteosCatalogProps {
  sorteos: ReadonlyArray<Sorteo>;
  taquillaUrl: string;
}

type FilterCategory = 'all' | SorteoCategory;

interface CategoryTab {
  id: FilterCategory;
  label: string;
  count: number;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function formatDrawHour(rawHour: string): string {
  const cleaned = rawHour.trim();
  if (!cleaned) return '';
  const match = cleaned.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return cleaned;
  const hours24 = Number.parseInt(match[1], 10);
  const minutes = match[2];
  if (Number.isNaN(hours24)) return cleaned;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${minutes} ${period}`;
}

function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
  if (words.length === 0) return 'PA';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

interface SorteoCardProps {
  sorteo: Sorteo;
  taquillaUrl: string;
  utms: UtmParams;
  hiddenOnMobile?: boolean;
}

function SorteoCard({
  sorteo,
  taquillaUrl,
  utms,
  hiddenOnMobile = false,
}: SorteoCardProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const [animalImgFailed, setAnimalImgFailed] = useState(false);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const animalImgRef = useRef<HTMLImageElement | null>(null);

  const cleanLogoUrl = sorteo.logoUrl?.trim() ?? '';
  const cleanAnimalImgUrl = sorteo.lastResult?.imageUrl?.trim() ?? '';

  // Catch images that already failed to load before client:visible hydration attached onError
  useEffect(() => {
    setLogoFailed(false);
    setAnimalImgFailed(false);

    const logoEl = logoImgRef.current;
    if (logoEl && logoEl.complete && logoEl.naturalWidth === 0) {
      setLogoFailed(true);
    }
    const animalEl = animalImgRef.current;
    if (animalEl && animalEl.complete && animalEl.naturalWidth === 0) {
      setAnimalImgFailed(true);
    }
  }, [cleanLogoUrl, cleanAnimalImgUrl]);

  const destinationUrl = useMemo(() => {
    const base = sorteo.taquillaUrl || taquillaUrl;
    return appendUtmsToUrl(base, utms);
  }, [sorteo.taquillaUrl, taquillaUrl, utms]);

  const formattedHour = sorteo.lastResult?.hour
    ? formatDrawHour(sorteo.lastResult.hour)
    : '';

  const showLogo = cleanLogoUrl.length > 0 && !logoFailed;
  const showAnimalImg = cleanAnimalImgUrl.length > 0 && !animalImgFailed;

  return (
    <article
      className={`group relative ${
        hiddenOnMobile ? 'hidden md:flex' : 'flex'
      } flex-col justify-between rounded-2xl border border-[#25634a] bg-[var(--bg-elevated,#0e3526)] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent-gold,#f6c453)]/70 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_14px_32px_rgba(0,0,0,0.42)]`}
    >
      {/* Top row: Logo + USA TU BONO badge */}
      <div>
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[var(--bg-canvas,#06140e)]/75 p-1.5">
            {showLogo ? (
              <img
                ref={logoImgRef}
                src={cleanLogoUrl}
                alt={`Logo oficial de ${sorteo.name}`}
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
                onError={() => setLogoFailed(true)}
                className="h-11 w-11 object-contain transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.04]"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-[var(--accent-gold,#f6c453)]/35 bg-[radial-gradient(circle_at_30%_20%,rgba(246,196,83,0.22),rgba(8,36,26,0.9))]"
              >
                <span className="text-sm font-black tracking-tight text-[var(--accent-gold-hi,#ffd83d)]">
                  {getInitials(sorteo.name)}
                </span>
              </div>
            )}
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--accent-gold,#f6c453)]/55 bg-[var(--accent-crimson,#d6192b)] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-sm">
            <span aria-hidden="true" className="text-[var(--accent-gold-hi,#ffd83d)]">
              ✦
            </span>
            USA TU BONO
          </span>
        </div>

        {/* Draw title */}
        <h3 className="mb-3 min-h-[2.75rem] text-lg font-extrabold leading-snug tracking-[-0.01em] text-[var(--text-primary,#f8fafc)]">
          {sorteo.name}
        </h3>

        {/* Live last result pill */}
        {sorteo.lastResult ? (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-white/10 bg-[var(--bg-canvas,#06140e)]/75 px-3 py-2">
            {showAnimalImg ? (
              <img
                ref={animalImgRef}
                src={cleanAnimalImgUrl}
                alt={`${sorteo.lastResult.number} ${sorteo.lastResult.animalName}`}
                width={36}
                height={36}
                loading="lazy"
                decoding="async"
                onError={() => setAnimalImgFailed(true)}
                className="h-9 w-9 shrink-0 rounded-lg border border-white/10 bg-white/5 object-contain p-0.5"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-gold-hi,#ffd83d)] bg-[var(--accent-gold,#f6c453)] text-xs font-black text-[#1c0b02] shadow-[0_2px_8px_rgba(246,196,83,0.3)] tabular-nums"
              >
                {sorteo.lastResult.number}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted,#b8d1c5)]">
                  Último resultado
                </span>
                {formattedHour ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[var(--accent-gold,#f6c453)] tabular-nums">
                    <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {formattedHour}
                  </span>
                ) : null}
              </div>
              <p className="truncate text-sm font-extrabold text-[var(--text-primary,#f8fafc)] tabular-nums">
                <span className="text-[var(--accent-gold-hi,#ffd83d)]">
                  {sorteo.lastResult.number}
                </span>{' '}
                · {sorteo.lastResult.animalName}
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-white/10 bg-[var(--bg-canvas,#06140e)]/55 px-3 py-2.5">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-gold,#f6c453)]/30 bg-[var(--bg-elevated,#0e3526)] text-[var(--accent-gold,#f6c453)]"
            >
              <Ticket className="h-4 w-4 shrink-0" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted,#b8d1c5)]">
                Disponible en taquilla
              </span>
              <p className="truncate text-sm font-bold text-[var(--text-primary,#f8fafc)]">
                Resultados en vivo
              </p>
            </div>
          </div>
        )}
      </div>

      {/* CTA Button */}
      <a
        href={destinationUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-utm="true"
        aria-label={`Ir a Taquilla para jugar ${sorteo.name}`}
        className="inline-flex min-h-[44px] w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-[var(--accent-crimson,#d6192b)] px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_4px_14px_rgba(214,25,43,0.32)] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] active:scale-[0.97] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-crimson-hi,#e3172c)]"
      >
        <span>Ir a Taquilla</span>
        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </a>
    </article>
  );
}

const LIVE_SORTEOS_ENDPOINT = '/api/sorteos';
const LIVE_FETCH_TIMEOUT_MS = 6000;
const LIVE_REFRESH_INTERVAL_MS = 60_000;

interface SorteosApiResponse {
  sorteos?: Sorteo[];
  updatedAt?: string;
}

export default function SorteosCatalog({
  sorteos,
  taquillaUrl,
}: SorteosCatalogProps) {
  const [liveSorteos, setLiveSorteos] = useState<ReadonlyArray<Sorteo>>(sorteos);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [utms, setUtms] = useState<UtmParams>({});
  const searchInputId = useId();

  useEffect(() => {
    setUtms(captureUtmsFromLocation());
  }, []);

  useEffect(() => {
    let isMounted = true;
    let activeController: AbortController | null = null;

    async function fetchLiveSorteos() {
      if (document.visibilityState === 'hidden') return;

      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;
      const timer = window.setTimeout(
        () => controller.abort(),
        LIVE_FETCH_TIMEOUT_MS,
      );

      try {
        const response = await fetch(LIVE_SORTEOS_ENDPOINT, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) return;

        const payload = (await response.json()) as SorteosApiResponse;
        if (isMounted && Array.isArray(payload.sorteos) && payload.sorteos.length > 0) {
          setLiveSorteos(payload.sorteos);
        }
      } catch {
        // Keep current results silently if offline or timed out
      } finally {
        window.clearTimeout(timer);
      }
    }

    fetchLiveSorteos();
    const intervalId = window.setInterval(fetchLiveSorteos, LIVE_REFRESH_INTERVAL_MS);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchLiveSorteos();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      activeController?.abort();
    };
  }, []);

  const categoryTabs = useMemo<CategoryTab[]>(() => {
    let clasicosCount = 0;
    let plusCount = 0;
    let tripletasCount = 0;

    for (const item of liveSorteos) {
      if (item.category === 'clasicos') clasicosCount += 1;
      else if (item.category === 'plus') plusCount += 1;
      else if (item.category === 'tripletas') tripletasCount += 1;
    }

    return [
      { id: 'all', label: 'Todos', count: liveSorteos.length },
      { id: 'clasicos', label: 'Clásicos', count: clasicosCount },
      { id: 'plus', label: 'Internacionales y Plus', count: plusCount },
      { id: 'tripletas', label: 'Tripletas y Centenas', count: tripletasCount },
    ];
  }, [liveSorteos]);

  const filteredSorteos = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery);

    return liveSorteos.filter((sorteo) => {
      if (activeCategory !== 'all' && sorteo.category !== activeCategory) {
        return false;
      }
      if (!normalizedQuery) return true;

      const searchable = normalizeText(
        `${sorteo.name} ${sorteo.slug} ${sorteo.lastResult?.animalName ?? ''} ${sorteo.lastResult?.number ?? ''}`,
      );
      return searchable.includes(normalizedQuery);
    });
  }, [liveSorteos, activeCategory, searchQuery]);

  const isDefaultView = searchQuery.trim() === '' && activeCategory === 'all';
  const shouldCollapseOnMobile =
    isDefaultView && !mobileExpanded && filteredSorteos.length > 6;

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
  };

  return (
    <section
      id="sorteos"
      aria-labelledby="sorteos-heading"
      className="relative scroll-mt-24 overflow-x-clip border-y border-[var(--border-subtle,rgba(246,196,83,0.18))] bg-[var(--bg-surface,#08241a)] py-14 sm:py-20"
    >
      {/* Subtle casino-felt radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(246,196,83,0.10),rgba(8,36,26,0.4)_55%,transparent_100%)]"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Section header with decorative Christmas Tiger */}
        <div className="mb-8 flex flex-col gap-6 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold,#f6c453)]/35 bg-[var(--bg-canvas,#06140e)]/70 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--accent-gold-hi,#ffd83d)]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>CATÁLOGO COMPLETO · TAQUILLA DIRECTA</span>
            </div>

            <h2
              id="sorteos-heading"
              className="text-balance font-black italic uppercase leading-[1.04] tracking-[-0.02em] text-[var(--text-primary,#f8fafc)] text-[clamp(1.85rem,4.2vw,3rem)]"
            >
              TODOS LOS SORTEOS PARA USAR TU SALDO DE BONOS
            </h2>

            <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[var(--text-muted,#b8d1c5)]">
              Utiliza libremente tu balance de bonos disponible en los{' '}
              <strong className="font-bold text-[var(--text-primary,#f8fafc)] tabular-nums">
                {liveSorteos.length} sorteos activos
              </strong>{' '}
              de la taquilla de Parley. Consulta el último animalito ganador y
              entra directo a jugar.
            </p>
          </div>

          {/* Decorative Christmas Tiger with soft radial mask */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative mx-auto shrink-0 select-none md:mx-0"
          >
            <div className="relative h-28 w-28 sm:h-32 sm:w-32 md:h-40 md:w-40">
              <div className="absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(246,196,83,0.22)_0%,transparent_72%)]" />
              <img
                src="/assets/animalitos/tigre-navidad.webp"
                alt=""
                width={768}
                height={768}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain"
                style={{
                  maskImage:
                    'radial-gradient(circle at 50% 48%, #000 50%, rgba(0,0,0,0.85) 60%, transparent 74%)',
                  WebkitMaskImage:
                    'radial-gradient(circle at 50% 48%, #000 50%, rgba(0,0,0,0.85) 60%, transparent 74%)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Search bar and category filter pills */}
        <div className="mb-7 rounded-2xl border border-[var(--border-subtle,rgba(246,196,83,0.18))] bg-[var(--bg-canvas,#06140e)]/70 p-3.5 sm:p-4">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Accessible search input */}
            <div className="relative w-full lg:max-w-sm">
              <label htmlFor={searchInputId} className="sr-only">
                Buscar sorteo o animalito
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted,#b8d1c5)]"
              />
              <input
                id={searchInputId}
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Buscar sorteo (ej. Lotto Activo, Granjita...)"
                autoComplete="off"
                className="min-h-[44px] w-full rounded-xl border border-[#25634a] bg-[var(--bg-elevated,#0e3526)] py-2.5 pl-11 pr-11 text-base text-[var(--text-primary,#f8fafc)] placeholder:text-[var(--text-muted,#b8d1c5)]/75 transition-colors duration-150 focus-visible:border-[var(--accent-gold,#f6c453)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted,#b8d1c5)] transition-colors duration-150 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] active:scale-[0.96] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/10 [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
                >
                  <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {/* Category filter tabs */}
            <div
              role="tablist"
              aria-label="Filtrar sorteos por categoría"
              className="flex flex-wrap items-center gap-2"
            >
              {categoryTabs.map((tab) => {
                const isSelected = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] active:scale-[0.96] motion-reduce:transition-none ${
                      isSelected
                        ? 'border-[var(--accent-gold-hi,#ffd83d)] bg-[var(--accent-gold-hi,#ffd83d)] text-[var(--bg-canvas,#06140e)] shadow-[0_4px_14px_rgba(255,216,61,0.22)]'
                        : 'border-[#25634a] bg-[var(--bg-elevated,#0e3526)] text-[var(--text-primary,#f8fafc)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent-gold,#f6c453)]/65 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#124230]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-xs font-extrabold tabular-nums ${
                        isSelected
                          ? 'bg-[var(--bg-canvas,#06140e)]/15 text-[var(--bg-canvas,#06140e)]'
                          : 'bg-[var(--bg-canvas,#06140e)]/65 text-[var(--accent-gold,#f6c453)]'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live status announcement for screen readers + subtle count bar */}
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-sm text-[var(--text-muted,#b8d1c5)]"
          >
            <p className="tabular-nums">
              Mostrando{' '}
              <strong className="font-bold text-[var(--text-primary,#f8fafc)]">
                {filteredSorteos.length}
              </strong>{' '}
              de{' '}
              <strong className="font-bold text-[var(--text-primary,#f8fafc)]">
                {liveSorteos.length}
              </strong>{' '}
              sorteos disponibles para tu saldo de bonos
            </p>
            {(searchQuery.length > 0 || activeCategory !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex min-h-[36px] touch-manipulation items-center gap-1 rounded-lg px-2.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-hi,#ffd83d)] underline-offset-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] [@media(hover:hover)_and_(pointer:fine)]:hover:underline"
              >
                Restablecer filtros
              </button>
            )}
          </div>
        </div>

        {/* Responsive mobile-first grid or friendly empty state */}
        {filteredSorteos.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredSorteos.map((sorteo, index) => (
                <SorteoCard
                  key={`${sorteo.drawId}-${sorteo.slug}`}
                  sorteo={sorteo}
                  taquillaUrl={taquillaUrl}
                  utms={utms}
                  hiddenOnMobile={shouldCollapseOnMobile && index >= 6}
                />
              ))}
            </div>

            {isDefaultView && filteredSorteos.length > 6 ? (
              <div className="mt-6 flex justify-center md:hidden">
                {!mobileExpanded ? (
                  <button
                    type="button"
                    aria-expanded={false}
                    onClick={() => setMobileExpanded(true)}
                    className="inline-flex min-h-[48px] w-full max-w-sm touch-manipulation items-center justify-center gap-2 rounded-xl border border-[var(--accent-gold,#f6c453)]/60 bg-[var(--bg-elevated,#0e3526)] px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-[var(--accent-gold-hi,#ffd83d)] shadow-[0_6px_20px_rgba(0,0,0,0.32)] transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] active:scale-[0.96] motion-reduce:transition-none tabular-nums"
                  >
                    <span>
                      Ver los {filteredSorteos.length} sorteos (+
                      {filteredSorteos.length - 6})
                    </span>
                    <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-expanded={true}
                    onClick={() => setMobileExpanded(false)}
                    className="inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[var(--bg-canvas,#06140e)]/70 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted,#b8d1c5)] transition-[transform,color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] active:scale-[0.96] motion-reduce:transition-none"
                  >
                    <span>Mostrar menos</span>
                    <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : null}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#25634a] bg-[var(--bg-elevated,#0e3526)] px-6 py-12 text-center">
            <div
              aria-hidden="true"
              className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--accent-gold,#f6c453)]/40 bg-[var(--bg-canvas,#06140e)] text-[var(--accent-gold,#f6c453)]"
            >
              <Search className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-extrabold text-[var(--text-primary,#f8fafc)]">
              No encontramos sorteos para &ldquo;{searchQuery}&rdquo;
            </h3>
            <p className="mt-2 max-w-md text-base text-[var(--text-muted,#b8d1c5)]">
              Prueba con otro nombre como Lotto Activo, La Granjita o Guácharo
              Activo, o vuelve a ver el catálogo completo.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-xl bg-[var(--accent-gold-hi,#ffd83d)] px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-[var(--bg-canvas,#06140e)] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] active:scale-[0.96] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-gold,#f6c453)]"
            >
              Ver todos los sorteos
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
