/**
 * Motion: a spacing chart, in steps.
 *
 * A field of cells with a dot in each. On every row a block steps slowly
 * across the frame and back on Set's ease-in-out curve, redrawn at the slow
 * frame period. Each cell it lands on keeps a block that shrinks a step
 * every frame, its size its tone, so the trail is dense where the move is
 * slow and open where it leaps. Each row runs behind the one above, so the
 * leading blocks draw the curve itself down the frame.
 */
import { resolveSetString, resolveSetTime } from "/assets/set-core.js";

import { cubicBezier } from "./shared.js";

const COLUMNS = 32;
const ROWS = 18;
// Frames a block lasts where it lands, the frame it lands included.
const TRAIL = 8;
// Frames each row runs behind the row above.
const LAG = 2;
// Long ambient durations in one crossing.
const CROSSING = 2;
// The full block's side as a share of the height: Spacing's square.
const BLOCK = 1 / 52;
// How much of a cell the resting dot spans.
const DOT = 0.14;

export default {
  type: "2d",

  init({ canvas }) {
    const curve = resolveSetString(canvas, "--set-motion-easing-ease-in-out")
      ?.match(/-?[\d.]+/g)
      ?.map(Number);
    const period =
      resolveSetTime(canvas, "--set-motion-frame-slow") || 1000 / 6;
    // One way across, in frames.
    const crossing = Math.max(
      2,
      Math.round(
        (CROSSING *
          (resolveSetTime(canvas, "--set-motion-duration-5000") || 5000)) /
          period,
      ),
    );

    return {
      crossing,
      ease: curve?.length === 4 ? cubicBezier(...curve) : (time) => time,
      // The still: the middle row halfway across, so the curve is whole.
      offset: Math.round(crossing / 2 + ((ROWS - 1) / 2) * LAG),
      period,
    };
  },

  period: ({ state }) => state.period,

  draw({ colors, context, frame, height, state, width }) {
    const { crossing, ease, offset } = state;
    // The full block keeps Spacing's size, and the outer ones sit on the
    // frame's four edges: each cell is where a full block would stand.
    const block = Math.max(1, Math.round(height * BLOCK));
    const x = (at) => Math.round((at * (width - block)) / (COLUMNS - 1));
    const y = (row) => Math.round((row * (height - block)) / (ROWS - 1));
    const pitch = Math.min(
      (width - block) / (COLUMNS - 1),
      (height - block) / (ROWS - 1),
    );

    // Smaller sides keep the block's parity, so they centre in it on whole
    // pixels.
    const side = (pixels) =>
      Math.min(
        block,
        block - 2 * Math.round((block - Math.max(1, pixels)) / 2),
      );
    const dot = side(pitch * DOT);
    // Area falls by an even step each frame, from the block to the dot.
    const sizes = Array.from({ length: TRAIL }, (_, age) =>
      age === 0
        ? block
        : side(
            Math.sqrt(dot ** 2 + (block ** 2 - dot ** 2) * (1 - age / TRAIL)),
          ),
    );

    // The column a row's block stands on at a frame: there and back again.
    const column = (row, at) => {
      const loop = crossing * 2;
      const time =
        ((((at - row * LAG + offset) % loop) + loop) % loop) / crossing;
      const progress = ease(time < 1 ? time : 2 - time);
      return Math.round(progress * (COLUMNS - 1));
    };

    context.fillStyle = colors.paper;
    context.fillRect(0, 0, width, height);
    context.fillStyle = colors.ink;

    const ages = new Array(COLUMNS);
    for (let row = 0; row < ROWS; row += 1) {
      ages.fill(TRAIL);
      // Oldest first, so the newest landing on a cell wins.
      for (let age = TRAIL - 1; age >= 0; age -= 1) {
        ages[column(row, frame - age)] = age;
      }

      for (let at = 0; at < COLUMNS; at += 1) {
        const size = ages[at] < TRAIL ? sizes[ages[at]] : dot;
        const inset = (block - size) / 2;
        context.fillRect(x(at) + inset, y(row) + inset, size, size);
      }
    }
  },
};
