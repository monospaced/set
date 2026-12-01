/**
 * Effect: elevation by shadow.
 *
 * One ink square, centred in the frame, lifted off the page. Its shadow is
 * Set's default elevation shadow made large: offset down and right, its blur
 * twice the offset. The soft falloff is drawn as an ordered dither in the
 * muted neutral, densest where the shadow is deepest and thinning to
 * nothing at its edge, and never quite solid, so it always reads as a
 * dither. The dither's cells count from the square's corner, so its rows and
 * columns run in line with the square's edges. On Set's subtle background.
 */
import { getSetBayerMatrix } from "/assets/set-core.js";

import { ground } from "./frame.js";

// The square's side as a share of the frame's height.
const SQUARE = 1 / 2;
// The square's side in dither cells, at most; fewer when a cell would be
// smaller than the least size below.
const CELLS = 48;
// The smallest a dither cell gets, in CSS pixels.
const LEAST = 2;
// The shadow's offset and blur as shares of the square's side: the default
// elevation shadow's own proportion, blur twice the offset.
const OFFSET = 1 / 8;
const BLUR = 2 / 8;
// The deepest the shadow goes, so it never fills solid, and the faintest
// it draws, so no lone cells stray out past its edge.
const DEPTH = 0.8;
const FAINTEST = 3 / 32;

const BAYER = getSetBayerMatrix(8);

/** The error function, to within a few parts in a hundred thousand. */
const erf = (x) => {
  const sign = Math.sign(x);
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const poly =
    t *
    (0.254829592 +
      t *
        (-0.284496736 +
          t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return sign * (1 - poly * Math.exp(-x * x));
};

/**
 * How much of a blurred span from `start` to `end` covers a point, 0 to 1:
 * the span convolved with a Gaussian of the given spread.
 */
const coverage = (at, start, end, spread) =>
  0.5 * (erf((end - at) / spread) - erf((start - at) / spread));

export default {
  type: "2d",

  draw({ colors, context, height, ratio, width }) {
    const target = height * SQUARE;
    const cell = Math.max(
      Math.round(LEAST * ratio),
      Math.round(target / CELLS),
    );
    const cells = Math.round(target / cell);
    const size = cells * cell;
    const left = Math.round((width - size) / 2);
    const top = Math.round((height - size) / 2);

    // The shadow in cells, measured from the square's corner.
    const offset = cells * OFFSET;
    // A Gaussian's spread from the blur radius, as CSS reads one.
    const spread = (cells * BLUR) / Math.SQRT2;
    const reach = Math.ceil(offset + 2 * cells * BLUR);

    ground(context, colors, width, height);
    context.fillStyle = colors.muted;

    for (let row = -reach; row < cells + reach; row += 1) {
      for (let column = -reach; column < cells + reach; column += 1) {
        // Under the square, nothing shows.
        if (row >= 0 && row < cells && column >= 0 && column < cells) {
          continue;
        }
        const tone =
          DEPTH *
          coverage(column + 0.5, offset, cells + offset, spread) *
          coverage(row + 0.5, offset, cells + offset, spread);
        const threshold =
          BAYER[(((row % 8) + 8) % 8) * 8 + (((column % 8) + 8) % 8)];
        if (tone > FAINTEST && tone > threshold) {
          context.fillRect(left + column * cell, top + row * cell, cell, cell);
        }
      }
    }

    context.fillStyle = colors.ink;
    context.fillRect(left, top, size, size);
  },
};
