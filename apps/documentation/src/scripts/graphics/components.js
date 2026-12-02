/**
 * Components: chips on a board.
 *
 * Three integrated circuits in their dual in-line packages, seen from
 * above: solid ink bodies with a notch at one end and a row of pins down
 * each long side, each lifted off the board by a dithered shadow. Cyan
 * traces join their pins, turning at right angles, and run off the board's
 * edges, ending in round pads. On Set's subtle background, the frame's 16:9
 * laid out in 64 by 36 units.
 */
import { createSetDitherPattern } from "/assets/set-core.js";

import { FRAME, ground } from "./frame.js";

// The layout's units across and down.
const UNITS = { across: 64, down: 36 };
// A pin's pitch, width and length, and a trace's width, in units.
const PIN = { length: 1.5, pitch: 3, width: 1.25 };
const TRACE = 0.75;
// A pad's radius, in units.
const PAD = 1.1;
// The shadow's offset, in units, and its dither, as Effect's.
const SHADOW = { cell: 4, offset: 1, tone: 6 / 16 };
// The layout moved left by so many units as drawn, so the open space at
// its left matches the right's.
const SHIFT = -2;

// The chips: their left and top edges, and their pins along each long
// side, in units.
const CHIPS = [
  { left: 8, pins: 8, top: 12, height: 10 },
  { left: 40, pins: 4, top: 5, height: 7 },
  { left: 37, pins: 7, top: 23, height: 8 },
];

/** A pin's centre along a chip's long side, in units. */
const pinX = (chip, index) => chip.left + PIN.pitch * (index + 0.5);

// The traces, as paths of points in units, each starting at a pin's end.
const pinTop = (chip, index) => [pinX(chip, index), chip.top - PIN.length];
const pinBottom = (chip, index) => [
  pinX(chip, index),
  chip.top + chip.height + PIN.length,
];
const [A, B, C] = CHIPS;
// None cross, or pass under a chip. The small chip's pins line up with
// the third's, so they join straight down.
const TRACES = [
  // The big chip's.
  [pinTop(A, 0), [pinX(A, 0), -2]],
  [pinTop(A, 2), [pinX(A, 2), 5], { pad: true }],
  [pinTop(A, 4), [pinX(A, 4), -2]],
  [pinTop(A, 6), [pinX(A, 6), 8], [35, 8], { pad: true }],
  [pinBottom(A, 1), [pinX(A, 1), 38]],
  [pinBottom(A, 3), [pinX(A, 3), 29], { pad: true }],
  [pinBottom(A, 5), [pinX(A, 5), 38]],
  [pinBottom(A, 7), [pinX(A, 7), 34.5], [pinX(C, 0), 34.5], pinBottom(C, 0)],
  // The small chip's, two joining the third chip's.
  [pinTop(B, 0), [pinX(B, 0), -2]],
  [pinTop(B, 2), [pinX(B, 2), -2]],
  [pinTop(B, 3), [pinX(B, 3), 1.5], [66, 1.5]],
  [pinBottom(B, 0), [pinX(B, 0), 16], [35, 16], { pad: true }],
  [pinBottom(B, 1), pinTop(C, 2)],
  [pinBottom(B, 3), pinTop(C, 4)],
  // The third chip's.
  [pinTop(C, 5), [pinX(C, 5), 17], [66, 17]],
  [pinTop(C, 6), [pinX(C, 6), 19.5], [66, 19.5]],
  [pinBottom(C, 1), [pinX(C, 1), 38]],
  [pinBottom(C, 6), [pinX(C, 6), 38]],
];

export default {
  type: "2d",

  draw({ colors, context, height, width }) {
    const unit = height / UNITS.down;
    const u = (value) => Math.round(value * unit);
    // A layout x as drawn, moved along.
    const across = (x) => x + SHIFT;
    const rect = (x, y, w, h) =>
      context.fillRect(
        u(across(x)),
        u(y),
        u(across(x + w)) - u(across(x)),
        u(y + h) - u(y),
      );

    ground(context, colors, width, height);

    // Traces first, so the chips' pins sit over their ends.
    context.fillStyle = colors.cyan;
    for (const trace of TRACES) {
      const points = trace.filter(Array.isArray);
      for (let index = 1; index < points.length; index += 1) {
        const [x1, y1] = points[index - 1];
        const [x2, y2] = points[index];
        const left = Math.min(x1, x2) - TRACE / 2;
        const top = Math.min(y1, y2) - TRACE / 2;
        rect(left, top, Math.abs(x2 - x1) + TRACE, Math.abs(y2 - y1) + TRACE);
      }
      if (trace.some((point) => point.pad)) {
        const [x, y] = points.at(-1);
        context.beginPath();
        context.arc(u(across(x)), u(y), PAD * unit, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = colors.subtle;
        context.beginPath();
        context.arc(u(across(x)), u(y), (PAD / 2.2) * unit, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = colors.cyan;
      }
    }

    // Each chip's shadow, its pins, then its body and notch.
    const shadow = createSetDitherPattern(context, {
      cell: Math.max(1, Math.round((SHADOW.cell * width) / FRAME)),
      color: colors.ink,
      tone: SHADOW.tone,
    });
    for (const chip of CHIPS) {
      const length = chip.pins * PIN.pitch;
      context.fillStyle = shadow;
      rect(
        chip.left + SHADOW.offset,
        chip.top + SHADOW.offset,
        length,
        chip.height,
      );

      context.fillStyle = colors.muted;
      for (let index = 0; index < chip.pins; index += 1) {
        const x = pinX(chip, index) - PIN.width / 2;
        rect(x, chip.top - PIN.length, PIN.width, PIN.length);
        rect(x, chip.top + chip.height, PIN.width, PIN.length);
      }

      // The notch, cut into the chip's first end, facing in.
      context.fillStyle = colors.ink;
      rect(chip.left, chip.top, length, chip.height);
      context.fillStyle = colors.subtle;
      context.beginPath();
      context.arc(
        u(across(chip.left)),
        u(chip.top + chip.height / 2),
        1.5 * unit,
        -Math.PI / 2,
        Math.PI / 2,
      );
      context.fill();
    }
  },
};
