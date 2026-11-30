/**
 * Effect: elevation by shadow.
 *
 * A 16 × 9 field of ink squares, each lifted a different height off the
 * paper. Height shows only in the shadow: the higher the square, the longer
 * its shadow, dithered in a muted neutral and thinning toward the tip. The
 * square stays the strongest tone and its shadow a quieter one, so the two
 * read apart in either theme. One light, from the top left, so every shadow
 * falls the same way.
 */
import { createSetDitherPattern } from "/assets/set-core.js";

const COLUMNS = 16;
const ROWS = 9;
// The square's side as a share of the height: twice Spacing's square.
const SQUARE = 2 / 52;
// A shadow's length for each step of height, as a share of the square.
const REACH = 0.56;
// The direction the shadows fall, clockwise from due right.
const ANGLE = (37.5 * Math.PI) / 180;
// Each shadow in three bands, tip first: share of its length, dither level.
const BANDS = [
  [1, 4],
  [0.68, 8],
  [0.36, 12],
];

/** Repeatable noise in [0, 1) for a pair of whole numbers. */
const hash = (x, y, seed = 0) => {
  let h =
    Math.imul(x, 374761393) ^
    Math.imul(y, 668265263) ^
    Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Height of a square, 0 to 5: a ridge across the field, roughened. */
const lift = (column, row) => {
  const ridge = 0.5 + 0.5 * Math.sin(column * 0.52 - row * 0.9 + 0.6);
  return Math.round(ridge * ridge * 4.4 + hash(column, row, 7) * 0.9 - 0.2);
};

/** Adds the four edges of a square, each swept along a vector, to the path. */
const sweep = (context, x, y, size, dx, dy) => {
  const corners = [
    [x, y],
    [x + size, y],
    [x + size, y + size],
    [x, y + size],
  ];

  context.rect(x + dx, y + dy, size, size);

  for (let index = 0; index < 4; index += 1) {
    const [ax, ay] = corners[index];
    const [bx, by] = corners[(index + 1) % 4];
    // Wind every piece the same way so overlaps fill rather than cancel.
    const forward = (bx - ax) * dy - (by - ay) * dx > 0;
    const quad = forward
      ? [ax, ay, bx, by, bx + dx, by + dy, ax + dx, ay + dy]
      : [ax, ay, ax + dx, ay + dy, bx + dx, by + dy, bx, by];

    context.moveTo(quad[0], quad[1]);
    context.lineTo(quad[2], quad[3]);
    context.lineTo(quad[4], quad[5]);
    context.lineTo(quad[6], quad[7]);
    context.closePath();
  }
};

export default {
  type: "2d",

  draw({ colors, context, height, width }) {
    const size = Math.max(1, Math.round(height * SQUARE));
    const cell = Math.max(1, Math.round(width / 320));
    const reach = size * REACH;
    // The first row and column sit on the frame's top and left edges; the
    // space past the last falls to the bottom and right, with the shadows.
    const x = (column) => Math.round((column * width) / COLUMNS);
    const y = (row) => Math.round((row * height) / ROWS);

    context.fillStyle = colors.paper;
    context.fillRect(0, 0, width, height);

    for (const [share, level] of BANDS) {
      context.beginPath();

      for (let row = 0; row < ROWS; row += 1) {
        for (let column = 0; column < COLUMNS; column += 1) {
          const length = lift(column, row) * reach * share;
          sweep(
            context,
            x(column),
            y(row),
            size,
            Math.round(Math.cos(ANGLE) * length),
            Math.round(Math.sin(ANGLE) * length),
          );
        }
      }

      context.fillStyle = createSetDitherPattern(context, {
        cell,
        color: colors.muted,
        tone: level / 16,
      });
      context.fill();
    }

    context.fillStyle = colors.ink;
    for (let row = 0; row < ROWS; row += 1) {
      for (let column = 0; column < COLUMNS; column += 1) {
        context.fillRect(x(column), y(row), size, size);
      }
    }
  },
};
