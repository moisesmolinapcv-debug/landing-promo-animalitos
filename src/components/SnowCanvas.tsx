import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vxBase: number;
  phase: number;
  phaseSpeed: number;
  alpha: number;
  isGold: boolean;
}

function createParticles(width: number, height: number, count: number): Particle[] {
  const list: Particle[] = [];
  for (let i = 0; i < count; i += 1) {
    const isGold = i % 4 === 0;
    list.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: isGold ? 1.3 + Math.random() * 1.5 : 1.1 + Math.random() * 2.1,
      vy: isGold ? 0.25 + Math.random() * 0.45 : 0.35 + Math.random() * 0.65,
      vxBase: (Math.random() - 0.5) * 0.22,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.008 + Math.random() * 0.014,
      alpha: isGold ? 0.35 + Math.random() * 0.35 : 0.22 + Math.random() * 0.42,
      isGold,
    });
  }
  return list;
}

export default function SnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles: Particle[] = [];
    let rafId = 0;
    let running = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width >= 768 ? 34 : 18;
      particles = createParticles(width, height, targetCount);
    };

    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += p.phaseSpeed;
        p.y += p.vy;
        p.x += p.vxBase + Math.sin(p.phase) * 0.28;

        if (p.y > height + 8) {
          p.y = -8;
          p.x = Math.random() * width;
        }
        if (p.x > width + 8) {
          p.x = -8;
        } else if (p.x < -8) {
          p.x = width + 8;
        }

        const twinkle = 0.72 + 0.28 * Math.sin(p.phase * 1.8);
        const opacity = p.alpha * twinkle;

        if (p.isGold) {
          ctx.fillStyle = `rgba(255, 216, 61, ${opacity.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(248, 250, 252, ${opacity.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (running || motionQuery.matches || document.visibilityState === 'hidden') return;
      if (document.documentElement.dataset.theme === 'evergreen') return;
      running = true;
      rafId = window.requestAnimationFrame(draw);
    };

    const stop = () => {
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        stop();
      } else {
        start();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        stop();
        ctx.clearRect(0, 0, width, height);
      } else {
        start();
      }
    };

    let resizeTimer = 0;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 160);
    };

    resize();
    start();

    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="christmas-only pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
