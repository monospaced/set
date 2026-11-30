/**
 * Ordered dither for canvas: tone as a pattern of whole square cells, the
 * third layer after the Dither component and the dither tokens.
 *
 * Draw it on a canvas whose pixel buffer matches the device pixels it covers
 * (see `sizeSetCanvas`), with cells a whole number of those pixels. Then no
 * cell is ever split or resampled, at any size or pixel ratio, without
 * `image-rendering: pixelated`, which only hides an upscale and leaves cells
 * uneven at fractional ratios.
 */

/** The side of a Bayer matrix: 2, 4 or 8, for 4, 16 or 64 tones. */
export type SetBayerSize = 2 | 4 | 8;

/** A 2D context that can make patterns: on screen or offscreen. */
export type SetDitherContext =
  CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export interface SetDitherOptions {
  /** The side of each cell, in canvas pixels. A whole number. @default 1 */
  cell?: number;
  /** The fill of the cells that are on; the rest stay clear. */
  color: string;
  /** The Bayer matrix's side. @default 4 */
  size?: SetBayerSize;
  /** Share of cells on, from 0 (none) to 1 (all). */
  tone: number;
}

// The 2 × 2 matrix, which also orders the quadrants of every larger one.
const BAYER_2 = [0, 2, 3, 1];

const orders = new Map<SetBayerSize, number[]>([[2, BAYER_2]]);

/** The order in which a tile's cells switch on, row by row. */
const bayerOrders = (size: SetBayerSize): number[] => {
  const known = orders.get(size);
  if (known) return known;

  // Each doubling tiles the half-size matrix four times, its quadrants
  // offset in the 2 × 2 matrix's own order.
  const half = (size / 2) as SetBayerSize;
  const inner = bayerOrders(half);
  const result: number[] = [];
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const order = inner[(row % half) * half + (column % half)] ?? 0;
      const quadrant = (row >= half ? 2 : 0) + (column >= half ? 1 : 0);
      result.push(4 * order + (BAYER_2[quadrant] ?? 0));
    }
  }
  orders.set(size, result);
  return result;
};

/**
 * A Bayer matrix as thresholds from 0 to 1, row by row: a cell is on where
 * the tone is above its threshold. Tones nest, so a denser tone keeps every
 * cell a sparser one has.
 *
 * @param size - The matrix's side. @default 4
 */
export function getSetBayerMatrix(size: SetBayerSize = 4): number[] {
  const area = size * size;
  return bayerOrders(size).map((order) => (order + 0.5) / area);
}

/**
 * The cells of one tile that a tone switches on, as `[column, row]` pairs:
 * for drawing a dither cell by cell, such as into pixel art.
 *
 * @param tone - Share of cells on, from 0 to 1.
 * @param size - The matrix's side. @default 4
 */
export function getSetDitherCells(
  tone: number,
  size: SetBayerSize = 4,
): Array<[number, number]> {
  return getSetBayerMatrix(size).flatMap((threshold, index) =>
    tone > threshold
      ? [[index % size, Math.floor(index / size)] as [number, number]]
      : [],
  );
}

/**
 * A repeating dither tile as a canvas pattern, `size` × `size` cells.
 *
 * The pattern repeats from the canvas origin. To line a dither up with a
 * shape, so its edges don't cut a cell, use `fillSetDither`, or move the
 * pattern with its `setTransform`.
 *
 * @param context - The context the pattern is for.
 * @param options - Tone, color, cell size and matrix size.
 * @returns The pattern, or null if the context can't make one.
 */
export function createSetDitherPattern(
  context: SetDitherContext,
  { cell = 1, color, size = 4, tone }: SetDitherOptions,
): CanvasPattern | null {
  const side = Math.max(1, Math.round(cell));
  const tile = new OffscreenCanvas(side * size, side * size);
  const tileContext = tile.getContext("2d");
  if (!tileContext) return null;

  tileContext.fillStyle = color;
  for (const [column, row] of getSetDitherCells(tone, size)) {
    tileContext.fillRect(column * side, row * side, side, side);
  }
  return context.createPattern(tile, "repeat");
}

/**
 * Fills a rectangle with a dither, its tiles counted from the rectangle's
 * own corner (or `origin`), so the pattern sits the same way in every shape.
 *
 * @param context - The context to draw on.
 * @param x - The rectangle's left edge, in canvas pixels.
 * @param y - The rectangle's top edge.
 * @param width - The rectangle's width.
 * @param height - The rectangle's height.
 * @param options - Tone, color, cell and matrix size, and an optional
 *   `origin` to count the tiles from instead of the corner.
 */
export function fillSetDither(
  context: SetDitherContext,
  x: number,
  y: number,
  width: number,
  height: number,
  options: SetDitherOptions & { origin?: [number, number] },
): void {
  const pattern = createSetDitherPattern(context, options);
  if (!pattern) return;

  const [originX, originY] = options.origin ?? [x, y];
  pattern.setTransform(new DOMMatrix([1, 0, 0, 1, originX, originY]));
  context.save();
  context.fillStyle = pattern;
  context.fillRect(x, y, width, height);
  context.restore();
}
