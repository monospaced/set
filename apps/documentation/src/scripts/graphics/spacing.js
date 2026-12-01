/**
 * Spacing: one scale, once each way.
 *
 * One square, repeated on a straight grid, never resized and never moved off
 * its row or column. Only the space between changes. From the frame's edge
 * to its centre line, each gap is the next step up a spacing scale, every
 * step used once: the horizontal scale between columns, the vertical scale
 * between rows, the largest step straddling the centre. The outermost
 * squares sit one square in from the frame's edge, a margin of the
 * picture's own unit, on Set's subtle background.
 */
import { resolveSetLength } from "/assets/set-core.js";

import { ground } from "./frame.js";

// The steps of each scale, smallest first.
const COLUMNS = [
  400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600,
];
const ROWS = [
  775, 800, 900, 950, 1000, 1100, 1200, 1250, 1300, 1400, 1500, 1600,
];
// The square's side, at most, as a share of the height.
const SQUARE = 1 / 52;

/** A scale's steps in rem, read from the tokens, skipping any not there. */
const read = (canvas, axis, steps) =>
  steps
    .map((step) =>
      resolveSetLength(canvas, `--set-spacing-${axis}-${step}`, "rem"),
    )
    .filter((size) => size > 0);

/**
 * The gaps along one axis in device pixels, outermost first, with the centre
 * gap last. One scale factor turns rem into pixels, found so the squares and
 * gaps fill the length exactly; any pixel left over goes to the centre gap.
 * Each gap is at least a pixel wider than the one before it, so no two steps
 * ever land on the same width. Undefined if the squares are too big to fit.
 */
const fit = (steps, size, length) => {
  const outer = steps.slice(0, -1);
  const gaps = (scale) => {
    const result = [];
    for (const step of outer) {
      result.push(Math.max(Math.round(step * scale), (result.at(-1) ?? 0) + 1));
    }
    return result;
  };
  const centre = (side) =>
    length -
    2 * (side.reduce((sum, gap) => sum + gap, 0) + steps.length * size);

  let low = 0;
  let high = length;
  for (let index = 0; index < 48; index += 1) {
    const middle = (low + high) / 2;
    if (centre(gaps(middle)) > steps.at(-1) * middle) low = middle;
    else high = middle;
  }

  const side = gaps(low);
  const middle = centre(side);
  return middle > (side.at(-1) ?? 0) ? [...side, middle] : undefined;
};

/** Where each square starts along one axis, from the margin inward. */
const starts = (gaps, size) => {
  const result = [0];
  for (const gap of gaps.slice(0, -1)) result.push(result.at(-1) + size + gap);
  return result;
};

export default {
  type: "2d",

  init({ canvas }) {
    return {
      columns: read(canvas, "horizontal", COLUMNS),
      rows: read(canvas, "vertical", ROWS),
    };
  },

  draw({ colors, context, height, state, width }) {
    // The largest square, up to the share of the height, both axes can hold
    // inside a margin of one square all round.
    let size = Math.max(1, Math.round(height * SQUARE));
    const layout = () => [
      fit(state.columns, size, width - 2 * size),
      fit(state.rows, size, height - 2 * size),
    ];
    let [columns, rows] = layout();
    while (size > 1 && !(columns && rows)) {
      size -= 1;
      [columns, rows] = layout();
    }

    ground(context, colors, width, height);
    if (!(columns && rows)) return;
    context.fillStyle = colors.ink;

    // One quadrant, each square drawn four times, mirrored to the pixel.
    for (const start of starts(rows, size)) {
      const top = size + start;
      const bottom = height - top - size;
      for (const across of starts(columns, size)) {
        const left = size + across;
        const right = width - left - size;
        context.fillRect(left, top, size, size);
        context.fillRect(right, top, size, size);
        context.fillRect(left, bottom, size, size);
        context.fillRect(right, bottom, size, size);
      }
    }
  },
};
