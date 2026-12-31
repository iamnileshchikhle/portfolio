import React, { useEffect, useRef, useState } from 'react';

/** Celebrate from 31 December to this day in January, on the visitor's own clock. */
const LAST_DAY = 15;
const WELCOME_MS = 3200;
const WELCOME_KEY = 'portfolio_new_year_welcome';

const celebratedYear = (): number | null => {
  const now = new Date();
  const isNewYearsEve = now.getMonth() === 11 && now.getDate() === 31;
  // Add ?preview=newyear to the address to see it on any other day.
  const isPreview = new URLSearchParams(window.location.search).get('preview') === 'newyear';
  if (now.getMonth() === 0 && (now.getDate() <= LAST_DAY || isPreview)) return now.getFullYear();
  return isNewYearsEve || isPreview ? now.getFullYear() + 1 : null;
};

/** The new year to celebrate, or null outside the season. */
export function useCelebratedYear(): number | null {
  const [year, setYear] = useState(celebratedYear);
  useEffect(() => {
    // Keeps a page that stays open for days in step with the calendar.
    const timer = window.setInterval(() => setYear(celebratedYear()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return year;
}

interface NewYearProps {
  year: number;
  fireworksOn: boolean;
  dark: boolean;
}

export function NewYear({ year, fireworksOn, dark }: NewYearProps) {
  return (
    <>
      {fireworksOn && <Fireworks dark={dark} />}
      {fireworksOn && <Welcome year={year} />}
      <p className="relative z-10 bg-[#12294D] px-6 py-2.5 text-center text-sm font-medium text-white text-balance print:hidden">
        Happy New Year {year}! Wishing you a great year ahead.
      </p>
    </>
  );
}

/** Full-screen wish shown once per visit. Any click or key closes it early. */
function Welcome({ year }: { year: number }) {
  const [phase, setPhase] = useState<'open' | 'closing' | 'closed'>(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'closed';
    try {
      return window.sessionStorage.getItem(WELCOME_KEY) ? 'closed' : 'open';
    } catch {
      return 'open';
    }
  });

  useEffect(() => {
    if (phase === 'closed') return;
    if (phase === 'closing') {
      const timer = window.setTimeout(() => setPhase('closed'), 500);
      return () => window.clearTimeout(timer);
    }
    try {
      window.sessionStorage.setItem(WELCOME_KEY, 'seen');
    } catch {
      // it may show again on reload
    }
    const close = () => setPhase('closing');
    const timer = window.setTimeout(close, WELCOME_MS);
    window.addEventListener('keydown', close);
    window.addEventListener('wheel', close, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', close);
      window.removeEventListener('wheel', close);
    };
  }, [phase]);

  if (phase === 'closed') return null;

  return (
    <div
      onClick={() => setPhase('closing')}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#0A1730] px-6 text-center text-white transition-opacity duration-500 print:hidden ${
        phase === 'closing' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <Fireworks dark lively />
      <div className="relative z-10">
        <p className="font-display text-[clamp(2.5rem,8vw,6rem)] font-bold leading-[1.05] tracking-tight text-balance">
          Happy New Year {year}
        </p>
        <p className="mt-4 text-lg text-white/85 text-balance">Wishing you a great year ahead, from Nilesh</p>
      </div>
      <button
        type="button"
        className="absolute bottom-8 z-10 cursor-pointer px-4 py-2 text-sm text-white/85 underline decoration-white/50 underline-offset-4 hover:text-white"
      >
        Go to portfolio
      </button>
    </div>
  );
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  color: string;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  burstAt: number;
  color: string;
}

const LIGHT_COLORS = ['#2563EB', '#D97706', '#DB2777', '#059669', '#7C3AED'];
const DARK_COLORS = ['#60A5FA', '#FBBF24', '#F472B6', '#34D399', '#C4B5FD'];

interface FireworksProps {
  dark: boolean;
  /** Launch faster and ignore scrolling, for the welcome screen. */
  lively?: boolean;
}

function Fireworks({ dark, lively = false }: FireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const colors = dark ? DARK_COLORS : LIGHT_COLORS;
    let width = 0;
    let height = 0;
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    let untilNext = lively ? 0 : 0.4;
    let previous = performance.now();
    let frame = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const launch = () => {
      const burstAt = height * (0.24 + Math.random() * 0.36);
      rockets.push({
        x: width * (0.06 + Math.random() * 0.88),
        y: height,
        vy: -(height - burstAt) / (lively ? 0.7 : 1.1),
        burstAt,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const burst = ({ x, y, color }: Pick<Rocket, 'x' | 'y' | 'color'>) => {
      const count = width < 640 ? 34 : 60;
      const speed = width < 640 ? 150 : 250;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const force = speed * (0.45 + Math.random() * 0.6);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force,
          life: 1,
          decay: 0.55 + Math.random() * 0.3,
          color,
        });
      }
    };

    // Clicking an empty part of the page sets one off there.
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('a, button, input, textarea, article, header, [role="dialog"]')) return;
      burst({
        x: event.clientX,
        y: event.clientY,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      ctx.clearRect(0, 0, width, height);

      // Only celebrate over the opening screen, so the rest stays easy to read.
      untilNext -= dt;
      if (untilNext <= 0 && (lively || window.scrollY < height * 0.7)) {
        launch();
        untilNext = lively ? 0.22 : 1 + Math.random() * 1.2;
      }

      rockets = rockets.filter((rocket) => {
        rocket.y += rocket.vy * dt;
        if (rocket.y <= rocket.burstAt) {
          burst(rocket);
          return false;
        }
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = rocket.color;
        ctx.fillRect(rocket.x - 1, rocket.y, 2, 12);
        return true;
      });

      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      sparks = sparks.filter((spark) => {
        const drag = Math.pow(0.32, dt);
        spark.vx *= drag;
        spark.vy = spark.vy * drag + 42 * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.life -= spark.decay * dt;
        if (spark.life <= 0) return false;
        ctx.globalAlpha = spark.life * 0.85;
        ctx.strokeStyle = spark.color;
        ctx.beginPath();
        ctx.moveTo(spark.x, spark.y);
        ctx.lineTo(spark.x - spark.vx * 0.09, spark.y - spark.vy * 0.09);
        ctx.stroke();
        return true;
      });
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener('resize', resize);
    if (!lively) window.addEventListener('pointerdown', onPointerDown);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [dark, lively]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full print:hidden"
    />
  );
}
