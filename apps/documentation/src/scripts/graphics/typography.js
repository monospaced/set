/**
 * Typography: a picture in one axis.
 *
 * The frame is a text-mode grid of Berkeley Mono's 1:2 cells, every cell the
 * same letter. Only the weight axis varies: heavy inside a giant pair of
 * letters, thin outside, with the weights between on the edges. The capital
 * fills the grid top to bottom. A gentle swell of weight runs across the
 * grid on the diagonal, so neither tone is quite flat. On Set's subtle
 * background, inside a margin of one character's width all round.
 */
import { ground } from "./frame.js";

// Weights drawn, thin to heavy: the variable font's whole axis in steps.
const LEVELS = 17;
const THIN = 100;
const HEAVY = 900;
// Berkeley Mono's cell is 0.6em wide and twice that tall.
const CELL_WIDTH = 0.6;
const GLYPH = "a";
const SUBJECT = "Aa";
// Cells from one crest of the swell to the next, counted on the diagonal.
const SWELL = 56;

const weightAt = (level) =>
  Math.round(THIN + ((HEAVY - THIN) * level) / (LEVELS - 1));

/** How much of each cell the giant letters cover, 0 to 1. */
const cover = (family, columns, rows) => {
  // Four samples a cell each way, and cells are twice as tall as wide.
  const mask = document.createElement("canvas");
  mask.width = columns * 4;
  mask.height = rows * 8;
  const context = mask.getContext("2d", { willReadFrequently: true });

  // Sized so the capital fills the grid's height exactly, whole: standing
  // on the grid's bottom, its apex meeting the top.
  context.textBaseline = "alphabetic";
  context.font = `800 100px ${family}`;
  const capital = context.measureText(SUBJECT[0]).actualBoundingBoxAscent;
  const size = (100 * mask.height) / capital;
  context.font = `800 ${size}px ${family}`;

  // Centred by its ink, so the thin margin is the same on both sides.
  const ink = context.measureText(SUBJECT);
  const inkWidth = ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight;
  context.fillText(
    SUBJECT,
    (mask.width - inkWidth) / 2 + ink.actualBoundingBoxLeft,
    mask.height,
  );

  const { data } = context.getImageData(0, 0, mask.width, mask.height);
  const result = new Float32Array(columns * rows);

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      let sum = 0;
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 4; x += 1) {
          const index = (row * 8 + y) * mask.width + column * 4 + x;
          sum += data[index * 4 + 3];
        }
      }
      result[row * columns + column] = sum / (32 * 255);
    }
  }

  return result;
};

/** The letter at every weight level, drawn once to a strip of cells. */
const strike = (family, pitch, cellWidth, cellHeight, color) => {
  const strip = document.createElement("canvas");
  strip.width = cellWidth * LEVELS;
  strip.height = cellHeight;
  const context = strip.getContext("2d");
  context.fillStyle = color;
  context.textAlign = "center";
  context.textBaseline = "alphabetic";

  for (let level = 0; level < LEVELS; level += 1) {
    context.font = `${weightAt(level)} ${pitch / CELL_WIDTH}px ${family}`;
    context.fillText(GLYPH, (level + 0.5) * cellWidth, pitch * 1.44);
  }

  return strip;
};

export default {
  type: "2d",

  async load({ canvas }) {
    const family = getComputedStyle(canvas).fontFamily;
    await Promise.all([
      document.fonts.load(`${THIN} 1em ${family}`, GLYPH),
      document.fonts.load(`${HEAVY} 1em ${family}`, SUBJECT),
    ]);
  },

  init({ canvas }) {
    return { family: getComputedStyle(canvas).fontFamily };
  },

  draw({ colors, context, height, ratio, state, width }) {
    // Rows of 1:2 cells fill the frame's height, less a character's width
    // above and below: nine for every 32 columns a 16:9 frame holds, plus
    // the row those two margins make room for. More rows as the frame grows,
    // so the type stays near text size. As many whole columns as fit go
    // across with a column to spare each side, centred, so the margin is
    // the same all round.
    const cssWidth = width / ratio;
    const grid = cssWidth < 560 ? 2 : cssWidth < 1200 ? 3 : 4;
    const rows = grid * 9 + 1;
    const pitch = height / (rows * 2 + 2);
    const columns = Math.floor(width / pitch) - 2;
    const top = pitch;
    const left = (width - columns * pitch) / 2;
    // Letters are struck at whole pixels and placed on the nearest one.
    const cellWidth = Math.ceil(pitch);
    const cellHeight = cellWidth * 2;
    const key = `${columns}:${cellWidth}:${pitch}:${colors.key}`;

    if (state.key !== key) {
      state.key = key;
      state.cover = cover(state.family, columns, rows);
      state.strip = strike(
        state.family,
        pitch,
        cellWidth,
        cellHeight,
        colors.ink,
      );
    }

    ground(context, colors, width, height);

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const swell = Math.sin(((column + row * 2) / SWELL) * Math.PI * 2);
        const tone = state.cover[row * columns + column] * 0.84 + 0.08;
        const level = Math.round(
          Math.min(1, Math.max(0, tone + swell * 0.08)) * (LEVELS - 1),
        );

        context.drawImage(
          state.strip,
          level * cellWidth,
          0,
          cellWidth,
          cellHeight,
          Math.round(left + column * pitch),
          Math.round(top + row * pitch * 2),
          cellWidth,
          cellHeight,
        );
      }
    }
  },
};
