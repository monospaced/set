/**
 * Design: a set square on the drawing board.
 *
 * The draughtsman's triangle, the tool graphic design grew up with and the
 * brand's name besides: a 45° set square with a triangular cut-out,
 * standing on an ink ruler that runs across the frame, ticked along its top
 * edge. The square is translucent cyan, an ordered dither inside a solid
 * edge, so the faint pencil lines already on the sheet show through it; a
 * fresh one runs along its long edge, the one being drawn. Each object is lifted
 * by a dithered shadow, as the chips and cards are. On Set's subtle
 * background, the frame's 16:9 laid out in 64 by 36 units.
 *
 * The cyan is the brand cyan on a light page, and the light theme's pale
 * supporting cyan on a dark one, as Built's back sheet.
 */
import { createSetDitherPattern } from "/assets/set-core.js";

import { FRAME, ground, inTheme } from "./frame.js";

// The layout's units down.
const DOWN = 36;
// The ruler: its top edge and depth, running off both sides, and its
// ticks, every unit and longer every fifth.
const RULER = { depth: 3, top: 26 };
const TICK = { long: 1.3, short: 0.65, width: 0.3 };
// The set square: its right angle, standing on the ruler, its legs, the
// cut-out's inset from its edges, and its solid edge's width.
const SQUARE = { edge: 0.45, inset: 3, leg: 18, x: 24 };
// The pencil lines on the sheet, faint in the muted neutral: their width,
// and each from point to point.
const PENCIL = 0.3;
// The fresh line runs along the square's long edge, just outside it where
// a pencil would, from a little past the apex down to the ruler.
const GAP = 0.7;
const apex = [SQUARE.x, RULER.top - SQUARE.leg];
const outside = GAP / Math.SQRT2;
const LINES = [
  // Already drawn, passing under the square.
  [
    [14, 14],
    [50, 14],
  ],
  [
    [31, 5],
    [31, RULER.top],
  ],
  // The fresh one.
  [
    [apex[0] - 2.5 + outside, apex[1] - 2.5 - outside],
    [apex[0] + SQUARE.leg + outside * 2, RULER.top],
  ],
];
// The dithers, at the frame's 1440: the square's, and the shadow's, as
// Effect's.
const DITHER = { cell: 4, tone: 10 / 16 };
const SHADOW = { offset: 0.9, tone: 6 / 16 };

export default {
  type: "2d",

  draw({ canvas, colors, context, height, width }) {
    const unit = height / DOWN;
    const u = (value) => Math.round(value * unit);
    const cell = Math.max(1, Math.round((DITHER.cell * width) / FRAME));
    const cyan = colors.dark
      ? (inTheme(canvas, "light", "--set-color-brand-support") ?? colors.cyan)
      : colors.cyan;
    const shadow = createSetDitherPattern(context, {
      cell,
      color: colors.ink,
      tone: SHADOW.tone,
    });

    // The square's outer and inner triangles, each from its right angle.
    const { inset, leg, x } = SQUARE;
    const base = RULER.top;
    const inner = leg - inset * (2 + Math.SQRT2);
    const triangles = (dx = 0, dy = 0) => [
      [
        [x + dx, base + dy],
        [x + leg + dx, base + dy],
        [x + dx, base - leg + dy],
      ],
      [
        [x + inset + dx, base - inset + dy],
        [x + inset + inner + dx, base - inset + dy],
        [x + inset + dx, base - inset - inner + dy],
      ],
    ];
    /** The square as one path, its cut-out left open. */
    const square = (dx, dy) => {
      context.beginPath();
      for (const points of triangles(dx, dy)) {
        points.forEach(([px, py], index) =>
          index === 0
            ? context.moveTo(u(px), u(py))
            : context.lineTo(u(px), u(py)),
        );
        context.closePath();
      }
    };

    ground(context, colors, width, height);

    // The pencil lines, under everything.
    context.strokeStyle = colors.muted;
    context.lineWidth = PENCIL * unit;
    for (const [[x1, y1], [x2, y2]] of LINES) {
      context.beginPath();
      context.moveTo(u(x1), u(y1));
      context.lineTo(u(x2), u(y2));
      context.stroke();
    }

    // The ruler's shadow and body, then its ticks cut into its top edge.
    const across = Math.ceil(width / unit) + 2;
    context.fillStyle = shadow;
    context.fillRect(0, u(RULER.top + SHADOW.offset), width, u(RULER.depth));
    context.fillStyle = colors.ink;
    context.fillRect(0, u(RULER.top), width, u(RULER.depth));
    context.fillStyle = colors.subtle;
    for (let tick = 0; tick < across; tick += 1) {
      const length = tick % 5 === 0 ? TICK.long : TICK.short;
      context.fillRect(
        u(tick - TICK.width / 2),
        u(RULER.top),
        Math.max(1, u(TICK.width)),
        u(length),
      );
    }

    // The square's shadow, its dithered body, then its solid edge.
    context.fillStyle = shadow;
    square(SHADOW.offset, SHADOW.offset);
    context.fill("evenodd");
    context.fillStyle = createSetDitherPattern(context, {
      cell,
      color: cyan,
      tone: DITHER.tone,
    });
    square(0, 0);
    context.fill("evenodd");
    context.strokeStyle = cyan;
    context.lineWidth = SQUARE.edge * unit;
    context.lineJoin = "miter";
    square(0, 0);
    context.stroke();
  },
};
