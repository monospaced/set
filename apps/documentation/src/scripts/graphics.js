/**
 * Docs page graphics: one drawn poster per page, in canvas or WebGL.
 *
 * This file is the harness. It finds each `.docs-graphic`, loads the drawing
 * named by `data-graphic` from ./graphics/, and hands the parts every drawing
 * shares to Set's runtime helpers: sizing at device resolution, colors read
 * from the tokens and read again when the theme changes, and the clock for
 * any that move.
 *
 * A still is redrawn only when the size or the theme changes. A drawing that
 * moves is redrawn once a frame, in steps, at the frame period it asks for.
 * It starts from its designed still and stops there under reduced motion,
 * and the clock stops while it is off screen or the page is hidden.
 *
 * A drawing is a module whose default export has:
 *   type    "2d" or "webgl"
 *   load    optional async setup before the first draw (fonts)
 *   init    optional, returns state for a new context (shaders, buffers)
 *   period  optional, for a drawing that moves: milliseconds per frame
 *   draw   paints the picture from the scene it is given, at scene.frame;
 *           frame 0 is the designed still
 *
 * Drawings read any other tokens with the same helpers, at `scene.canvas`.
 */
import {
  resolveSetColor,
  runSetFrames,
  sizeSetCanvas,
  watchSetTokens,
} from "/assets/set-core.js";

const COLOR_TOKENS = {
  cyan: "--set-color-brand-primary",
  cyanSupport: "--set-color-brand-support",
  ink: "--set-color-foreground-default",
  magenta: "--set-color-brand-secondary",
  magentaSupport: "--set-color-brand-support-secondary",
  // A neutral for shapes that recede, between ink and paper in both themes.
  muted: "--set-color-foreground-muted-non-text",
  paper: "--set-color-background-default",
  // A neutral a step off the paper, for a ground framed apart from the page.
  subtle: "--set-color-background-subtle",
  yellow: "--set-color-brand-tertiary",
  yellowSupport: "--set-color-brand-support-tertiary",
};

// Past this many device pixels across, draw at a lower whole-number ratio.
const MAX_WIDTH = 4096;

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** The palette as it resolves at the canvas, as canvas and GL values. */
const readPalette = (canvas) => {
  const colors = { rgb: {} };

  for (const [name, token] of Object.entries(COLOR_TOKENS)) {
    const color = resolveSetColor(canvas, token);
    colors[name] = color?.css ?? "transparent";
    colors.rgb[name] = color ? [color.r, color.g, color.b] : [0, 0, 0];
  }

  // The neutrals swap between themes: a dark theme's paper is the darker.
  colors.dark = luminance(colors.rgb.paper) < luminance(colors.rgb.ink);
  // Compared on a change, so one that moves no color costs no redraw.
  colors.key = Object.keys(COLOR_TOKENS)
    .map((name) => colors[name])
    .join();

  return colors;
};

const mount = async (host) => {
  const canvas = host.querySelector("canvas");
  const name = host.dataset.graphic ?? "";
  if (!canvas || !/^[a-z]+$/.test(name)) return;

  const { default: drawing } = await import(`./graphics/${name}.js`);

  const context =
    drawing.type === "webgl"
      ? canvas.getContext("webgl", {
          alpha: false,
          antialias: false,
          preserveDrawingBuffer: true,
        })
      : canvas.getContext("2d", { alpha: false });

  // No context, no picture: give the space back rather than leave a blank.
  if (!context) {
    host.hidden = true;
    return;
  }

  const scene = {
    canvas,
    colors: readPalette(canvas),
    context,
    frame: 0,
    height: 0,
    ratio: 1,
    state: undefined,
    width: 0,
  };

  await drawing.load?.(scene);
  scene.state = drawing.init?.(scene);

  // After the first draw the graphic is marked drawn, for anything laid over
  // the canvas to wait for.
  const draw = () => {
    if (!(scene.width > 0 && scene.height > 0)) return;
    drawing.draw(scene);
    if (!("drawn" in host.dataset)) host.dataset.drawn = "";
  };

  sizeSetCanvas(canvas, {
    aspectRatio: 16 / 9,
    maxWidth: MAX_WIDTH,
    onResize: ({ height, ratio, width }) => {
      Object.assign(scene, { height, ratio, width });
      draw();
    },
  });

  watchSetTokens(canvas, () => {
    const colors = readPalette(canvas);
    if (colors.key === scene.colors.key) return;
    scene.colors = colors;
    draw();
  });

  if (drawing.period) {
    runSetFrames(host, {
      onFrame: (frame) => {
        scene.frame = frame;
        draw();
      },
      period: drawing.period(scene),
    });
  }

  if (drawing.type === "webgl") {
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      scene.state = drawing.init?.(scene);
      draw();
    });
  }
};

/** Draws a graphic, or hides its frame if it can't be drawn. */
export const mountGraphic = (host) =>
  mount(host).catch(() => {
    host.hidden = true;
  });

for (const host of document.querySelectorAll(".docs-graphic[data-graphic]")) {
  mountGraphic(host);
}
