/**
 * Canvas sizing at device resolution: one canvas pixel to one device pixel,
 * so pixel graphics and dithers stay crisp at any size and pixel ratio.
 */

export interface SetCanvasSize {
  /** The pixel buffer's height. */
  height: number;
  /** Canvas pixels per CSS pixel: the device pixel ratio, or less past `maxWidth`. */
  ratio: number;
  /** The pixel buffer's width. */
  width: number;
}

export interface SetCanvasSizeOptions {
  /**
   * Width over height. Sets the buffer's height from its width, so the
   * picture keeps an exact ratio; without it, the height is measured too.
   */
  aspectRatio?: number;
  /**
   * The widest buffer to draw, in pixels. Past it the ratio drops to a whole
   * number of canvas pixels per CSS pixel (never below 1), so cells stay
   * whole. @default 4096
   */
  maxWidth?: number;
  /** Called after the buffer is resized: redraw here. */
  onResize: (size: SetCanvasSize) => void;
}

/**
 * Sizes a canvas's pixel buffer to the device pixels it covers, now and
 * whenever its box or the pixel ratio changes, and calls back to redraw.
 *
 * At the display's own ratio it uses the exact device-pixel size the browser
 * reports, so no canvas pixel straddles two device pixels. Style the canvas's
 * box with CSS; this sets only `width` and `height`, its pixel buffer.
 *
 * @param canvas - The canvas to size.
 * @param options - The aspect ratio, maximum width and resize callback.
 * @returns A function that stops sizing.
 */
export function sizeSetCanvas(
  canvas: HTMLCanvasElement,
  { aspectRatio, maxWidth = 4096, onResize }: SetCanvasSizeOptions,
): () => void {
  const view = canvas.ownerDocument.defaultView;
  // The buffer may already be the right size, copied with a cloned canvas or
  // set in markup, but nothing has been drawn in it yet.
  let sized = false;

  const resize = (device?: { blockSize: number; inlineSize: number }): void => {
    const cssWidth = canvas.clientWidth;
    const cssHeight = canvas.clientHeight;
    if (cssWidth === 0) return;

    const density = view?.devicePixelRatio || 1;
    let ratio = density;
    if (cssWidth * ratio > maxWidth) {
      ratio = Math.max(1, Math.floor(maxWidth / cssWidth));
    }

    // The observer's device-pixel size is exact; use it at the display's
    // own density so every canvas pixel is one device pixel.
    const exact = ratio === density ? device : undefined;
    const width = exact?.inlineSize ?? Math.round(cssWidth * ratio);
    const height = aspectRatio
      ? Math.round(width / aspectRatio)
      : (exact?.blockSize ?? Math.round(cssHeight * ratio));
    if (sized && width === canvas.width && height === canvas.height) return;

    sized = true;
    canvas.width = width;
    canvas.height = height;
    onResize({ height, ratio: width / cssWidth, width });
  };

  const observer = new ResizeObserver(([entry]) => {
    resize(entry?.devicePixelContentBoxSize?.[0]);
  });
  observer.observe(canvas);
  resize();

  return () => {
    observer.disconnect();
  };
}
