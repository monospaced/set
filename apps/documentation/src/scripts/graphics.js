/**
 * Foundation page graphics: one drawn poster per page, in canvas or WebGL.
 *
 * This file is the harness. It finds each `.docs-graphic`, loads the drawing
 * named by `data-graphic` from ./graphics/, and owns everything the drawings
 * share: sizing at device resolution, colors read from Set's tokens and read
 * again when the theme changes, and the clock for any that move.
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
 *   period  optional, for a drawing that moves: seconds per frame
 *   draw    paints the picture from the scene it is given, at scene.frame;
 *           frame 0 is the designed still
 */

const COLOR_TOKENS = {
  cyan: "--set-color-brand-primary",
  cyanSupport: "--set-color-brand-support",
  ink: "--set-color-foreground-default",
  magenta: "--set-color-brand-secondary",
  magentaSupport: "--set-color-brand-support-secondary",
  // A neutral for shapes that recede, between ink and paper in both themes.
  muted: "--set-color-foreground-muted-non-text",
  paper: "--set-color-background-default",
  // Body copy's ink: a touch softer than the default foreground.
  prose: "--set-color-foreground-prose",
  yellow: "--set-color-brand-tertiary",
  yellowSupport: "--set-color-brand-support-tertiary",
};

// Past this many device pixels across, draw at a lower whole-number ratio.
const MAX_WIDTH = 4096;

const darkScheme = matchMedia("(prefers-color-scheme: dark)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Resolves color tokens in the host's own context, as canvas and GL values. */
const createPalette = (host) => {
  const probe = document.createElement("span");
  probe.hidden = true;
  host.append(probe);

  const swatch = document.createElement("canvas");
  swatch.width = 1;
  swatch.height = 1;
  const swatchContext = swatch.getContext("2d", { willReadFrequently: true });

  return () => {
    const colors = { rgb: {} };

    for (const [name, token] of Object.entries(COLOR_TOKENS)) {
      probe.style.color = `var(${token})`;
      swatchContext.clearRect(0, 0, 1, 1);
      swatchContext.fillStyle = getComputedStyle(probe).color;
      swatchContext.fillRect(0, 0, 1, 1);
      const [r, g, b] = swatchContext.getImageData(0, 0, 1, 1).data;
      colors[name] = `rgb(${r} ${g} ${b})`;
      colors.rgb[name] = [r / 255, g / 255, b / 255];
    }

    // The neutrals swap between themes. Some drawings need the lighter or
    // darker one whichever theme is showing.
    colors.dark = luminance(colors.rgb.paper) < luminance(colors.rgb.ink);
    const [light, shade] = colors.dark ? ["ink", "paper"] : ["paper", "ink"];
    colors.light = colors[light];
    colors.shade = colors[shade];
    colors.rgb.light = colors.rgb[light];
    colors.rgb.shade = colors.rgb[shade];
    // Compared on a theme change, so a change that moves no color is free.
    colors.key = Object.keys(COLOR_TOKENS)
      .map((name) => colors[name])
      .join();

    return colors;
  };
};

/**
 * The clock for a drawing that moves. Frames are counted from the designed
 * still at frame 0, so a pause resumes where it stopped and reduced motion
 * returns to the still. Only a change of frame redraws.
 */
const animate = (host, drawing, scene, draw) => {
  const period = drawing.period(scene) * 1000;
  if (!(period > 0)) return;

  let visible = false;
  let request = 0;
  let start;

  const tick = (now) => {
    start ??= now - scene.frame * period;
    const frame = Math.floor((now - start) / period);
    if (frame !== scene.frame) {
      scene.frame = frame;
      draw();
    }
    request = requestAnimationFrame(tick);
  };

  const update = () => {
    if (visible && !document.hidden && !reducedMotion.matches) {
      request ||= requestAnimationFrame(tick);
      return;
    }

    cancelAnimationFrame(request);
    request = 0;
    start = undefined;
    if (reducedMotion.matches && scene.frame !== 0) {
      scene.frame = 0;
      draw();
    }
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(host);
  document.addEventListener("visibilitychange", update);
  reducedMotion.addEventListener("change", update);
};

const mount = async (host) => {
  const canvas = host.querySelector("canvas");
  const name = host.dataset.graphic ?? "";
  if (!canvas || !/^[a-z]+$/.test(name)) return;

  const { default: drawing } = await import(`./graphics/${name}.js`);
  const token = (property) =>
    getComputedStyle(host).getPropertyValue(property).trim();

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

  const readPalette = createPalette(host);
  const scene = {
    canvas,
    colors: readPalette(),
    context,
    frame: 0,
    height: 0,
    ratio: 1,
    state: undefined,
    token,
    width: 0,
  };

  await drawing.load?.(scene);
  scene.state = drawing.init?.(scene);

  const draw = () => {
    if (scene.width > 0 && scene.height > 0) drawing.draw(scene);
  };

  const resize = (deviceWidth) => {
    const cssWidth = host.clientWidth;
    if (cssWidth === 0) return;

    const density = window.devicePixelRatio || 1;
    let ratio = density;
    if (cssWidth * ratio > MAX_WIDTH) {
      ratio = Math.max(1, Math.floor(MAX_WIDTH / cssWidth));
    }

    // The observer reports exact device pixels; use them when drawing at the
    // display's own density so every canvas pixel is one device pixel.
    const width =
      ratio === density && deviceWidth
        ? deviceWidth
        : Math.round(cssWidth * ratio);
    const height = Math.round((width * 9) / 16);
    if (width === scene.width && height === scene.height) return;

    canvas.width = width;
    canvas.height = height;
    scene.width = width;
    scene.height = height;
    scene.ratio = width / cssWidth;
    draw();
  };

  new ResizeObserver(([entry]) => {
    resize(entry.devicePixelContentBoxSize?.[0]?.inlineSize);
  }).observe(host);
  resize();

  // Theme: the lightswitch stamps the root, the system flips the scheme.
  const retheme = () => {
    const colors = readPalette();
    if (colors.key === scene.colors.key) return;
    scene.colors = colors;
    draw();
  };
  const root = host.closest(".set");
  if (root) new MutationObserver(retheme).observe(root, { attributes: true });
  darkScheme.addEventListener("change", retheme);

  if (drawing.period) animate(host, drawing, scene, draw);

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

for (const host of document.querySelectorAll(".docs-graphic[data-graphic]")) {
  mount(host).catch(() => {
    host.hidden = true;
  });
}
