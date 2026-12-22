/**
 * Separations: one picture, printed as three plates.
 *
 * How a press prints color: the picture is split into a plate for each ink,
 * each plate a screen of dots, and the three are printed one over another.
 * When they don't quite line up, each ink shows at the edges on its own.
 * The picture is a cube, drawn as early graphics drew one, its edges on the
 * 2:1 slope of the pixel grid. Each face has a tone, how many of its cells
 * are printed at all, dealt by the ordered dither, and a mix, which inks
 * share those cells: cyan alone on one face, cyan with yellow on another,
 * cyan with magenta on the third. Magenta and yellow are printed out of
 * register, a few cells off, as are the register marks at either side,
 * which are there to show it. On Set's subtle background, the frame's 16:9
 * laid out in 64 by 36 units.
 */
import { getSetBayerMatrix } from "/assets/set-core.js";

import { FRAME, ground } from "./frame.js";

// The layout's units down; the frame's 16:9 makes it 64 across.
const UNITS = 36;
// A cell, in CSS pixels at the frame's 1440.
const CELL = 6;
// The cube, in units: half its width, and its upright edges' height.
const CUBE = { half: 13, upright: 14 };
// How far out of register each plate prints, in cells.
const SHIFTS = { cyan: [0, 0], magenta: [4, 2], yellow: [-3, 4] };
// Yellow slips down and left, under the cube, where only the top's point
// would reach past the edge, as a stray cell or two: it prints within.
const WITHIN = new Set(["yellow"]);
// The faces, top, left and right: each one's share of cells printed, from
// the lit face to the one in shade, and the inks that share them, each up
// to a part of that share.
const TONES = [8 / 16, 12 / 16, 1];
const MIXES = [
  [
    ["cyan", 0.5],
    ["yellow", 1],
  ],
  [["cyan", 1]],
  [
    ["magenta", 0.5],
    ["cyan", 1],
  ],
];
// The register marks, in units: how far in from each side, the cross's
// reach and the box's half side.
const MARK = { box: 1, inset: 7, reach: 2 };

const BAYER = getSetBayerMatrix(4);

/** Which face of the cube a point is on, from its middle: 0, 1, 2 or none. */
const face = (x, y, half, upright) => {
  if (Math.abs(x) > half) return -1;
  // The top's lower edges, and so the sides' upper ones.
  const shoulder = -upright / 2 + (half - Math.abs(x)) / 2;
  if (y < shoulder) return y >= -upright - shoulder ? 0 : -1;
  if (y >= shoulder + upright) return -1;
  return x < 0 ? 1 : 2;
};

export default {
  type: "2d",

  draw({ colors, context, height, width }) {
    const cell = Math.max(1, Math.round((CELL * width) / FRAME));
    // A unit, in cells, and the grid, its middle on the frame's.
    const unit = height / UNITS / cell;
    const columns = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const middle = { x: columns / 2, y: rows / 2 };
    const half = CUBE.half * unit;
    const upright = CUBE.upright * unit;

    ground(context, colors, width, height);

    // On a dark page a printed cell is the lighter, so the tones turn about
    // and the same face stays lit.
    const tones = colors.dark ? TONES.toReversed() : TONES;

    // The cube, cell by cell. Each plate looks for the cube where it was
    // before the plate slipped, and prints the cell if the face there
    // gives it this threshold. Cyan is printed last, on top.
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const threshold = BAYER[(row % 4) * 4 + (column % 4)];
        const inside =
          face(column + 0.5 - middle.x, row + 0.5 - middle.y, half, upright) >=
          0;
        for (const ink of ["yellow", "magenta", "cyan"]) {
          if (WITHIN.has(ink) && !inside) continue;
          const [across, down] = SHIFTS[ink];
          const side = face(
            column + 0.5 - across - middle.x,
            row + 0.5 - down - middle.y,
            half,
            upright,
          );
          if (side < 0 || threshold >= tones[side]) continue;
          const share = threshold / tones[side];
          const [printed] = MIXES[side].find(([, upTo]) => share < upTo);
          if (printed !== ink) continue;
          context.fillStyle = colors[ink];
          context.fillRect(column * cell, row * cell, cell, cell);
        }
      }
    }

    // The register marks: a cross in a box, once for each plate, cyan last
    // so it lies on top.
    for (const ink of ["yellow", "magenta", "cyan"]) {
      const [across, down] = SHIFTS[ink];
      context.fillStyle = colors[ink];
      for (const inset of [MARK.inset, UNITS * (width / height) - MARK.inset]) {
        const x = Math.round(inset * unit) + across;
        const y = Math.round(middle.y) + down;
        const reach = Math.round(MARK.reach * unit);
        const box = Math.round(MARK.box * unit);
        const fill = (left, top, wide, tall) =>
          context.fillRect(left * cell, top * cell, wide * cell, tall * cell);
        fill(x - reach, y, reach * 2 + 1, 1);
        fill(x, y - reach, 1, reach * 2 + 1);
        fill(x - box, y - box, box * 2 + 1, 1);
        fill(x - box, y + box, box * 2 + 1, 1);
        fill(x - box, y - box, 1, box * 2 + 1);
        fill(x + box, y - box, 1, box * 2 + 1);
      }
    }
  },
};
