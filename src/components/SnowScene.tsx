import React, { useEffect, useRef } from 'react';
import {
  COLUMN_WIDTH,
  LEDGE_HEIGHT,
  brushLedge,
  depthAt,
  ledges,
  settleFlake,
  type Ledge,
} from '../utils/snowLedges';

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  sway: number;
  phase: number;
  vx: number;
  alpha: number;
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface SnowSceneProps {
  enabled: boolean;
  dark: boolean;
}

const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);

const drawLedge = (ledge: Ledge, dark: boolean): void => {
  const { canvas, heights, width } = ledge;
  const ratio = pixelRatio();
  const w = Math.round(width * ratio);
  const h = Math.round(LEDGE_HEIGHT * ratio);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, LEDGE_HEIGHT);

  const crest = new Path2D();
  for (let i = 0; i < heights.length; i++) {
    crest.lineTo(Math.min(width, i * COLUMN_WIDTH), LEDGE_HEIGHT - heights[i]);
  }
  const surface = new Path2D(crest);
  surface.lineTo(width, LEDGE_HEIGHT);
  surface.lineTo(0, LEDGE_HEIGHT);
  surface.closePath();

  const fill = ctx.createLinearGradient(0, 4, 0, LEDGE_HEIGHT);
  fill.addColorStop(0, dark ? '#F8FAFC' : '#FFFFFF');
  fill.addColorStop(1, dark ? '#B8C7DC' : '#CBDAEE');
  ctx.fillStyle = fill;
  ctx.fill(surface);
  if (!dark) {
    // White on a near-white page needs an edge to read as snow.
    ctx.strokeStyle = '#A9BFDD';
    ctx.lineWidth = 1;
    ctx.stroke(crest);
  }
  ledge.dirty = false;
};

const clearLedge = ({ canvas }: Ledge): void => {
  canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
};

/** Let steep mounds slump sideways so the surface stays soft. */
const relax = (ledge: Ledge): void => {
  const { heights } = ledge;
  for (let i = 1; i < heights.length; i++) {
    const difference = heights[i] - heights[i - 1];
    if (Math.abs(difference) > 0.9) {
      heights[i] -= difference * 0.12;
      heights[i - 1] += difference * 0.12;
      ledge.dirty = true;
    }
  }
};

export function SnowScene({ enabled, dark }: SnowSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    if (!enabled) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ledges.forEach(clearLedge);
      return;
    }

    ledges.forEach((ledge) => {
      ledge.dirty = true;
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      // Keep the settled snow as a still picture; nothing falls.
      const drawStill = () => ledges.forEach((ledge) => drawLedge(ledge, dark));
      const frame = requestAnimationFrame(drawStill);
      const redraw = () => requestAnimationFrame(drawStill);
      window.addEventListener('resize', redraw);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('resize', redraw);
      };
    }

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let puffs: Puff[] = [];
    const pointer = { x: -9999, y: -9999, vx: 0 };

    const spawn = (anywhere: boolean): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -8,
        radius: 1.1 + depth * 2.3,
        speed: 28 + depth * 48,
        sway: 8 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        vx: 0,
        alpha: 0.4 + depth * 0.5,
      };
    };

    const resize = () => {
      const ratio = pixelRatio();
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.round(Math.min(150, Math.max(40, width / 9)));
      flakes = Array.from({ length: count }, (_, i) => flakes[i] ?? spawn(true));
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.vx = pointer.x < -999 ? 0 : event.clientX - pointer.x;
      pointer.x = event.clientX;
      pointer.y = event.clientY;

      for (const ledge of ledges) {
        const box = ledge.canvas.getBoundingClientRect();
        const near =
          event.clientX > box.left &&
          event.clientX < box.right &&
          event.clientY > box.top - 6 &&
          event.clientY < box.bottom + 8;
        if (!near) continue;
        const removed = brushLedge(ledge, event.clientX - box.left, 26);
        const amount = Math.min(6, Math.floor(removed / 4));
        for (let i = 0; i < amount && puffs.length < 120; i++) {
          puffs.push({
            x: event.clientX + (Math.random() - 0.5) * 30,
            y: box.bottom - Math.random() * 10,
            vx: (Math.random() - 0.5) * 60 + Math.max(-90, Math.min(90, pointer.vx * 6)),
            vy: -30 - Math.random() * 60,
            life: 1,
          });
        }
      }
    };

    let previous = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = dark ? '#FFFFFF' : '#9DB6D8';

      const visible: { ledge: Ledge; box: DOMRect }[] = [];
      for (const ledge of ledges) {
        const box = ledge.canvas.getBoundingClientRect();
        if (box.bottom > 0 && box.top < height) visible.push({ ledge, box });
      }

      flakes.forEach((flake, index) => {
        const before = flake.y;
        flake.phase += dt;
        flake.vx *= 0.96;

        // The cursor stirs nearby flakes.
        const dx = flake.x - pointer.x;
        const dy = flake.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 90) flake.vx += (dx / (distance || 1)) * (90 - distance) * 4 * dt;

        flake.x += (Math.sin(flake.phase) * flake.sway + flake.vx) * dt;
        flake.y += flake.speed * dt;

        for (const { ledge, box } of visible) {
          if (flake.x < box.left || flake.x > box.right) continue;
          const surface = box.bottom - depthAt(ledge, flake.x - box.left);
          if (before <= surface && flake.y >= surface) {
            settleFlake(ledge, flake.x - box.left, flake.radius);
            flakes[index] = spawn(false);
            return;
          }
        }

        if (flake.y > height + 8 || flake.x < -20 || flake.x > width + 20) {
          flakes[index] = spawn(false);
          return;
        }

        ctx.globalAlpha = flake.alpha;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      puffs = puffs.filter((puff) => puff.life > 0);
      for (const puff of puffs) {
        puff.vy += 160 * dt;
        puff.x += puff.vx * dt;
        puff.y += puff.vy * dt;
        puff.life -= dt * 1.3;
        ctx.globalAlpha = Math.max(0, puff.life) * 0.9;
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (const { ledge } of visible) {
        relax(ledge);
        if (ledge.dirty) drawLedge(ledge, dark);
      }
      frame = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [enabled, dark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full print:hidden"
    />
  );
}
