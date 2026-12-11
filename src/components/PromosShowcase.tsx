import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, Gift, Sparkles, Tag } from 'lucide-react';
import {
  OFFICIAL_PROMOS,
  type PromoCategory,
  type PromoItem,
} from '../data/promos';
import { PROMOS_URL } from '../config/site';
import { appendUtmsToUrl, captureUtmsFromLocation, type UtmParams } from '../lib/utm';

export type PromoFilterId = 'all' | PromoCategory;

export interface PromosShowcaseProps {
  promos?: ReadonlyArray<PromoItem>;
  promosUrl?: string;
  defaultCategory?: PromoFilterId;
}

const CATEGORY_LABELS: Record<PromoCategory, string> = {
  bonos: 'Bono de Saldo',
  cashback: 'Cashback',
  especiales: 'Especial',
};

const FILTER_ORDER: ReadonlyArray<{ id: PromoFilterId; label: string }> = [
  { id: 'bonos', label: 'Bonos de Saldo' },
  { id: 'all', label: 'Todas las Promos' },
  { id: 'cashback', label: 'Cashback' },
  { id: 'especiales', label: 'Especiales' },
];

export default function PromosShowcase({
  promos = OFFICIAL_PROMOS,
  promosUrl = PROMOS_URL,
  defaultCategory = 'bonos',
}: PromosShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<PromoFilterId>(defaultCategory);
  const [utms, setUtms] = useState<UtmParams>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setUtms(captureUtmsFromLocation());
  }, []);

  const counts = useMemo(() => {
    const map: Record<PromoFilterId, number> = {
      all: promos.length,
      bonos: 0,
      cashback: 0,
      especiales: 0,
    };
    for (const promo of promos) {
      map[promo.category] += 1;
    }
    return map;
  }, [promos]);

  const filteredPromos = useMemo(() => {
    if (activeCategory === 'all') return promos;
    return promos.filter((promo) => promo.category === activeCategory);
  }, [promos, activeCategory]);

  const activeFilterLabel =
    FILTER_ORDER.find((item) => item.id === activeCategory)?.label ?? 'Todas las Promos';

  const resolvedAllPromosUrl = useMemo(
    () => appendUtmsToUrl(promosUrl, utms),
    [promosUrl, utms],
  );

  const handleImageError = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <section
      id="promociones"
      aria-labelledby="promociones-heading"
      className="promos-section relative overflow-x-clip py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[75rem] px-4 sm:px-6 lg:px-8">
        {/* Header with decorative Elephant illustration */}
        <div className="relative mb-8 grid grid-cols-1 items-center gap-6 lg:mb-10 lg:grid-cols-12">
          <div className="relative z-10 lg:col-span-8">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle,rgba(246,196,83,0.22))] bg-[var(--bg-elevated,#0e3526)] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--accent-gold-hi,#ffd83d)]">
              <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Beneficios Oficiales · promo.parley.la</span>
            </div>

            <h2
              id="promociones-heading"
              className="text-3xl font-black italic uppercase leading-[1.05] tracking-[-0.02em] text-[var(--text-primary,#f8fafc)] [text-wrap:balance] sm:text-4xl lg:text-[2.75rem]"
            >
              PROMOCIONES ESTELARES VIGENTES EN PARLEY
            </h2>

            <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-[var(--text-muted,#b8d1c5)] sm:text-lg">
              Descubre las promociones vigentes de Parley —bonos de bienvenida, recargas, aguinaldo
              y cashbacks— donde puedes obtener saldo de bonos o premios. Recuerda que cualquier
              balance de bonos disponible en tu cuenta lo puedes usar libremente en la taquilla de
              Animalitos.
            </p>
          </div>

          {/* Decorative Elephant with Gifts */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative mx-auto flex w-44 justify-center sm:w-52 lg:col-span-4 lg:mx-0 lg:w-full lg:justify-end"
          >
            <div className="promos-mascot-frame relative h-44 w-44 sm:h-52 sm:w-52 lg:h-60 lg:w-60">
              <img
                src="/assets/animalitos/elefante-regalos.webp"
                alt=""
                width={768}
                height={768}
                loading="lazy"
                decoding="async"
                className="promos-mascot-img h-full w-full object-contain select-none"
              />
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div
          role="group"
          aria-label="Filtrar promociones por categoría"
          className="mb-8 flex flex-wrap items-center gap-2.5"
        >
          {FILTER_ORDER.map((filter) => {
            const isActive = activeCategory === filter.id;
            const count = counts[filter.id];
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(filter.id)}
                className={`promos-filter-btn inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold tracking-wide sm:px-5 sm:text-[0.95rem] ${
                  isActive
                    ? 'promos-filter-btn--active border-[var(--accent-gold-hi,#ffd83d)] bg-[var(--accent-crimson,#d6192b)] text-[#ffffff]'
                    : 'border-[var(--border-subtle,rgba(246,196,83,0.22))] bg-[var(--bg-elevated,#0e3526)] text-[var(--text-primary,#f8fafc)]'
                }`}
              >
                {isActive && (
                  <Sparkles
                    className="h-4 w-4 shrink-0 text-[var(--accent-gold-hi,#ffd83d)]"
                    aria-hidden="true"
                  />
                )}
                <span>{filter.label}</span>
                <span
                  className={`inline-flex min-w-[1.6rem] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-extrabold [font-variant-numeric:tabular-nums] ${
                    isActive
                      ? 'bg-[#06140e]/35 text-[var(--accent-gold-hi,#ffd83d)]'
                      : 'bg-[#06140e]/60 text-[var(--text-muted,#b8d1c5)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Accessible live region announcing filtered count */}
        <p role="status" aria-live="polite" className="sr-only">
          Mostrando {filteredPromos.length}{' '}
          {filteredPromos.length === 1 ? 'promoción' : 'promociones'} en {activeFilterLabel}.
        </p>

        {/* Promos Grid — 2 columns on desktop so 5:2 official banners display large, balanced and uncropped */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredPromos.map((promo) => {
            const promoHref = appendUtmsToUrl(promo.url, utms);
            const hasImageError = Boolean(failedImages[promo.id]);

            return (
              <article
                key={promo.id}
                className="promos-card group flex flex-col overflow-hidden rounded-[20px] border border-[var(--border-subtle,rgba(246,196,83,0.2))] bg-[var(--bg-elevated,#0e3526)]"
              >
                {/* Official Promo Banner — 16:9 for La Gran Navidad, 5:2 for other official banners */}
                <div
                  className={`relative w-full overflow-hidden border-b border-[var(--border-subtle,rgba(246,196,83,0.16))] bg-[var(--bg-surface,#08241a)] ${
                    promo.id === 'la-gran-navidad-de-animalitos' ? 'aspect-[16/9]' : 'aspect-[5/2]'
                  }`}
                >
                  {hasImageError ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_30%,#144935_0%,#08241a_70%,#06140e_100%)] p-6 text-center">
                      <Sparkles
                        className="h-8 w-8 text-[var(--accent-gold-hi,#ffd83d)]"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-extrabold uppercase tracking-wider text-[var(--accent-gold,#f6c453)]">
                        Parley Promociones
                      </span>
                    </div>
                  ) : (
                    <img
                      src={promo.imageUrl}
                      alt={promo.title}
                      width={promo.id === 'la-gran-navidad-de-animalitos' ? 1280 : 1000}
                      height={promo.id === 'la-gran-navidad-de-animalitos' ? 720 : 400}
                      loading="lazy"
                      decoding="async"
                      onError={() => handleImageError(promo.id)}
                      className="promos-card-img h-full w-full object-cover object-center"
                    />
                  )}
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide [font-variant-numeric:tabular-nums] ${
                        promo.featured
                          ? 'bg-[var(--accent-gold-hi,#ffd83d)] text-[#06140e]'
                          : 'border border-[var(--accent-gold,#f6c453)]/45 bg-[#06140e]/85 text-[var(--accent-gold-hi,#ffd83d)]'
                      }`}
                    >
                      <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{promo.badge}</span>
                    </span>

                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[var(--accent-gold,#f6c453)]">
                      <span>{CATEGORY_LABELS[promo.category]}</span>
                      {promo.featured && (
                        <span className="inline-flex items-center gap-1 text-[var(--accent-gold-hi,#ffd83d)]">
                          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Destacada</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-xl font-extrabold leading-snug tracking-[-0.01em] text-[var(--text-primary,#f8fafc)]">
                    {promo.title}
                  </h3>

                  <p className="mt-2.5 flex-1 text-base leading-relaxed text-[var(--text-muted,#b8d1c5)]">
                    {promo.description}
                  </p>

                  <div className="mt-5 pt-2">
                    <a
                      href={promoHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-utm="true"
                      className="promos-cta-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent-gold,#f6c453)]/35 bg-[var(--accent-crimson,#d6192b)] px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide text-[#ffffff] sm:text-[0.95rem]"
                    >
                      <span>{promo.ctaLabel || 'Reclamar / Ver Promo'}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Secondary link to all promos */}
        <div className="mt-10 flex justify-center">
          <a
            href={resolvedAllPromosUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-utm="true"
            className="promos-secondary-link inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[var(--border-subtle,rgba(246,196,83,0.3))] bg-[var(--bg-surface,#08241a)] px-6 py-3 text-center text-sm font-bold text-[var(--accent-gold-hi,#ffd83d)] sm:text-base"
          >
            <span>Ver todas las promociones en promo.parley.la</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>

      <style>{`
        .promos-section {
          scroll-margin-block-start: 6rem;
          background:
            radial-gradient(ellipse 75% 45% at 85% 8%, rgba(246, 196, 83, 0.08) 0%, rgba(246, 196, 83, 0.02) 45%, transparent 72%),
            var(--bg-canvas, #06140e);
        }

        .promos-mascot-img {
          -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 48%, rgba(0, 0, 0, 0.75) 62%, transparent 76%);
          mask-image: radial-gradient(circle at 50% 50%, #000 48%, rgba(0, 0, 0, 0.75) 62%, transparent 76%);
        }

        .promos-filter-btn,
        .promos-cta-btn,
        .promos-secondary-link {
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
          transition:
            transform 150ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)),
            background-color 150ms ease,
            border-color 150ms ease,
            color 150ms ease;
        }

        .promos-filter-btn:focus-visible,
        .promos-cta-btn:focus-visible,
        .promos-secondary-link:focus-visible {
          outline: 2px solid var(--focus-ring, #ffd83d);
          outline-offset: 2px;
        }

        .promos-filter-btn:not(:disabled):active,
        .promos-cta-btn:active,
        .promos-secondary-link:active {
          transform: scale(0.96);
        }

        .promos-card {
          box-shadow: 0 12px 30px -16px rgba(0, 0, 0, 0.65);
          transition:
            transform 180ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)),
            border-color 180ms ease;
        }

        .promos-card-img {
          transition: transform 240ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
        }

        @media (hover: hover) and (pointer: fine) {
          .promos-filter-btn:not(.promos-filter-btn--active):hover {
            border-color: var(--accent-gold, #f6c453);
            background-color: #134431;
          }

          .promos-card:hover {
            transform: translateY(-3px);
            border-color: rgba(246, 196, 83, 0.5);
          }

          .promos-card:hover .promos-card-img {
            transform: scale(1.03);
          }

          .promos-cta-btn:hover {
            background-color: var(--accent-crimson-hi, #e3172c);
            border-color: var(--accent-gold-hi, #ffd83d);
          }

          .promos-secondary-link:hover {
            border-color: var(--accent-gold-hi, #ffd83d);
            background-color: var(--bg-elevated, #0e3526);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .promos-filter-btn,
          .promos-cta-btn,
          .promos-secondary-link,
          .promos-card,
          .promos-card-img {
            transition: none;
          }

          .promos-card:hover,
          .promos-card:hover .promos-card-img,
          .promos-filter-btn:not(:disabled):active,
          .promos-cta-btn:active,
          .promos-secondary-link:active {
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}
