/**
 * The clock for a graphic that moves in steps: one frame per period, such as
 * a `--set-motion-frame-*` token, counted from a designed still at frame 0.
 */
import { resolveSetMotion, watchSetMotion } from "./motion.js";

export interface SetFramesOptions {
  /** Called when the frame changes: draw frame `frame` here. */
  onFrame: (frame: number) => void;
  /** Milliseconds per frame, e.g. from `resolveSetTime`. */
  period: number;
}

/**
 * Steps a graphic through its frames, calling back only when the frame
 * changes, so a slow frame rate costs a redraw per frame, not per display
 * refresh.
 *
 * Frame 0 is the designed still: draw it yourself before the clock starts.
 * The clock runs only while the element is on screen, the page is visible
 * and motion is allowed. A pause resumes where it stopped. Under reduced
 * motion, or with motion switched off, it returns to frame 0 and holds there.
 *
 * @param element - The element whose visibility gates the clock.
 * @param options - The period and frame callback.
 * @returns A function that stops the clock for good.
 */
export function runSetFrames(
  element: Element,
  { onFrame, period }: SetFramesOptions,
): () => void {
  const document = element.ownerDocument;
  const view = document.defaultView;
  if (!view || !(period > 0)) return () => {};

  let frame = 0;
  let motion = resolveSetMotion(element);
  let onScreen = false;
  let request = 0;
  let start: number | undefined;

  const tick = (now: number): void => {
    // Counted from frame 0, so a pause picks up from the frame it held.
    start ??= now - frame * period;
    const next = Math.floor((now - start) / period);
    if (next !== frame) {
      frame = next;
      onFrame(frame);
    }
    request = view.requestAnimationFrame(tick);
  };

  const update = (): void => {
    if (onScreen && !document.hidden && motion) {
      request ||= view.requestAnimationFrame(tick);
      return;
    }

    view.cancelAnimationFrame(request);
    request = 0;
    start = undefined;
    if (!motion && frame !== 0) {
      frame = 0;
      onFrame(frame);
    }
  };

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? false;
    update();
  });
  observer.observe(element);
  document.addEventListener("visibilitychange", update);
  const stopWatching = watchSetMotion(element, (next) => {
    motion = next;
    update();
  });

  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", update);
    stopWatching();
    view.cancelAnimationFrame(request);
    request = 0;
  };
}
