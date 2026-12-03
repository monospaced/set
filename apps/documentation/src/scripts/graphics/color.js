/**
 * Color: each ink a pair, and the dither between them.
 *
 * Three spheres on a grid of square cells, set like planets receding to the
 * top right in the brand's order: cyan the largest and nearest, magenta
 * behind it, yellow small and furthest away, each step back the same: the
 * next sphere smaller by one ratio, nearer by it, and overlapping by it,
 * along one straight line. Each is shaded in its own two colors only, the
 * brand ink and its support, dealt cell by cell in an ordered pattern: the
 * lighter of the pair where the light falls, the darker in shadow, and
 * every step between them made of the two. One light, from the top left,
 * in either theme. The grid sits centred in the frame's margins, on Set's
 * subtle background, scaled to a share of the space between them.
 */
import { getSetBayerMatrix } from "/assets/set-core.js";

import { ground, inset } from "./frame.js";

// The grid, in the margins' own proportion.
const COLUMNS = 201;
const ROWS = 108;
// The grid's size, as a share of the largest that fits in the margins.
const SIZE = 0.875;

// The recession: each sphere behind the last smaller by the ratio, and so
// its distance and its overlap too, the first overlap in cells.
const RECESSION = { overlap: 8, ratio: 0.615 };
// Cyan's radius in cells: half the grid's height, so it fills it.
const NEAR = ROWS / 2;

/**
 * Back to front, each sphere's ink, centre and radius, in cells. They lie
 * on one line from cyan's centre, rising at whatever angle brings yellow's
 * edge to the grid's right.
 */
const SPHERES = (() => {
  const { overlap, ratio } = RECESSION;
  const radii = [NEAR, NEAR * ratio, NEAR * ratio ** 2];
  const step = radii[0] + radii[1] - overlap;
  const steps = [0, step, step + step * ratio];
  // Flat, if the line is too short to reach the right at all.
  const angle = Math.acos(Math.min(1, (COLUMNS - radii[2] - NEAR) / steps[2]));
  return ["cyan", "magenta", "yellow"]
    .map((ink, index) => [
      ink,
      NEAR + steps[index] * Math.cos(angle),
      NEAR - steps[index] * Math.sin(angle),
      radii[index],
    ])
    .reverse();
})();

// The light's direction, towards the viewer from the top left.
const LIGHT = (() => {
  const [x, y, z] = [-0.55, -0.62, 0.56];
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
})();

const BAYER = getSetBayerMatrix(4);

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

export default {
  type: "2d",

  init() {
    return {
      layers: SPHERES.map(() => {
        const layer = document.createElement("canvas");
        layer.width = COLUMNS;
        layer.height = ROWS;
        return layer;
      }),
    };
  },

  draw({ colors, context, height, state, width }) {
    const rgb = (name) => colors.rgb[name].map((value) => value * 255);
    const box = inset(width, height);
    const scale = Math.min(box.width / COLUMNS, box.height / ROWS) * SIZE;
    const left = box.x + (box.width - COLUMNS * scale) / 2;
    const top = box.y + (box.height - ROWS * scale) / 2;

    ground(context, colors, width, height);

    SPHERES.forEach(([name, cx, cy, radius], index) => {
      // The pair, lighter first, so the light keeps its side in both themes.
      const [lit, shade] = [rgb(`${name}Support`), rgb(name)].toSorted(
        (a, b) => luminance(b) - luminance(a),
      );

      // The dither, in cells, filled a cell past the outline so the smooth
      // edge always cuts through shaded cells.
      const layer = state.layers[index];
      const pen = layer.getContext("2d");
      const image = pen.createImageData(COLUMNS, ROWS);
      const reach = (radius + 1) / radius;

      for (let row = 0; row < ROWS; row += 1) {
        for (let column = 0; column < COLUMNS; column += 1) {
          const x = (column + 0.5 - cx) / radius;
          const y = (row + 0.5 - cy) / radius;
          const inside = x * x + y * y;
          if (inside >= reach * reach) continue;

          const z = Math.sqrt(Math.max(0, 1 - inside));
          const light = x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2];
          const tone = Math.min(1, Math.max(0, light * 1.15 - 0.1));
          const threshold = BAYER[(row % 4) * 4 + (column % 4)];
          const color = tone > threshold ? lit : shade;
          image.data.set([...color, 255], (row * COLUMNS + column) * 4);
        }
      }
      pen.putImageData(image, 0, 0);

      // A smooth ring of the ground parts it from the spheres behind, then
      // the cells, scaled up whole and clipped to a smooth circle.
      const x = left + cx * scale;
      const y = top + cy * scale;
      context.fillStyle = colors.subtle;
      context.beginPath();
      context.arc(x, y, (radius + 1) * scale, 0, Math.PI * 2);
      context.fill();

      context.save();
      context.beginPath();
      context.arc(x, y, radius * scale, 0, Math.PI * 2);
      context.clip();
      context.imageSmoothingEnabled = false;
      context.drawImage(layer, left, top, COLUMNS * scale, ROWS * scale);
      context.restore();
    });
  },
};
