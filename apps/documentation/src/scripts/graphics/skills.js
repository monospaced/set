/**
 * Skills: instructions for a machine.
 *
 * Punched cards, the first instructions written for machines to follow: a
 * stack of three in the 80-column format, their top-left corners cut, each
 * a step up and left of the one beneath, its dithered shadow falling on the
 * edge of the card below. The two below are cyan; the top one is ink,
 * punched in Hollerith code so its holes spell the three mode skills, and
 * through each the cyan card beneath shows. The top card is centred, on
 * Set's subtle background, the frame's 16:9 laid out in 64 by 36 units.
 *
 * The cyan is chosen for the ink card it shows through, as Built's disc is
 * for its sheet: on a light page the card is dark, so the pale supporting
 * cyan; on a dark page it's light, so the brand cyan. Both are the light
 * theme's.
 */
import { createSetDitherPattern } from "/assets/set-core.js";

import { FRAME, ground, inTheme } from "./frame.js";

// The layout's units across and down.
const UNITS = { across: 64, down: 36 };
// A card: an 80-column card's 7⅜ by 3¼ inches, in units, and its cut corner.
const CARD = { corner: 2, height: 17.6, width: 40 };
// The cards in the stack, and the step from one to the next, in units.
const STACK = { cards: 3, step: 1.25 };
// The top card's columns and rows of holes, and their margin, in units.
const GRID = { columns: 30, margin: 1.4, rows: 12 };
// A hole's share of its column and row.
const HOLE = { height: 0.62, width: 0.5 };
// The shadow's offset, in units, and its dither, as Effect's: its cell at
// the frame's 1440, and its tone.
const SHADOW = { cell: 4, offset: 0.9, tone: 6 / 16 };

// The rows of a card, top to bottom, by their punch names.
const ROWS = ["12", "11", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
// The text the top card holds, one character a column, filling its 30.
const TEXT = "SET-STRICT SET-LOOSE SET-FREE";

/** A character's punches in Hollerith code, as row names. */
const punches = (character) => {
  if (character === " ") return [];
  if (character === "-") return ["11"];
  if (/[0-9]/.test(character)) return [character];
  const code = character.charCodeAt(0) - 65;
  if (code < 9) return ["12", String(code + 1)];
  if (code < 18) return ["11", String(code - 8)];
  return ["0", String(code - 16)];
};

// The top card centred in the frame, the cards beneath stepping out from
// it: each card's corner, bottom card first.
const CARDS = Array.from({ length: STACK.cards }, (_, index) => ({
  left:
    (UNITS.across - CARD.width) / 2 + STACK.step * (STACK.cards - 1 - index),
  top: (UNITS.down - CARD.height) / 2 + STACK.step * (STACK.cards - 1 - index),
}));

export default {
  type: "2d",

  draw({ canvas, colors, context, height, width }) {
    const unit = height / UNITS.down;
    const u = (value) => Math.round(value * unit);
    const cyan =
      inTheme(
        canvas,
        "light",
        colors.dark ? "--set-color-brand-primary" : "--set-color-brand-support",
      ) ?? colors.cyan;
    const shadow = createSetDitherPattern(context, {
      cell: Math.max(1, Math.round((SHADOW.cell * width) / FRAME)),
      color: colors.ink,
      tone: SHADOW.tone,
    });

    /** A card's outline, its top-left corner cut. */
    const outline = ({ left, top }) => {
      context.beginPath();
      context.moveTo(u(left + CARD.corner), u(top));
      context.lineTo(u(left + CARD.width), u(top));
      context.lineTo(u(left + CARD.width), u(top + CARD.height));
      context.lineTo(u(left), u(top + CARD.height));
      context.lineTo(u(left), u(top + CARD.corner));
      context.closePath();
    };

    /** The board and the first `count` cards, each over its shadow. */
    const stack = (count) => {
      ground(context, colors, width, height);
      CARDS.slice(0, count).forEach((card, index) => {
        context.fillStyle = shadow;
        outline({
          left: card.left + SHADOW.offset,
          top: card.top + SHADOW.offset,
        });
        context.fill();
        context.fillStyle = index === STACK.cards - 1 ? colors.ink : cyan;
        outline(card);
        context.fill();
      });
    };

    stack(STACK.cards);

    // The holes in the top card: through each, the stack beneath it.
    const top = CARDS.at(-1);
    const pitchX = (CARD.width - GRID.margin * 2) / GRID.columns;
    const pitchY = (CARD.height - GRID.margin * 2) / GRID.rows;
    [...TEXT].forEach((character, column) => {
      for (const name of punches(character)) {
        const row = ROWS.indexOf(name);
        const x =
          top.left + GRID.margin + pitchX * (column + (1 - HOLE.width) / 2);
        const y =
          top.top + GRID.margin + pitchY * (row + (1 - HOLE.height) / 2);
        context.save();
        context.beginPath();
        context.rect(
          u(x),
          u(y),
          u(x + pitchX * HOLE.width) - u(x),
          u(y + pitchY * HOLE.height) - u(y),
        );
        context.clip();
        stack(STACK.cards - 1);
        context.restore();
      }
    });
  },
};
