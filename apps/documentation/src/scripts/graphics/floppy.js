/**
 * Floppy: a 5¼-inch disk, half out of its sleeve.
 *
 * The disk early personal computers kept everything on, seen flat: a square
 * ink jacket with a cyan label at its top corner, a round window on the
 * disk's hub, the small index hole beside it, and below them the slot the
 * drive's head reads through, with a relief notch at either side on the
 * jacket's edge. Through the window and the slot shows the disk itself, in
 * the muted neutral. It slides from a clear sleeve, a dither of cyan inside
 * a solid edge, as Design's set square is, which the disk shows through and
 * which has a thumb cut in its open edge. Disk and sleeve are lifted off
 * the page by a dithered shadow, as the chips and cards are. On Set's
 * subtle background, the frame's 16:9 laid out in 64 by 36 units.
 */
import { createSetDitherPattern } from "/assets/set-core.js";

import { cyanOn, FRAME, ground } from "./frame.js";

// The layout's units down; the frame's 16:9 makes it 64 across.
const UNITS = 36;
// The disk's jacket, a square, in units.
const DISK = { left: 13.65, size: 21, top: 7.5 };
// The sleeve, a little larger, its open edge at its left, and the radius
// of the thumb cut in that edge.
const SLEEVE = { cut: 2.6, left: 28.35, size: 22, top: 7 };
// The label, from the jacket's top left corner.
const LABEL = { height: 4.5, inset: 1.3, width: 9.5 };
// The hub: the jacket's window and the disk's own hole, as radii, and the
// index hole, its radius and where it sits from the hub's centre.
const HUB = { hole: 1.7, index: 0.4, indexAt: [2.6, -1.9], window: 2.6 };
// The head slot, below the hub: its top and bottom from the jacket's top,
// and its width; and the relief notches' radius and distance from it.
const SLOT = { bottom: 19.75, top: 15.55, width: 2.1 };
const NOTCH = { aside: 2.5, radius: 0.4 };
// A dither cell, in CSS pixels at the frame's 1440.
const CELL = 4;
// The shadow's offset, in units, short because a disk is thin, and its
// tone, as Effect's.
const SHADOW = { offset: 0.5, tone: 6 / 16 };
// The sleeve's dither, its share of cells in cyan, and its solid edge's
// width, both as Design's set square.
const CLEAR = { edge: 0.45, tone: 10 / 16 };

export default {
  type: "2d",

  draw({ canvas, colors, context, height, width }) {
    const unit = height / UNITS;
    const u = (value) => Math.round(value * unit);
    const cell = Math.max(1, Math.round((CELL * width) / FRAME));
    const rect = (x, y, w, h) =>
      context.fillRect(u(x), u(y), u(x + w) - u(x), u(y + h) - u(y));
    const disc = (x, y, radius) => {
      context.beginPath();
      context.arc(u(x), u(y), radius * unit, 0, Math.PI * 2);
      context.fill();
    };
    const centre = {
      x: DISK.left + DISK.size / 2,
      y: DISK.top + DISK.size / 2,
    };

    /** Traces the sleeve, its thumb cut taken out of its open edge. */
    const sleeve = (offset = 0) => {
      const left = u(SLEEVE.left + offset);
      const top = u(SLEEVE.top + offset);
      const right = u(SLEEVE.left + SLEEVE.size + offset);
      const bottom = u(SLEEVE.top + SLEEVE.size + offset);
      context.beginPath();
      context.moveTo(left, top);
      context.lineTo(right, top);
      context.lineTo(right, bottom);
      context.lineTo(left, bottom);
      context.arc(
        left,
        u(SLEEVE.top + SLEEVE.size / 2 + offset),
        SLEEVE.cut * unit,
        Math.PI / 2,
        -Math.PI / 2,
        true,
      );
      context.closePath();
    };

    ground(context, colors, width, height);

    // The shadows, under everything: the disk's, then the sleeve's.
    context.fillStyle = createSetDitherPattern(context, {
      cell,
      color: colors.ink,
      tone: SHADOW.tone,
    });
    rect(
      DISK.left + SHADOW.offset,
      DISK.top + SHADOW.offset,
      DISK.size,
      DISK.size,
    );
    sleeve(SHADOW.offset);
    context.fill();

    // The jacket, and the relief notches cut into its bottom edge.
    context.fillStyle = colors.ink;
    rect(DISK.left, DISK.top, DISK.size, DISK.size);
    context.fillStyle = colors.subtle;
    for (const side of [-1, 1]) {
      disc(centre.x + side * NOTCH.aside, DISK.top + DISK.size, NOTCH.radius);
    }

    // The disk through the jacket: the hub's window, the index hole and
    // the head slot, a rectangle with round ends. Then the disk's own hole.
    context.fillStyle = colors.muted;
    disc(centre.x, centre.y, HUB.window);
    disc(centre.x + HUB.indexAt[0], centre.y + HUB.indexAt[1], HUB.index);
    rect(
      centre.x - SLOT.width / 2,
      DISK.top + SLOT.top,
      SLOT.width,
      SLOT.bottom - SLOT.top,
    );
    disc(centre.x, DISK.top + SLOT.top, SLOT.width / 2);
    disc(centre.x, DISK.top + SLOT.bottom, SLOT.width / 2);
    context.fillStyle = colors.subtle;
    disc(centre.x, centre.y, HUB.hole);

    // The label, in the cyan that suits the ink beneath it, as Skills' cards:
    // ink is dark on a light page, so the pale cyan; light on a dark one, so
    // the brand cyan.
    context.fillStyle = cyanOn(canvas, colors, !colors.dark);
    rect(
      DISK.left + LABEL.inset,
      DISK.top + LABEL.inset,
      LABEL.width,
      LABEL.height,
    );

    // The sleeve, over the disk's end: a dithered body and a solid edge, in
    // the cyan that suits the page, as Design's square.
    const cyan = cyanOn(canvas, colors, colors.dark);
    context.fillStyle = createSetDitherPattern(context, {
      cell,
      color: cyan,
      tone: CLEAR.tone,
    });
    sleeve();
    context.fill();
    context.strokeStyle = cyan;
    context.lineWidth = CLEAR.edge * unit;
    context.lineJoin = "miter";
    sleeve();
    context.stroke();
  },
};
