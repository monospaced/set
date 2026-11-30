/** Helpers the foundation drawings share. */

/** Repeatable noise in [0, 1) for a pair of whole numbers. */
export const hash = (x, y, seed = 0) => {
  let h =
    Math.imul(x, 374761393) ^
    Math.imul(y, 668265263) ^
    Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** A CSS cubic-bezier timing function: progress for a time in [0, 1]. */
export const cubicBezier = (x1, y1, x2, y2) => {
  const curve = (a, b, t) =>
    3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;

  return (time) => {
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
