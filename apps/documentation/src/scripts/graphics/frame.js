/**
 * The frame the posters share: Set's subtle background, and margins inside
 * it, after Overprint's hero. At 1440 by 810 they're the default container
 * gutter, 32, to the sides, and six rows of the 6px line grid, 36, above and
 * below; they scale with the frame.
 */
import { resolveSetColor } from "/assets/set-core.js";

// The frame's width the margins are measured at.
export const FRAME = 1440;
// The margins at that width.
export const MARGIN = { block: 36, inline: 32 };

/**
 * The box inside the margins, in canvas pixels, its edges on whole pixels.
 *
 * @param width - The canvas's width.
 * @param height - The canvas's height.
 * @returns Its left, top, width and height, and the frame's scale.
 */
export const inset = (width, height) => {
  const scale = width / FRAME;
  const x = Math.round(MARGIN.inline * scale);
  const y = Math.round(MARGIN.block * scale);
  return { height: height - 2 * y, scale, width: width - 2 * x, x, y };
};

/**
 * Fills the frame with the subtle background.
 *
 * @param context - The canvas's 2D context.
 * @param colors - The harness's palette.
 * @param width - The canvas's width.
 * @param height - The canvas's height.
 */
export const ground = (context, colors, width, height) => {
  context.fillStyle = colors.subtle;
  context.fillRect(0, 0, width, height);
};

/**
 * A color token as it resolves in one theme, whichever the canvas is in:
 * read at a hidden probe locked to that theme, as a Surface's
 * `contentTheme` locks its content.
 *
 * @param canvas - The drawing's canvas.
 * @param theme - "light" or "dark".
 * @param token - The token's name.
 * @returns The color as CSS, or undefined if it doesn't resolve.
 */
export const inTheme = (canvas, theme, token) => {
  const probe = document.createElement("span");
  probe.hidden = true;
  probe.dataset.setSurface = "default";
  probe.dataset.setContentTheme = theme;
  canvas.after(probe);
  const color = resolveSetColor(probe, token)?.css;
  probe.remove();
  return color;
};

/**
 * The cyan the graphics set on a ground: on a light one, the brand cyan,
 * and on a dark one, the pale supporting cyan. Both are the light theme's,
 * whichever theme the page is in.
 *
 * @param canvas - The drawing's canvas.
 * @param colors - The harness's palette, whose cyan stands in if the token
 *   doesn't resolve.
 * @param dark - Whether the ground is dark.
 * @returns The color as CSS.
 */
export const cyanOn = (canvas, colors, dark) =>
  inTheme(
    canvas,
    "light",
    dark ? "--set-color-brand-support" : "--set-color-brand-primary",
  ) ?? colors.cyan;
