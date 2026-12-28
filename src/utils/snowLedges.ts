/**
 * Shared registry between <SnowLedge /> (the strips snow settles on) and
 * <SnowScene /> (the falling flakes). It lives outside React state because it
 * changes every animation frame.
 */
export interface Ledge {
  canvas: HTMLCanvasElement;
  name?: string;
  /** Snow depth in px for each column across the ledge. */
  heights: Float32Array;
  width: number;
  dirty: boolean;
}

export const COLUMN_WIDTH = 3;
export const LEDGE_HEIGHT = 22;
const MAX_DEPTH = 14;

export const ledges = new Set<Ledge>();

/** Snow tapers off towards the rounded corners and is slightly uneven. */
const maxDepthAt = (x: number, width: number): number => {
  const edge = Math.min(x, width - x);
  const taper = Math.min(1, Math.max(0, (edge - 5) / 30));
  const drift = 0.78 + 0.14 * Math.sin(x / 47) + 0.08 * Math.sin(x / 19 + 1.3);
  return MAX_DEPTH * Math.sqrt(taper) * drift;
};

export const resizeLedge = (ledge: Ledge, width: number, fill: number): void => {
  ledge.width = width;
  ledge.heights = new Float32Array(Math.max(2, Math.ceil(width / COLUMN_WIDTH) + 1));
  for (let i = 0; i < ledge.heights.length; i++) {
    ledge.heights[i] = maxDepthAt(i * COLUMN_WIDTH, width) * fill;
  }
  ledge.dirty = true;
};

export const depthAt = (ledge: Ledge, x: number): number =>
  ledge.heights[Math.round(x / COLUMN_WIDTH)] ?? 0;

/** Add one landed flake as a small soft mound. */
export const settleFlake = (ledge: Ledge, x: number, radius: number): void => {
  const centre = Math.round(x / COLUMN_WIDTH);
  const reach = 6;
  for (let i = centre - reach; i <= centre + reach; i++) {
    if (i < 0 || i >= ledge.heights.length) continue;
    const falloff = Math.exp(-((i - centre) ** 2) / 12);
    const cap = maxDepthAt(i * COLUMN_WIDTH, ledge.width);
    ledge.heights[i] = Math.min(cap, ledge.heights[i] + radius * 0.55 * falloff);
  }
  ledge.dirty = true;
};

/** Brush snow away around x. Returns how much came off, to size the puff. */
export const brushLedge = (ledge: Ledge, x: number, reachPx: number): number => {
  const centre = x / COLUMN_WIDTH;
  const reach = reachPx / COLUMN_WIDTH;
  let removed = 0;
  const from = Math.max(0, Math.floor(centre - reach));
  const to = Math.min(ledge.heights.length - 1, Math.ceil(centre + reach));
  for (let i = from; i <= to; i++) {
    const strength = 1 - Math.min(1, Math.abs(i - centre) / reach);
    const loss = ledge.heights[i] * strength * 0.6;
    ledge.heights[i] -= loss;
    removed += loss;
  }
  if (removed > 0.5) ledge.dirty = true;
  return removed;
};

/** Knock a little snow off a named ledge, e.g. on each keystroke in the search bar. */
export const shakeLedge = (name: string): void => {
  for (const ledge of ledges) {
    if (ledge.name !== name) continue;
    for (let i = 0; i < ledge.heights.length; i++) ledge.heights[i] *= 0.9;
    ledge.dirty = true;
  }
};
