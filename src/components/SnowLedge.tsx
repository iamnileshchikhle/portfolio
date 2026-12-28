import React, { useEffect, useRef } from 'react';
import { LEDGE_HEIGHT, ledges, resizeLedge, type Ledge } from '../utils/snowLedges';

/**
 * Drop inside any `relative` element (without overflow-hidden) and snow will
 * collect along its top edge.
 */
export function SnowLedge({ name }: { name?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ledge: Ledge = { canvas, name, heights: new Float32Array(2), width: 0, dirty: true };
    const measure = () => {
      const width = canvas.clientWidth;
      if (width > 0 && width !== ledge.width) resizeLedge(ledge, width, 0.7);
    };
    measure();
    ledges.add(ledge);

    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      ledges.delete(ledge);
    };
  }, [name]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 z-10 w-full"
      style={{ height: LEDGE_HEIGHT, top: 2 - LEDGE_HEIGHT }}
    />
  );
}
