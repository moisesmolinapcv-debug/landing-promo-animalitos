import { useEffect, useMemo, useState } from 'react';
import { BellRing, CheckCircle2, RefreshCw } from 'lucide-react';
import { ANIMALITOS_API_URL } from '@/lib/animalitos-api';

export interface LiveNotificationResult {
  drawId: number;
  drawName: string;
  number: string;
  animalName: string;
  hour: string;
  date: string;
  imageUrl: string | null;
}

export interface LiveNotificationCardProps {
  initialResults: ReadonlyArray<LiveNotificationResult>;
}

interface RawTriplesResult {
  draw_id?: number;
  draw_name?: string;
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

const CLIENT_FETCH_TIMEOUT_MS = 3000;
const MAX_RESULTS = 5;

const FALLBACK_RESULT: LiveNotificationResult = {
  drawId: 22,
  drawName: 'Lotto Activo',
  number: '22',
  animalName: 'Camello',
  hour: '08:00:00',
  date: '',
  imageUrl: null,
};

function toTitleCase(value: string): string {
  const cleaned = value.trim().replace(/\.$/, '').replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned
    .toLowerCase()
    .split(' ')
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

function toSortableTimestamp(drawDate?: string | null, hour?: string | null): string {
  if (!drawDate) return '';
  const parts = drawDate.split('-');
  if (parts.length !== 3) return '';
  const [dd, mm, yyyy] = parts;
  return `${yyyy}-${mm}-${dd}T${hour ?? '00:00:00'}`;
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

function extractLatestResults(rows: RawTriplesResult[]): LiveNotificationResult[] {
  const latestByDraw = new Map<number, RawTriplesResult>();

  for (const row of rows) {
    if (typeof row.draw_id !== 'number' || !row.draw_name) continue;
    const hasNumber = typeof row.number === 'string' && row.number.trim().length > 0;
    if (!hasNumber) continue;

    const existing = latestByDraw.get(row.draw_id);
    if (
      !existing ||
      toSortableTimestamp(row.draw_date, row.hour) >
        toSortableTimestamp(existing.draw_date, existing.hour)
    ) {
      latestByDraw.set(row.draw_id, row);
    }
  }

  return Array.from(latestByDraw.values())
    .sort((a, b) =>
      toSortableTimestamp(b.draw_date, b.hour).localeCompare(
        toSortableTimestamp(a.draw_date, a.hour),
      ),
    )
    .slice(0, MAX_RESULTS)
    .map((row) => {
      const cleanNumber = row.number!.trim();
      const rawAnimal =
        row.wildcard_translated?.trim() ||
        row.result_descripction?.replace(cleanNumber, '').trim() ||
        '';
      return {
        drawId: row.draw_id!,
        drawName: toTitleCase(row.draw_name!),
        number: cleanNumber,
        animalName: toTitleCase(rawAnimal) || cleanNumber,
        hour: row.hour?.trim() ?? '',
        date: row.draw_date?.trim() ?? '',
        imageUrl: row.image_complete?.trim() || null,
      };
    });
}

export default function LiveNotificationCard({
  initialResults,
}: LiveNotificationCardProps) {
  const seededResults = useMemo<LiveNotificationResult[]>(
    () =>
      initialResults.length > 0
        ? initialResults.slice(0, MAX_RESULTS)
        : [FALLBACK_RESULT],
    [initialResults],
  );

  const [results, setResults] = useState<LiveNotificationResult[]>(seededResults);
  const [activeIndex, setActiveIndex] = useState(0);
  const [toggledOff, setToggledOff] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(
      () => controller.abort(),
      CLIENT_FETCH_TIMEOUT_MS,
    );

    let isMounted = true;

    async function fetchLiveResults() {
      try {
        const response = await fetch(ANIMALITOS_API_URL, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) return;

        const payload = (await response.json()) as RawTriplesResponse;
        if (!Array.isArray(payload.results) || payload.results.length === 0) {
          return;
        }

        const freshResults = extractLatestResults(payload.results);
        if (isMounted && freshResults.length > 0) {
          setResults(freshResults);
          setActiveIndex(0);
        }
      } catch {
        // Fallback silently to SSR-provided initialResults on CORS, timeout or network errors
      } finally {
        window.clearTimeout(timer);
      }
    }

    fetchLiveResults();

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const current = results[activeIndex] ?? results[0] ?? FALLBACK_RESULT;
  const formattedHour = current.hour ? formatDrawHour(current.hour) : '';
  const subscribedPreview = results.slice(0, 3);

  const handleNextResult = () => {
    if (results.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % results.length);
  };

  const handleToggleDraw = (drawId: number) => {
    setToggledOff((prev) => ({
      ...prev,
      [drawId]: !prev[drawId],
    }));
  };

  return (
    <div className="relative -mt-6">
      {/* Live Push Notification Card */}
      <div
        role="region"
        aria-label="Notificación en vivo con resultado real de animalitos"
        className="rounded-2xl border border-[var(--accent-gold,#f6c453)]/55 bg-[var(--bg-canvas,#06140e)]/95 p-4 shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
      >
        <div className="flex items-start gap-3">
          {/* Parley Isotipo (eager, no loading="lazy") */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--accent-gold,#f6c453)]/40 bg-[var(--bg-surface,#08241a)] p-1.5">
            <img
              src="/assets/brand/parley-iso.png"
              alt="Isotipo Parley"
              width={40}
              height={40}
              decoding="async"
              className="h-8 w-8 object-contain"
            />
          </div>

          <div className="min-w-0 flex-1" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex min-w-0 items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-gold-hi,#ffd83d)]">
                <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate tabular-nums">
                  {current.drawName}
                  {formattedHour ? ` · ${formattedHour}` : ''}
                </span>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4ade80]">
                <span
                  aria-hidden="true"
                  className="live-dot h-2 w-2 rounded-full bg-[#22c55e] motion-reduce:animate-none"
                />
                En vivo
              </span>
            </div>

            <p className="mt-1.5 text-base font-black text-[var(--text-primary,#f8fafc)] tabular-nums sm:text-lg">
              ¡Salió el{' '}
              <span className="text-[var(--accent-gold-hi,#ffd83d)]">
                {current.number} {current.animalName}
              </span>
              !
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#22c55e]/35 bg-[#22c55e]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#86efac]">
                <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                Suscripción activa · Resultado real
              </span>
            </div>
          </div>
        </div>

        {/* Interactive control to cycle through the latest real draws */}
        {results.length > 1 ? (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <div
              className="flex items-center gap-1.5"
              aria-label={`Resultado ${activeIndex + 1} de ${results.length}`}
            >
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={`${item.drawId}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Ver resultado real de ${item.drawName}`}
                    aria-pressed={isActive}
                    className={`h-2.5 rounded-full transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] motion-reduce:transition-none ${
                      isActive
                        ? 'w-5 bg-[var(--accent-gold-hi,#ffd83d)]'
                        : 'w-2.5 bg-white/25 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/45'
                    }`}
                  />
                );
              })}
              <span className="ml-1 text-[11px] font-semibold text-[var(--text-muted,#b8d1c5)] tabular-nums">
                {activeIndex + 1}/{results.length}
              </span>
            </div>

            <button
              type="button"
              onClick={handleNextResult}
              className="inline-flex min-h-[36px] touch-manipulation items-center gap-1.5 rounded-lg border border-white/15 bg-[var(--bg-surface,#08241a)] px-2.5 py-1.5 text-xs font-bold text-[var(--accent-gold-hi,#ffd83d)] transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)] active:scale-[0.96] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent-gold,#f6c453)]/60 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-elevated,#0e3526)]"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Ver otro resultado real</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* Illustrative Subscription Toggle Panel */}
      <div className="mt-4 rounded-2xl border border-white/10 bg-[var(--bg-canvas,#06140e)]/65 p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted,#b8d1c5)]">
            Tus sorteos suscritos
          </span>
          <span className="text-[11px] font-bold text-[var(--accent-gold,#f6c453)]">
            Alertas en tiempo real
          </span>
        </div>

        <div className="space-y-2">
          {subscribedPreview.map((item) => {
            const isSubscribed = !toggledOff[item.drawId];
            const itemHour = item.hour ? formatDrawHour(item.hour) : '';

            return (
              <div
                key={item.drawId}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[var(--bg-surface,#08241a)]/90 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[var(--text-primary,#f8fafc)]">
                    {item.drawName}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted,#b8d1c5)] tabular-nums">
                    {itemHour ? `Último: ${itemHour} · ` : ''}
                    {isSubscribed ? 'Alertas ON' : 'Alertas pausadas'}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isSubscribed}
                  aria-label={`${isSubscribed ? 'Desactivar' : 'Activar'} vista previa de alertas para ${item.drawName}`}
                  onClick={() => handleToggleDraw(item.drawId)}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 touch-manipulation items-center justify-end [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring,#ffd83d)]"
                >
                  <span
                    className={`flex h-6 w-11 items-center rounded-full border p-0.5 shadow-inner transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                      isSubscribed
                        ? 'border-[#22c55e]/50 bg-[#16a34a]'
                        : 'border-white/15 bg-white/10'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                        isSubscribed ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
