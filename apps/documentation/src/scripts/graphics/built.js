/**
 * Built with Set: a stack of finished work.
 *
 * Three 16:9 sheets, the shape of the screenshots below, laid one on
 * another, each a column and ten rows up and to the right of the one in
 * front, the stack centred in the frame. At the back, cyan dithered in
 * coarse cells, the brand cyan on a light page and the pale supporting cyan
 * on a dark one; in the middle, ink dithered over the neutral grey in the
 * finest cells, a grain at a different scale; at the front, a sheet in the
 * other theme from the page's, its ground and disc the pair that theme
 * gives a cyan on its ground: the dark subtle tone and the pale supporting
 * cyan, or the light subtle tone and the brand cyan. Only the front sheet
 * hints at a page: a slim heading bar in the ink of its own theme, and a
 * dithered disc cropped by its edge. Sized on the 6px line grid and twelve
 * columns at 1440 by 810, scaled with the frame, on Set's subtle
 * background.
 */
import { createSetDitherPattern } from "/assets/set-core.js";

import { FRAME, ground, inTheme, MARGIN } from "./frame.js";

// Set's grid at 1440: twelve columns and Grid's default gap, inside the
// frame's side margins.
const GRID = { columns: 12, gap: 24 };
// The sheets: how many columns wide, how many behind the front one, the
// front one's top, which centres the stack top to bottom on the 6px line
// grid, and how far each one behind sits up and to the right: a column
// across and ten rows up. Across, the stack is centred by its full width.
const SHEET = { behind: 2, columns: 7, rise: 60, top: 240 };
// The dithers: the cyan in the lg tile's 6px cell, the neutral in the sm
// tile's 2px, and how many of sixteen cells each has on.
const DITHER = {
  cyan: { cell: 6, tone: 10 / 16 },
  neutral: { cell: 2, tone: 6 / 16 },
};
// The heading bar's height: a block of the Develop graphic's code, half of
// one of its lines, which spread twelve and a half to the height between
// the margins.
const HEADING = ((FRAME * 9) / 16 - 2 * MARGIN.block) / 12.5 / 2;
// The front sheet's disc, as shares of the sheet: its centre across and
// down, and its radius, as a share of the width.
const DISC = { radius: 0.3, x: 0.82, y: 1.02 };

const COLUMN =
  (FRAME - 2 * MARGIN.inline - (GRID.columns - 1) * GRID.gap) / GRID.columns;

export default {
  type: "2d",

  draw({ canvas, colors, context, height, width }) {
    const scale = width / FRAME;
    const cells = (size) => Math.max(1, Math.round(size * scale));
    // The back sheet's cyan: the brand cyan on a light page, the pale
    // supporting cyan on a dark one.
    const back = colors.dark
      ? (inTheme(canvas, "light", "--set-color-brand-support") ?? colors.cyan)
      : colors.cyan;
    const dither = createSetDitherPattern(context, {
      cell: cells(DITHER.cyan.cell),
      color: back,
      tone: DITHER.cyan.tone,
    });
    const grain = createSetDitherPattern(context, {
      cell: cells(DITHER.neutral.cell),
      color: colors.ink,
      tone: DITHER.neutral.tone,
    });

    ground(context, colors, width, height);

    const sheetWidth = SHEET.columns * COLUMN + (SHEET.columns - 1) * GRID.gap;
    const sheetHeight = (sheetWidth * 9) / 16;
    // A column's step, gap included; the front sheet's left edge centres
    // the stack, its sheets behind stepped out to the right.
    const step = COLUMN + GRID.gap;
    const stackLeft = (FRAME - (sheetWidth + SHEET.behind * step)) / 2;
    const sheet = (behind) => [
      (stackLeft + behind * step) * scale,
      (SHEET.top - behind * SHEET.rise) * scale,
      sheetWidth * scale,
      sheetHeight * scale,
    ];

    // Back to front. The middle sheet is the neutral grey under its grain,
    // so it covers the sheet behind.
    context.fillStyle = dither;
    context.fillRect(...sheet(2));
    context.fillStyle = colors.muted;
    context.fillRect(...sheet(1));
    context.fillStyle = grain;
    context.fillRect(...sheet(1));
    // The front sheet, in the other theme: on a light page, the dark subtle
    // tone with the pale supporting cyan;
    // on a dark page, the light subtle tone with the brand cyan, as in the
    // light. Both cyans are the light theme's.
    const front = colors.dark ? "light" : "dark";
    const disc = colors.dark
      ? inTheme(canvas, "light", "--set-color-brand-primary")
      : inTheme(canvas, "light", "--set-color-brand-support");
    context.fillStyle =
      inTheme(canvas, front, "--set-color-background-subtle") ?? colors.ink;
    context.fillRect(...sheet(0));

    // The front sheet's page: a heading bar at its top left, in the ink of
    // the sheet's own theme, as Design's word is, and a disc rising from its
    // bottom edge, cropped by it and its right edge. The sheet is a 16:9
    // frame too, so the bar sits in the frame's margins scaled to it,
    // doubled, since at this size they'd crowd it. It runs just past the
    // disc's furthest reach to the left, by one of Develop's characters,
    // as wide as its block is tall.
    const [x, y, w, h] = sheet(0);
    const miniature = w / width;
    context.save();
    context.beginPath();
    context.rect(x, y, w, h);
    context.clip();
    context.fillStyle =
      inTheme(canvas, front, "--set-color-foreground-default") ?? colors.paper;
    const barLeft = x + 2 * MARGIN.inline * scale * miniature;
    const discLeft = x + w * (DISC.x - DISC.radius);
    context.fillRect(
      barLeft,
      y + 2 * MARGIN.block * scale * miniature,
      discLeft + HEADING * scale - barLeft,
      HEADING * scale,
    );
    context.fillStyle = createSetDitherPattern(context, {
      cell: cells(DITHER.cyan.cell),
      color: disc ?? colors.cyan,
      tone: DITHER.cyan.tone,
    });
    context.beginPath();
    context.arc(
      x + w * DISC.x,
      y + h * DISC.y,
      w * DISC.radius,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.restore();
  },
};
