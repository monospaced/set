/**
 * Breakpoint: four screens, at the breakpoints' own widths.
 *
 * Pixel art: a phone, a tablet, a laptop and a monitor in a row, each a
 * little in front of the next. Each screen is as many pixels wide as its
 * breakpoint is in rem, so their sizes are true to one another. They stand
 * on one floor, centred top to bottom in the frame's margins, the phone on
 * the left margin and the monitor on the right, on Set's subtle background.
 * Every screen shows the same page, reflowed: one column on the phone, then
 * two, three and four.
 */
import { fillSetDither, resolveSetLength } from "/assets/set-core.js";

import { FRAME, ground, inset, MARGIN } from "./frame.js";

// Left to right. Each with its breakpoint, the screen's height for its
// width, the page's columns, and how far its body reaches over the one to
// its left.
const DEVICES = [
  {
    aspect: 2.1,
    columns: 1,
    fallback: 24,
    kind: "phone",
    overlap: 0,
    token: "--set-breakpoint-mobile",
  },
  {
    aspect: 4 / 3,
    columns: 2,
    fallback: 48,
    kind: "tablet",
    overlap: 8,
    token: "--set-breakpoint-tablet",
  },
  {
    aspect: 10 / 16,
    columns: 3,
    fallback: 80,
    kind: "laptop",
    overlap: 14,
    token: "--set-breakpoint-laptop",
  },
  {
    aspect: 9 / 16,
    columns: 4,
    fallback: 90,
    kind: "monitor",
    overlap: 20,
    token: "--set-breakpoint-desktop",
  },
];
// Back to front.
const DEPTH = ["monitor", "laptop", "tablet", "phone"];
// The laptop's base: its depth, and how far it reaches past the lid.
const BASE = 3;
const DECK = 2;
// The monitor's stand: a neck under the screen, on a foot. The neck lifts
// the page's top bar clear of the laptop's lid, so the lid's top lines up
// with the first row of dots below the bar.
const NECK = { height: 8, width: 6 };
const FOOT = { height: 2, width: 20 };
const STAND = NECK.height + FOOT.height;

// The page's tones as dither levels: the lead block, then the cards.
const HERO = 3;
const CARD = 6;

/** A device's body: bezels around the screen, and its outer size. */
const body = (kind, height) => {
  if (kind === "laptop") {
    return { bottom: 2 + BASE, side: 2, top: 2, total: height + 4 + BASE };
  }
  if (kind === "monitor") {
    return { bottom: 2 + STAND, side: 2, top: 2, total: height + 4 + STAND };
  }
  const side = kind === "tablet" ? 3 : 2;
  return { bottom: 3, side, top: 3, total: height + 6 };
};

