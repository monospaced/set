/**
 * Design: a poster for the principles.
 *
 * After the hero of the Overprint experiment in Built with Set, at 1440 by
 * 810: one word set at the far ends of Berkeley Mono's axes, heaviest and
 * narrowest, fitted to the measure; a line of small type under it; and a
 * cyan disc, rising from the bottom edge, toned in an ordered dither of
 * square pixels at ten of the Bayer matrix's sixteen. The disc breaks the
 * grid on purpose: a quarter of its width bleeds off the right edge, its
 * curve meeting the bottom edge on no column line. Everything scales with
 * the frame, the line of small type too until the poster gets small, where
 * it holds a readable size. The poster follows the page's theme, on Set's
 * subtle background. The disc is the brand cyan on the light poster, and
 * the light theme's pale supporting cyan on the dark one.
 */
import { createSetDitherPattern, resolveSetLength } from "/assets/set-core.js";

import { FRAME, ground, inTheme, MARGIN } from "./frame.js";

// The word, heaviest and ultra-condensed, sized so its advance fills the
// measure. Set solid, its line as tall as its size.
const WORD = { stretch: "ultra-condensed", text: "Principles", weight: 900 };
// The line under it: its text and weight, its size and line height at 1440,
// and its line's gap below the word's.
const NOTE = {
  gap: 19.2,
  leading: 1.5,
  size: 24,
  text: "Designing in Monospaced's visual brand identity with Set",
  weight: 400,
};
// The disc, on the 6px line grid: its diameter 147 rows; its top 86 rows down, leaving 49 above the bottom edge, exactly a third
// of the disc; and the share of its width past the frame's right edge.
const DISC = { bleed: 1 / 4, diameter: 882, top: 516 };
// The dither's cell: the lg tile's 6px.
const CELL = 6;
// The disc's tone: ten of the 4×4 matrix's sixteen cells on.
const TONE = 10 / 16;

/** The baseline of a line set in `metrics`' font, `leading` tall. */
const baseline = (metrics, leading) =>
  (leading - metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) /
    2 +
  metrics.fontBoundingBoxAscent;

export default {
  type: "2d",

  async load({ canvas }) {
    const family = getComputedStyle(canvas).fontFamily;
    await Promise.all([
      document.fonts.load(
        `${WORD.weight} ${WORD.stretch} 1em ${family}`,
        WORD.text,
      ),
      document.fonts.load(`${NOTE.weight} 1em ${family}`, NOTE.text),
    ]);
  },

  init({ canvas }) {
    return { family: getComputedStyle(canvas).fontFamily };
  },

  draw({ canvas, colors, context, height, ratio, state, width }) {
    const scale = width / FRAME;

    ground(context, colors, width, height);

    // The disc, ordered-dithered in whole cells.
    const radius = DISC.diameter / 2;
    const middle = DISC.top + radius;
    const cyan = colors.dark
      ? (inTheme(canvas, "light", "--set-color-brand-support") ??
        colors.cyanSupport)
      : colors.cyan;
    context.fillStyle = createSetDitherPattern(context, {
      cell: Math.max(1, Math.round(CELL * scale)),
      color: cyan,
      tone: TONE,
    });
    context.beginPath();
    context.arc(
      (FRAME + DISC.diameter * (DISC.bleed - 1 / 2)) * scale,
      middle * scale,
      radius * scale,
      0,
      Math.PI * 2,
    );
    context.fill();

    context.fillStyle = colors.ink;
    context.textBaseline = "alphabetic";
    const left = MARGIN.inline * scale;
    const top = MARGIN.block * scale;

    // The word. Setting the font resets the stretch, so it follows.
    const face = (size) => {
      context.font = `${WORD.weight} ${size}px ${state.family}`;
      context.fontStretch = WORD.stretch;
      return context.measureText(WORD.text);
    };
    const size = (100 * (width - 2 * left)) / face(100).width;
    const word = face(size);
    context.fillText(WORD.text, left, top + baseline(word, size));

    // The right edge of the i before its p, for the note to stop at.
    const stop =
      left +
      ((WORD.text.indexOf("p") - 1) * word.width) / WORD.text.length +
      context.measureText("i").actualBoundingBoxRight;

    // The note, in step with the frame like everything else. Below about 840
    // wide it would get too small to read, so there it's fluid: the smallest
    // type step at the narrowest, growing a quarter-pixel for every 70
    // pixels past the baseline breakpoint.
    const poster = width / ratio;
    const step = resolveSetLength(
      canvas,
      "--set-typography-type-step-50-font-size",
    );
    const smallest = resolveSetLength(canvas, "--set-breakpoint-baseline");
    const noteSize = Math.max(
      NOTE.size * scale,
      (step + ((poster - smallest) * 0.25) / 70) * ratio,
    );
    const leading = NOTE.leading * noteSize;
    const gap = NOTE.gap * scale;
    context.font = `${NOTE.weight} ${noteSize}px ${state.family}`;
    context.fontStretch = "normal";
    const note = context.measureText(NOTE.text);

    // Broken into lines at the spaces, so no line's ink runs past the i's
    // right edge. As `text-wrap: pretty` does, the last line never holds a
    // word on its own: the one before gives up its last word to keep it
    // company.
    const fits = (words) =>
      left + context.measureText(words.join(" ")).actualBoundingBoxRight <=
      stop;
    const lines = NOTE.text.split(" ").reduce((all, next) => {
      const last = all.at(-1);
      if (last && fits([...last, next])) last.push(next);
      else all.push([next]);
      return all;
    }, []);
    const [before, last] = lines.slice(-2);
    if (
      last?.length === 1 &&
      before.length > 1 &&
      fits([before.at(-1), ...last])
    ) {
      last.unshift(before.pop());
    }
    lines.forEach((words, index) => {
      context.fillText(
        words.join(" "),
        left,
        top + size + gap + index * leading + baseline(note, leading),
      );
    });
  },
};
