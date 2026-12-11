import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { TAQUILLA_URL } from '../config/site';
import { appendUtmsToUrl, captureUtmsFromLocation, type UtmParams } from '../lib/utm';

export interface VideoPromoModalProps {
  taquillaUrl?: string;
  videoSrc?: string;
  posterSrc?: string;
}

const STORAGE_KEY = 'parley_navidad_video_seen_at';
const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours
const AUTO_OPEN_DELAY_MS = 2400;

export default function VideoPromoModal({
  taquillaUrl = TAQUILLA_URL,
  videoSrc = '/assets/video/la-gran-navidad-animalitos.mp4',
  posterSrc = '/assets/video/la-gran-navidad-poster.webp',
}: VideoPromoModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [utms, setUtms] = useState<UtmParams>({});

  useEffect(() => {
    setUtms(captureUtmsFromLocation());
  }, []);

  const resolvedTaquillaUrl = useMemo(
    () => appendUtmsToUrl(taquillaUrl, utms),
    [taquillaUrl, utms],
  );

  const markAsSeen = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  const openModal = useCallback((sourceEl?: HTMLElement | null) => {
    if (sourceEl) {
      triggerRef.current = sourceEl;
    } else if (document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement;
    }
    setHasOpened(true);
    setIsOpen(true);

    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const closeModal = useCallback(() => {
    markAsSeen();
    setIsOpen(false);
    setIsPlaying(false);

    const video = videoRef.current;
    if (video) {
      video.pause();
    }

    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }

    if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
      triggerRef.current.focus();
      triggerRef.current = null;
    }
  }, [markAsSeen]);

  // Auto-open once per 24h after a non-invasive delay
  useEffect(() => {
    let shouldAutoOpen = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const lastSeen = Number(raw);
        if (Number.isFinite(lastSeen) && Date.now() - lastSeen < COOLDOWN_MS) {
          shouldAutoOpen = false;
        }
      }
    } catch {
      shouldAutoOpen = true;
    }

    if (!shouldAutoOpen) return;

    const timer = window.setTimeout(() => {
      openModal(null);
    }, AUTO_OPEN_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [openModal]);

  // Allow any button on the page to open the promo video on demand
  useEffect(() => {
    const handleOpenEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ trigger?: HTMLElement | null }>;
      openModal(customEvent.detail?.trigger ?? null);
    };

    window.addEventListener('parley:open-promo-video', handleOpenEvent);
    return () => window.removeEventListener('parley:open-promo-video', handleOpenEvent);
  }, [openModal]);

  // Start playback smoothly when modal opens
  useEffect(() => {
    if (!isOpen || !hasOpened) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = isMuted;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  }, [isOpen, hasOpened, isMuted]);

  const handleToggleMute = () => {
    const video = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (video) {
      video.muted = nextMuted;
      if (video.paused) {
        video
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    }
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby="video-promo-modal-title"
        aria-describedby="video-promo-modal-desc"
        onCancel={(event) => {
          event.preventDefault();
          closeModal();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeModal();
          }
        }}
        className="video-promo-dialog m-auto w-[min(94vw,430px)] max-h-[94dvh] overflow-visible bg-transparent p-0 text-[var(--text-primary,#f8fafc)]"
      >
        <div className="relative rounded-[1.5rem] bg-gradient-to-br from-[var(--accent-gold,#f6c453)]/85 via-[var(--accent-crimson,#d6192b)]/75 to-[var(--accent-gold,#f6c453)]/60 p-[2px] shadow-[0_28px_70px_-16px_rgba(0,0,0,0.92)]">
          <div className="relative flex max-h-[calc(94dvh-4px)] flex-col overflow-y-auto overscroll-contain rounded-[calc(1.5rem-2px)] bg-gradient-to-b from-[var(--bg-elevated,#0e3526)] via-[var(--bg-surface,#08241a)] to-[var(--bg-canvas,#06140e)] p-3.5 sm:p-4">
            {/* Header with title badge and prominent easy-to-tap Close button */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-[var(--border-strong,rgba(246,196,83,0.4))] bg-[var(--bg-canvas,#06140e)]/70 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.09em] text-[var(--accent-gold-hi,#ffd83d)]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">La Gran Navidad de Animalitos</span>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Cerrar video promocional"
                className="video-modal-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong,rgba(246,196,83,0.4))] bg-[var(--bg-canvas,#06140e)]/85 text-[var(--text-primary,#f8fafc)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <h2 id="video-promo-modal-title" className="sr-only">
              Video promocional de La Gran Navidad de Animalitos en Parley
            </h2>
            <p id="video-promo-modal-desc" className="sr-only">
              Participa del 14 al 31 de diciembre de 2026 jugando Animalitos con saldo real por 100 REF diarios en saldo de bono.
            </p>

            {/* Vertical 9:16 video stage sized cleanly for mobile & desktop */}
            <div className="relative mx-auto aspect-[9/16] w-full max-w-[270px] overflow-hidden rounded-[0.875rem] border border-[var(--border-strong,rgba(246,196,83,0.4))] bg-[var(--bg-canvas,#06140e)] sm:max-w-[300px]">
              {hasOpened && (
                <video
                  ref={videoRef}
                  src={videoSrc}
                  poster={posterSrc}
                  playsInline
                  muted={isMuted}
                  loop
                  preload="metadata"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onClick={handleTogglePlay}
                  className="h-full w-full cursor-pointer object-cover"
                />
              )}

              {/* Floating accessible media controls */}
              <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
                  className="video-modal-btn pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong,rgba(246,196,83,0.45))] bg-[#06140e]/80 text-[#f8fafc] backdrop-blur-sm"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-pressed={!isMuted}
                  className="video-modal-btn pointer-events-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--accent-gold-hi,#ffd83d)]/75 bg-[#06140e]/85 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-[var(--accent-gold-hi,#ffd83d)] backdrop-blur-sm"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Activar sonido</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Silenciar</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Concise promo summary + non-invasive exit + primary CTA */}
            <div className="mt-3 text-center">
              <p className="text-sm font-extrabold leading-snug text-[var(--accent-gold-hi,#ffd83d)]">
                100 REF diarios en saldo de bono · 14 al 31 de diciembre
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted,#b8d1c5)]">
                Cada ticket válido con saldo real participa automáticamente (sin código).
              </p>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <a
                href={resolvedTaquillaUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-utm="true"
                onClick={markAsSeen}
                className="video-modal-cta inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[var(--accent-gold-hi,#ffd83d)] to-[var(--accent-gold,#f6c453)] px-4 py-2.5 text-sm font-black uppercase tracking-wide text-[#06140e]"
              >
                <span>Ir a Taquilla</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={closeModal}
                className="video-modal-btn inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-strong,rgba(246,196,83,0.4))] bg-[var(--bg-canvas,#06140e)]/70 px-4 py-2.5 text-sm font-bold text-[var(--text-primary,#f8fafc)]"
              >
                Ir a la landing
              </button>
            </div>
          </div>
        </div>
      </dialog>

      <style>{`
        .video-promo-dialog {
          opacity: 0;
          transform: scale(0.95);
          transition:
            opacity 220ms var(--ease-drawer, cubic-bezier(0.32, 0.72, 0, 1)),
            transform 220ms var(--ease-drawer, cubic-bezier(0.32, 0.72, 0, 1));
        }

        .video-promo-dialog[open] {
          opacity: 1;
          transform: scale(1);
        }

        .video-promo-dialog::backdrop {
          background-color: rgba(3, 12, 8, 0.82);
          backdrop-filter: blur(6px);
        }

        .video-modal-btn,
        .video-modal-cta {
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
          transition:
            transform 150ms var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)),
            background-color 150ms ease,
            border-color 150ms ease,
            filter 150ms ease;
        }

        .video-modal-btn:focus-visible,
        .video-modal-cta:focus-visible {
          outline: 2px solid var(--focus-ring, #ffd83d);
          outline-offset: 2px;
        }

        .video-modal-btn:active,
        .video-modal-cta:active {
          transform: scale(0.96);
        }

        @media (hover: hover) and (pointer: fine) {
          .video-modal-btn:hover {
            border-color: var(--accent-gold-hi, #ffd83d);
            background-color: var(--bg-elevated, #0e3526);
          }

          .video-modal-cta:hover {
            filter: brightness(1.05);
            transform: translateY(-1px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .video-promo-dialog,
          .video-modal-btn,
          .video-modal-cta {
            transition: none;
          }

          .video-promo-dialog {
            transform: none;
          }

          .video-modal-btn:active,
          .video-modal-cta:active,
          .video-modal-cta:hover {
            transform: none;
          }
        }
      `}</style>
    </>
  );
}
