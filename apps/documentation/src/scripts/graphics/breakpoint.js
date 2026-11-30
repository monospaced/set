/**
 * Breakpoint: three screens, at the breakpoints' own widths.
 *
 * Pixel art: a phone, a tablet and a laptop in a row, each a little in front
 * of the next. Each screen is as many pixels wide as its breakpoint is in
 * rem, so their sizes are true to one another. They stand on the frame's
 * bottom edge, the phone on its left and the laptop's base on its right.
 * Every screen shows the same page, reflowed: one column on the phone, then
 * two, then three.
 */
import { createSetDitherPattern, resolveSetLength } from "/assets/set-core.js";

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
];
// Back to front.
const DEPTH = ["laptop", "tablet", "phone"];
// The laptop's base: its depth, and how far it reaches past the lid.
const BASE = 3;
const DECK = 2;

// The page's tones as dither levels: the lead block, then the cards.
const HERO = 3;
const CARD = 6;

// The ruler along the top edge, measured in rem from the left: a graduation
// every few, and a notch at every breakpoint that fits and lands on one.
const BREAKPOINTS = [
  ["--set-breakpoint-baseline", 20],
  ["--set-breakpoint-mobile", 24],
  ["--set-breakpoint-tablet", 48],
  ["--set-breakpoint-notebook", 64],
  ["--set-breakpoint-laptop", 80],
  ["--set-breakpoint-desktop", 90],
  ["--set-breakpoint-widescreen", 96],
];
const GRADUATION = 4;
// The ruler is drawn finer than the art: its unit is this share of the
// frame's width, one CSS pixel when the frame is at its narrowest.
const RULE = 1 / 288;
// Depths below the line, in rule units.
const TICK = 2;
const NOTCH = 4;

/** A device's body: bezels around the screen, and its outer size. */
const body = (kind, height) => {
  if (kind === "laptop") {
    return { bottom: 2 + BASE, side: 2, top: 2, total: height + 4 + BASE };
  }
  const side = kind === "tablet" ? 3 : 2;
  return { bottom: 3, side, top: 3, total: height + 6 };
};

/** Draws the art at one pixel per grid square. */
const paint = (pen, colors, art) => {
  // The page's tones recede in the muted neutral, under the ink bodies.
  const tones = new Map();
  const tone = (level) => {
    if (!tones.has(level)) {
      tones.set(
        level,
        createSetDitherPattern(pen, { color: colors.muted, tone: level / 16 }),
      );
    }
    return tones.get(level);
  };
  const fill = (style, x, y, w, h) => {
    pen.fillStyle = style;
    pen.fillRect(x, y, w, h);
  };

  /** A body part: ringed in paper so it parts from whatever is behind. */
  const part = (x, y, w, h, radius = 0) => {
    fill(colors.paper, x - 1, y - 1, w + 2, h + 2);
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
        fill(colors.paper, cx, cy, reach, 1);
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
    fill(tone(HERO), left, top, inner, hero);
    top += hero + gap;

    while (top < y + h) {
      for (let column = 0; column < columns; column += 1) {
        fill(tone(CARD), left + column * (card + gap), top, card, 8);
      }
      top += 8 + gap;
    }

    pen.restore();
  };

  fill(colors.paper, 0, 0, art.width, art.height);

  const depth = (device) => DEPTH.indexOf(device.kind);
  for (const device of art.devices.toSorted((a, b) => depth(a) - depth(b))) {
    const { columns, frame, height, kind, left, width } = device;
    const top = art.height - frame.total;
    const outer = width + frame.side * 2;

    if (kind === "laptop") {
      const lid = height + frame.top + 2;
      part(left - DECK, art.height - BASE, outer + DECK * 2, BASE);
      part(left, top, outer, lid, 1);
      // The base's ends turn up beside the lid, their inner edges in line
      // with its outer ones.
      fill(colors.ink, left - DECK, art.height - BASE, DECK, 1);
      fill(colors.ink, left + outer, art.height - BASE, DECK, 1);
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

/**
 * The ruler on the frame's top edge, at the canvas's own resolution, in the
 * prose ink: a touch softer than the devices' ink.
 */
const rule = (context, colors, art, width) => {
  const unit = Math.max(1, Math.round(width * RULE));
  const scale = width / art.width;
  const at = (rem) => Math.min(width - unit, Math.round(rem * scale));

  context.fillStyle = colors.prose;
  context.fillRect(0, 0, width, unit);
  for (let rem = 0; rem <= art.width; rem += GRADUATION) {
    // The ruler's zero is notched like the breakpoints.
    context.fillRect(at(rem), unit, unit, unit * (rem === 0 ? NOTCH : TICK));
  }
  for (const rem of art.breakpoints) {
    context.fillRect(at(rem), unit, unit, unit * NOTCH);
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

    // The row spans the full width, from the phone's left edge to the end
    // of the laptop's base; the height follows at 16:9. The last device
    // tucks in behind the one before until the width is a whole number of
    // graduations, so the ruler's last tick lands on the right edge.
    const reach = Math.max(
      ...devices.map(
        (device) =>
          device.left +
          device.width +
          device.frame.side * 2 +
          (device.kind === "laptop" ? DECK : 0),
      ),
    );
    const width = reach - (reach % GRADUATION);
    devices.at(-1).left -= reach - width;
    const breakpoints = BREAKPOINTS.map(([name, fallback]) =>
      token(name, fallback),
    ).filter((rem) => rem < width && rem % GRADUATION === 0);

    return {
      art: {
        breakpoints,
        devices,
        height: Math.round((width * 9) / 16),
        width,
      },
    };
  },

  draw({ colors, context, height, state, width }) {
    state.canvas ??= document.createElement("canvas");
    state.canvas.width = state.art.width;
    state.canvas.height = state.art.height;
    paint(state.canvas.getContext("2d"), colors, state.art);

    // Scaled up whole, nearest pixel, so every grid square stays square-edged.
    context.imageSmoothingEnabled = false;
    context.drawImage(state.canvas, 0, 0, width, height);
    rule(context, colors, state.art, width);
  },
};
