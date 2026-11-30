/**
 * CSS timing functions as progress functions, for `resolveSetEasing`: the
 * computed value of `transition-timing-function` in, `(time) => progress`
 * out, over 0 to 1.
 */

/** Progress for a time, both from 0 to 1. */
export type SetEasing = (time: number) => number;

const KEYWORDS: Record<string, [number, number, number, number]> = {
  ease: [0.25, 0.1, 0.25, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
  "ease-out": [0, 0, 0.58, 1],
};

const STEP_KEYWORDS: Record<string, string> = {
  "step-end": "steps(1, end)",
  "step-start": "steps(1, start)",
};

/** A cubic Bézier from (0, 0) to (1, 1) through two control points. */
const cubicBezier = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): SetEasing => {
  const curve = (a: number, b: number, t: number): number =>
    3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;

  return (time) => {
    if (time <= 0) return 0;
    if (time >= 1) return 1;
    // x rises with t, so halving the interval finds the t for a time.
    let low = 0;
    let high = 1;
    for (let step = 0; step < 24; step += 1) {
      const middle = (low + high) / 2;
      if (curve(x1, x2, middle) < time) low = middle;
      else high = middle;
    }
    return curve(y1, y2, (low + high) / 2);
  };
};

/** A step function, as `steps(count, position)` defines it. */
const steps = (count: number, position: string): SetEasing => {
  const jumps =
    position === "jump-both"
      ? count + 1
      : position === "jump-none"
        ? count - 1
        : count;
  const early = ["jump-start", "start", "jump-both"].includes(position);

  return (time) => {
    if (time <= 0) return early ? 1 / jumps : 0;
    if (time >= 1) return 1;
    const step = Math.floor(time * count) + (early ? 1 : 0);
    return Math.min(1, step / jumps);
  };
};

/**
 * A progress function for a computed timing function, or undefined for one
 * it can't follow, such as `linear()` with stops.
 */
export const easingFrom = (value: string): SetEasing | undefined => {
  const text = STEP_KEYWORDS[value] ?? value;
  if (text === "linear") return (time) => Math.min(1, Math.max(0, time));

  const keyword = KEYWORDS[text];
  if (keyword) return cubicBezier(...keyword);

  const bezier = /^cubic-bezier\(([^)]+)\)$/.exec(text);
  if (bezier) {
    const points = (bezier[1] ?? "").split(",").map(Number);
    const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = points;
    return points.length === 4 && points.every(Number.isFinite)
      ? cubicBezier(x1, y1, x2, y2)
      : undefined;
  }

  const stepped = /^steps\((\d+)(?:,\s*([a-z-]+))?\)$/.exec(text);
  if (stepped) {
    const count = Number(stepped[1]);
    const position = stepped[2] ?? "end";
    return count > (position === "jump-none" ? 1 : 0)
      ? steps(count, position)
      : undefined;
  }

  return undefined;
};
