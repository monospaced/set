/**
 * Imagery: a drawn photograph.
 *
 * A sun setting on a flat horizon, its light on the water below, drawn as
 * continuous tone and then put through the brand treatment: a two-level
 * ordered dither, its cells big enough to see. Light is the lighter neutral
 * and shadow the darker in either theme, so it stays a positive, never a
 * negative. The sky darkens toward the top and lifts around the sun; the
 * water is darkest near the viewer, broken by the sun's reflection.
 */
import { getSetBayerMatrix } from "/assets/set-core.js";

const BAYER = getSetBayerMatrix(8);

// The horizon, as a share of the height from the top.
const HORIZON = 0.66;
// The sun's centre and radius, in heights from the top left: centred
// across the 16:9 frame.
const SUN = [8 / 9, 0.58, 0.17];

/** Darkness at a point, 0 (light) to 1 (shadow), in heights from the top left. */
const darkness = (x, y) => {
  const [sunX, sunY, radius] = SUN;
  const distance = Math.hypot(x - sunX, y - sunY);

  if (y < HORIZON) {
    if (distance < radius) return 0;
    const sky = 0.32 + 0.6 * ((HORIZON - y) / HORIZON) ** 1.2;
    const glow = 0.28 * Math.exp(-(distance - radius) / 0.22);
    return sky - glow;
  }

  const depth = (y - HORIZON) / (1 - HORIZON);
  const water = 0.72 + 0.2 * depth;
  // The reflection widens toward the viewer and breaks into ripples.
  const ripple = 0.5 + 0.5 * Math.sin(depth * 60 + depth * depth * 90);
  const reach = radius * (0.5 + 0.9 * depth) * (0.4 + 0.6 * ripple);
  const across = Math.abs(x - sunX) / reach;
  return across < 1 ? water * (0.2 + 0.8 * across) : water;
};

export default {
  type: "2d",

  draw({ colors, context, height, width }) {
    // Cells a whole number of device pixels, about 480 across the frame.
    const cell = Math.max(1, Math.round(width / 480));
    const columns = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);

    const art = new OffscreenCanvas(columns, rows);
    const pen = art.getContext("2d");
    const image = pen.createImageData(columns, rows);
    const light = colors.rgb.light.map((value) => Math.round(value * 255));
    const shade = colors.rgb.shade.map((value) => Math.round(value * 255));

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const threshold = BAYER[(row % 8) * 8 + (column % 8)];
        const x = ((column + 0.5) * cell) / height;
        const y = ((row + 0.5) * cell) / height;
        const color = darkness(x, y) > threshold ? shade : light;
        image.data.set([...color, 255], (row * columns + column) * 4);
      }
    }
    pen.putImageData(image, 0, 0);

    context.imageSmoothingEnabled = false;
    context.drawImage(art, 0, 0, columns * cell, rows * cell);
  },
};