/** Draws the art at one pixel per grid square. */
const paint = (pen, colors, art) => {
  // The page's tones recede in the muted neutral, under the ink bodies. Each
  // block's dither counts from its own corner, so every block starts on a
  // row of dots.
  const dither = (level, x, y, w, h) =>
    fillSetDither(pen, x, y, w, h, { color: colors.muted, tone: level / 16 });
  const fill = (style, x, y, w, h) => {
    pen.fillStyle = style;
    pen.fillRect(x, y, w, h);
  };

  /** A body part: ringed in the ground so it parts from whatever is behind. */
  const part = (x, y, w, h, radius = 0) => {
    fill(colors.subtle, x - 1, y - 1, w + 2, h + 2);
    fill(colors.ink, x, y, w, h);
    // Rounded by clearing the corner pixels.
    for (let step = 0; step < radius; step += 1) {
      const reach = radius - step;
      for (const [cx, cy] of [
        [x, y + step],
        [x + w - reach, y + step],
        [x, y + h - 1 - step],
        [x + w - reach, y + h - 1 - step],
      ]) {
        fill(colors.subtle, cx, cy, reach, 1);
      }
    }
  };

  /** The page, reflowed to the screen's columns. */
  const page = (x, y, w, h, columns) => {
    pen.save();
    pen.beginPath();
    pen.rect(x, y, w, h);
    pen.clip();
    fill(colors.paper, x, y, w, h);

    const gap = 2;
    const card = Math.floor((w - 4 - gap * (columns - 1)) / columns);
    const inner = card * columns + gap * (columns - 1);
    const left = x + Math.floor((w - inner) / 2);
    let top = y + 2;

    fill(colors.ink, left, top, inner, 2);
    top += 2 + gap;
    const hero = Math.max(4, Math.round(Math.min(w, h) * 0.3));
    dither(HERO, left, top, inner, hero);
    top += hero + gap;

    while (top < y + h) {
      for (let column = 0; column < columns; column += 1) {
        dither(CARD, left + column * (card + gap), top, card, 8);
      }
      top += 8 + gap;
    }

    pen.restore();
  };

  fill(colors.subtle, 0, 0, art.width, art.height);

  const depth = (device) => DEPTH.indexOf(device.kind);
  for (const device of art.devices.toSorted((a, b) => depth(a) - depth(b))) {
    const { columns, frame, height, kind, left, width } = device;
    const top = art.floor - frame.total;
    const outer = width + frame.side * 2;

    if (kind === "laptop") {
      const lid = height + frame.top + 2;
      part(left - DECK, art.floor - BASE, outer + DECK * 2, BASE);
      part(left, top, outer, lid, 1);
      // The base's ends turn up beside the lid, their inner edges in line
      // with its outer ones.
      fill(colors.ink, left - DECK, art.floor - BASE, DECK, 1);
      fill(colors.ink, left + outer, art.floor - BASE, DECK, 1);
    } else if (kind === "monitor") {
      // The screen, then the stand under it, joined: nothing stands behind.
      part(left, top, outer, height + frame.top + 2, 1);
      const centre = left + outer / 2;
      fill(
        colors.ink,
        Math.round(centre - NECK.width / 2),
        art.floor - STAND,
        NECK.width,
        NECK.height,
      );
      fill(
        colors.ink,
        Math.round(centre - FOOT.width / 2),
        art.floor - FOOT.height,
        FOOT.width,
        FOOT.height,
      );
    } else {
      part(left, top, outer, frame.total, 2);
      // Camera or speaker, centred in the top bezel.
      const slot = kind === "tablet" ? 1 : 4;
      fill(
        colors.paper,
        left + frame.side + Math.floor((width - slot) / 2),
        top + 1,
        slot,
        1,
      );
    }

    page(left + frame.side, top + frame.top, width, height, columns);
  }
};

export default {
  type: "2d",

  init({ canvas }) {
    // Breakpoints in rem, the art's unit: one rem is one pixel of the art.
    const token = (name, fallback) =>
      resolveSetLength(canvas, name, "rem") || fallback;
    const devices = [];
    let left = 0;

    for (const device of DEVICES) {
      const rem = token(device.token, device.fallback);
      const width = Math.round(rem);
      const height = Math.round(width * device.aspect);
      const frame = body(device.kind, height);
      left -= device.overlap;
      devices.push({ ...device, frame, height, left, width });
      left += width + frame.side * 2;
    }

    // The row spans the full width between the margins, from the phone's
    // left edge to the monitor's right; the height follows in the margins'
    // own proportion.
    const width = Math.max(
      ...devices.map(
        (device) =>
          device.left +
          device.width +
          device.frame.side * 2 +
          (device.kind === "laptop" ? DECK : 0),
      ),
    );

    const height = Math.round(
      (width * ((FRAME * 9) / 16 - 2 * MARGIN.block)) /
        (FRAME - 2 * MARGIN.inline),
    );
    // The floor they all stand on, set so the tallest is centred top to
    // bottom.
    const tallest = Math.max(...devices.map((device) => device.frame.total));

    return {
      art: {
        devices,
        floor: height - Math.floor((height - tallest) / 2),
        height,
        width,
      },
    };
  },

  draw({ colors, context, height, state, width }) {
    state.canvas ??= document.createElement("canvas");
    state.canvas.width = state.art.width;
    state.canvas.height = state.art.height;
    paint(state.canvas.getContext("2d"), colors, state.art);

    // Scaled up into the margins, nearest pixel, so every grid square stays
    // square-edged.
    const box = inset(width, height);
    ground(context, colors, width, height);
    context.imageSmoothingEnabled = false;
    context.drawImage(state.canvas, box.x, box.y, box.width, box.height);
  },
};
