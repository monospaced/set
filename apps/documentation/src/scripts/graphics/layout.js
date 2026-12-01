/**
 * Layout: a composition on twelve columns.
 *
 * Set's twelve columns, crossed by eight rows, make a grid of faint cells
 * with Grid's gap, running to the frame's edges. Planes sit on that grid
 * and fill it edge to edge: one large field of ink, and around it smaller
 * planes in dithered tones from near paper to near ink. The planes left
 * open let the cells show through, and every gutter between planes is open
 * ground, Set's subtle background.
 */
import { createSetDitherPattern, getSetDitherCells } from "/assets/set-core.js";

import { FRAME, ground } from "./frame.js";

const COLUMNS = 12;
const ROWS = 8;

// Grid's gap at 1440, between columns and between rows.
const GAP = 24;
// The guides' own dither level: the faintest tone in the picture.
const GUIDE = 2;

// Each plane as column, row, columns spanned, rows spanned, and its tone as
// a dither level: 0 leaves it open, 16 is solid ink.
const PLANES = [
  [0, 0, 2, 3, 0],
  [2, 0, 3, 2, 12],
  [5, 0, 7, 5, 16],
  [2, 2, 3, 3, 6],
  [0, 3, 2, 4, 0],
  [0, 7, 2, 1, 16],
  [2, 5, 2, 3, 9],
  [4, 5, 4, 1, 0],
  [4, 6, 4, 2, 4],
  [8, 5, 2, 3, 13],
  [10, 5, 2, 1, 16],
  [10, 6, 2, 2, 0],
];

/**
 * One axis of a dithered rectangle: a run of whole lines of dots, centred in
 * the rectangle, and where the pattern's tile starts. The tile's four lines
 * hold different numbers of dots, so the run starts and ends on lines that
 * hold the same number, and the two edges read alike. Best of all is a run
 * that reads the same from either end, line for line, so a dense line sits
 * as far from one edge as from the other. Then the longest that fits, then
 * the one with its dense lines nearest the edges.
 */
const whole = (position, length, cell, weights) => {
  const count = Math.floor(length / cell);
  const weight = (line) => weights[line % 4];
  // The pattern repeats every four lines, so four pairs settle it.
  const mirrored = (first, lines) => {
    for (let index = 0; index < 4 && index < lines / 2; index += 1) {
      if (weight(first + index) !== weight(first + lines - 1 - index)) {
        return false;
      }
    }
    return true;
  };
  const rank = ({ first, lines }) => [
    mirrored(first, lines) ? 1 : 0,
    lines,
    // Then the denser lines nearest the edge, line by line inward.
    ...[0, 1, 2, 3].map((index) => weight(first + index)),
  ];
  const better = (a, b) => {
    const [x, y] = [rank(a), rank(b)];
    const index = x.findIndex((value, at) => value !== y[at]);
    return index >= 0 && x[index] > y[index];
  };
  let best;

  for (let first = 0; first < 4; first += 1) {
    if (weights[first] === 0) continue;
    for (let lines = count; lines > 0 && lines > count - 4; lines -= 1) {
      if (weight(first + lines - 1) !== weights[first]) continue;
      const run = { first, lines };
      if (!best || better(run, best)) best = run;
    }
  }

  const lines = best?.lines ?? 0;
  const start = position + Math.floor((length - lines * cell) / 2);
  return {
    length: lines * cell,
    origin: start - (best?.first ?? 0) * cell,
    start,
  };
};

export default {
  type: "2d",

  draw({ colors, context, height, width }) {
    const gap = Math.max(2, Math.round((GAP * width) / FRAME));
    const column = (width - gap * (COLUMNS - 1)) / COLUMNS;
    const row = (height - gap * (ROWS - 1)) / ROWS;
    const cell = Math.max(1, Math.round(width / 320));
    const patterns = new Map();

    /** A span of the grid in device pixels: its start and its length. */
    const span = (index, count, size) => {
      const start = Math.round(index * (size + gap));
      return [start, Math.round((index + count) * (size + gap) - gap) - start];
    };

    /**
     * Fills a rectangle with a tone. A dither is drawn in whole dots only,
     * centred on both axes, with matching edges: no slivers, and no
     * rectangle offset.
     */
    const fill = ([x, planeWidth], [y, planeHeight], level) => {
      if (level >= 16) {
        context.fillStyle = colors.ink;
        context.fillRect(x, y, planeWidth, planeHeight);
        return;
      }

      if (!patterns.has(level)) {
        // How many dots each of the tile's columns and rows holds.
        const columns = [0, 0, 0, 0];
        const rows = [0, 0, 0, 0];
        const tone = level / 16;
        for (const [across, down] of getSetDitherCells(tone)) {
          columns[across] += 1;
          rows[down] += 1;
        }
        patterns.set(level, {
          columns,
          pattern: createSetDitherPattern(context, {
            cell,
            color: colors.ink,
            tone,
          }),
          rows,
        });
      }
      const { columns, pattern, rows } = patterns.get(level);

      const across = whole(x, planeWidth, cell, columns);
      const down = whole(y, planeHeight, cell, rows);
      pattern.setTransform(
        new DOMMatrix().translate(across.origin, down.origin),
      );
      context.fillStyle = pattern;
      context.fillRect(across.start, down.start, across.length, down.length);
    };

    ground(context, colors, width, height);

    // The guides are the grid's cells, so every gutter stays open ground,
    // the rows' as well as the columns'.
    for (let atRow = 0; atRow < ROWS; atRow += 1) {
      for (let atColumn = 0; atColumn < COLUMNS; atColumn += 1) {
        fill(span(atColumn, 1, column), span(atRow, 1, row), GUIDE);
      }
    }

    for (const [atColumn, atRow, columns, rows, level] of PLANES) {
      if (level === 0) continue;

      const across = span(atColumn, columns, column);
      const down = span(atRow, rows, row);

      // Every plane sits on the ground, so the guides never tint a dither.
      context.fillStyle = colors.subtle;
      context.fillRect(across[0], down[0], across[1], down[1]);
      fill(across, down, level);
    }
  },
};
