/**
 * Radius: two corners of a card, at the scale of a wall.
 *
 * Two squares, each rounded the way Set rounds a box whose size it knows:
 * its shortest side times the default radius ratio. Both are so large that
 * only one corner of each fits in the frame. One comes in from the bottom
 * right, showing its top left corner; the other from the top left, showing
 * its bottom right. A band of open ground runs between them, Set's subtle
 * background.
 */
import { resolveSetString } from "/assets/set-core.js";

import { ground } from "./frame.js";

// The corners' radius, as a share of the frame's height.
const RADIUS = 0.46;
// Where each visible corner's square ends, as shares of the frame's width
// and height: the big square's top left, the other's bottom right.
const LOWER = [0.4, 0.24];
const UPPER = [0.28, 0.46];

export default {
  type: "2d",

  init({ canvas }) {
    return {
      ratio:
        Number.parseFloat(
          resolveSetString(canvas, "--set-radius-ratio-default") ?? "",
        ) || 0.074,
    };
  },

  draw({ colors, context, height, state, width }) {
    const radius = height * RADIUS;
    // The squares' side follows from the radius and the ratio: far larger
    // than the frame, so their other corners are never seen.
    const side = radius / state.ratio;

    ground(context, colors, width, height);

    context.fillStyle = colors.ink;
    context.beginPath();
    context.roundRect(width * LOWER[0], height * LOWER[1], side, side, radius);
    context.roundRect(
      width * UPPER[0] - side,
      height * UPPER[1] - side,
      side,
      side,
      radius,
    );
    context.fill();
  },
};
