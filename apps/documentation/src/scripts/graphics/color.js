/**
 * Color: each ink a pair, and the dither between them.
 *
 * Three spheres on a grid of square cells, set like planets receding to the
 * top right in the brand's order: cyan the largest and nearest, magenta
 * behind it, yellow small and furthest away. Each is
 * shaded in its own two colors only, the brand ink and its support, dealt
 * cell by cell in an ordered pattern: the lighter of the pair where the
 * light falls, the darker in shadow, and every step between them made of
 * the two. One light, from the top left, in either theme.
 */
import { getSetBayerMatrix } from "/assets/set-core.js";

const COLUMNS = 192;
const ROWS = 108;

// Back to front. Each sphere's ink, centre and radius, in cells.
const SPHERES = [
  ["yellow", 175, 17, 17],
  ["magenta", 134, 36, 34],
  ["cyan", 54, 54, 54],
];

// The light's direction, towards the viewer from the top left.
const LIGHT = (() => {
  const [x, y, z] = [-0.55, -0.62, 0.56];
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
})();

// 4 × 4 ordered-dither thresholds, the order in which cells are dealt.
const BAYER = getSetBayerMatrix(4);

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

export default {
  type: "2d",

  init() {
    // One layer of cells per sphere.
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
    const scale = width / COLUMNS;

    context.fillStyle = colors.paper;
    context.fillRect(0, 0, width, height);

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

      // A smooth ring of paper parts it from the spheres behind, then the
      // cells, scaled up whole and clipped to a smooth circle.
      context.fillStyle = colors.paper;
      context.beginPath();
      context.arc(cx * scale, cy * scale, (radius + 1) * scale, 0, Math.PI * 2);
      context.fill();

      context.save();
      context.beginPath();
      context.arc(cx * scale, cy * scale, radius * scale, 0, Math.PI * 2);
      context.clip();
      context.imageSmoothingEnabled = false;
      context.drawImage(layer, 0, 0, width, height);
      context.restore();
    });
  },
};
