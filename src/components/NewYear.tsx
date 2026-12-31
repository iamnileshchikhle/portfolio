import React, { useEffect, useRef, useState } from 'react';

const LAST_DAY = 3;
const STORAGE_KEY = 'portfolio_fireworks';

/** The new year being celebrated (1–3 January, visitor's own clock), or null. */
const celebratedYear = (): number | null => {
  const now = new Date();
  // Add ?preview=newyear to the address to see it on any other day.
  if (new URLSearchParams(window.location.search).get('preview') === 'newyear') {
    return now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
  }
  return now.getMonth() === 0 && now.getDate() <= LAST_DAY ? now.getFullYear() : null;
};

/** Shows a greeting and fireworks at the start of January, then nothing. */
export function NewYear({ dark }: { dark: boolean }) {
  const [year, setYear] = useState(celebratedYear);
  const [fireworksOn, setFireworksOn] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
      return true;
    }
  });

  // Lets a page left open over midnight start celebrating, and stop later.
  useEffect(() => {
    const timer = window.setInterval(() => setYear(celebratedYear()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (year === null) return null;

  const toggleFireworks = () => {
    const next = !fireworksOn;
    setFireworksOn(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // the choice just won't be remembered
    }
  };

  return (
    <>
      {fireworksOn && <Fireworks dark={dark} />}
      <div className="relative z-10 bg-[#12294D] text-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-2 text-sm">
          <p className="font-medium">Happy New Year {year}!</p>
          <button
            type="button"
            onClick={toggleFireworks}
            className="cursor-pointer py-1 underline decoration-white/50 underline-offset-4 hover:decoration-white"
          >
            {fireworksOn ? 'Stop the fireworks' : 'Start the fireworks'}
          </button>
        </div>
      </div>
    </>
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

function Fireworks({ dark }: { dark: boolean }) {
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
    let untilNext = 0.4;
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
        vy: -(height - burstAt) / 1.1,
        burstAt,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const burst = ({ x, y, color }: Rocket) => {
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

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      ctx.clearRect(0, 0, width, height);

      // Only celebrate over the opening screen, so the rest stays easy to read.
      untilNext -= dt;
      if (untilNext <= 0 && window.scrollY < height * 0.7) {
        launch();
        untilNext = 1 + Math.random() * 1.2;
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
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [dark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full print:hidden"
    />
  );
}
