/**
 * The drawn graphics: one 16:9 poster per page that has one, drawn by
 * `src/scripts/graphics/<name>.js` through the harness in
 * `src/scripts/graphics.js`.
 */
import {
  escapeHtml,
  renderSetDivider,
  renderSetLogo,
} from "@monospaced/set-core";

export type DocsGraphic =
  | "brand"
  | "breakpoint"
  | "built"
  | "color"
  | "components"
  | "design"
  | "develop"
  | "effect"
  | "floppy"
  | "imagery"
  | "layout"
  | "motion"
  | "radius"
  | "separations"
  | "skills"
  | "spacing"
  | "teapot"
  | "typestract"
  | "typography";

/**
 * Each graphic as assistive tech reads it: one sentence on what's in the
 * picture. The drawing's own comment says how it's made.
 */
const GRAPHIC_LABELS: Record<DocsGraphic, string> = {
  brand: "The Monospaced logo, the wordmark beside the logomark.",
  breakpoint:
    "A phone, a tablet, a laptop and a monitor in a row, each showing the same page reflowed to its width.",
  built:
    "A stack of three screens, one on another: cyan at the back, a grey grain in the middle, and at the front a page in the opposite shade to the rest, with a heading bar and a cyan disc.",
  color:
    "Three dithered spheres in cyan, magenta and yellow, receding like planets.",
  components:
    "Three microchips with grey pins on a circuit board, joined by cyan traces that turn at right angles and run off the edges to round pads.",
  design:
    "A translucent cyan set square standing on a ruler, pencil lines on the paper showing through it and a fresh line drawn along its long edge.",
  develop:
    "Lines of code drawn as blocks on a grid of character cells, indented by their nesting, the names among them in cyan.",
  effect:
    "A large square lifted off the page, its soft shadow drawn as a dither.",
  floppy:
    "A five and a quarter inch floppy disk sliding out of a clear cyan sleeve: a square black jacket with a cyan label, a round hub window and the slot the drive reads through.",
  imagery: "A sun setting over water, drawn in a two-level dither.",
  layout: "Planes of ink and dithered tone on a twelve-column grid.",
  motion:
    "Blocks stepping back and forth across a grid of dots on an ease-in-out curve.",
  radius: "Two vast rounded squares, one corner of each in view.",
  separations:
    "A cube printed as three plates of colored dots, cyan, magenta and yellow, slightly out of register so each ink shows on its own at the edges, with a register mark at either side.",
  skills:
    "A stack of punched computer cards, an ink one on top of two cyan ones, its rectangular holes showing the cyan through them.",
  spacing:
    "One square repeated on a grid, the gaps growing through Set's spacing scale toward the centre.",
  teapot:
    "A teapot, the standard test object of early computer graphics, turning on the spot: shaded in square pixels of two cyans, with a dithered shadow.",
  typestract:
    "An abstract figure typed in single characters: three leaning sheets stepping down the page, hyphens in black and bars in cyan, making crosses where one is typed over another.",
  typography:
    'A giant "Aa" made of small letter a\'s, heavy inside and thin outside.',
};

/**
 * Set's own components laid over a graphic's canvas, for the parts the
 * canvas shouldn't redraw: Brand's logo, with its boot animation.
 */
const GRAPHIC_LAYERS: Partial<Record<DocsGraphic, () => string>> = {
  // The logo's neutral is white on the light theme's cyan and black on the
  // dark theme's, the reverse of the page, so there is one logo per scheme,
  // each locked to the other theme as a Surface's `contentTheme` locks its
  // content. Only the one for the current scheme is shown.
  brand: () =>
    (
      [
        ["light", "dark"],
        ["dark", "light"],
      ] as const
    )
      .map(
        ([scheme, contentTheme]) =>
          `<div class="docs-graphic-logo" data-scheme="${scheme}"><div data-set-surface="default" data-set-content-theme="${contentTheme}">${renderSetLogo(
            {
              animated: true,
              label: "Monospaced",
              size: "fill",
              tone: "neutral",
            },
          )}</div></div>`,
      )
      .join(""),
};

/**
 * Canvases set on a Set surface, as a Surface component sets its content,
 * so the drawing reads its tokens there. None at present: Brand's cyan field
 * follows the page's theme.
 */
const GRAPHIC_SURFACES: Partial<
  Record<DocsGraphic, { contentTheme?: "dark" | "light"; surface: string }>
> = {};

/** A graphic's surface, as attributes. */
const surfaceAttributes = (graphic: DocsGraphic): string => {
  const context = GRAPHIC_SURFACES[graphic];
  if (!context) return "";
  const theme = context.contentTheme
    ? ` data-set-content-theme="${context.contentTheme}"`
    : "";
  return ` data-set-surface="${context.surface}"${theme}`;
};

/**
 * The graphics that keep moving, which their drawings do by giving a frame
 * period. Marked in the markup so the layout knows the page autoplays.
 */
const GRAPHIC_LOOPS: ReadonlySet<DocsGraphic> = new Set(["motion", "teapot"]);

export const isDocsGraphic = (name: string): name is DocsGraphic =>
  Object.hasOwn(GRAPHIC_LABELS, name);

/** The harness's script: a module, so it runs once however many graphics a page has. */
export const GRAPHICS_SCRIPT = `<script type="module" src="/assets/scripts/graphics.js"></script>`;

const renderFrame = (graphic: DocsGraphic, attributes: string): string =>
  `<div class="docs-graphic" data-graphic="${graphic}"${GRAPHIC_LOOPS.has(graphic) ? " data-loops" : ""} ${attributes}>
    <canvas${surfaceAttributes(graphic)}></canvas>${GRAPHIC_LAYERS[graphic]?.() ?? ""}
  </div>`;

/**
 * A 16:9 poster drawn in canvas or WebGL by the page's script: one image to
 * assistive tech, with its label. Without scripting, a divider stands in
 * rather than an empty frame.
 */
export const renderGraphic = (graphic: DocsGraphic): string =>
  `${renderFrame(graphic, `role="img" aria-label="${escapeHtml(GRAPHIC_LABELS[graphic])}"`)}
  <noscript>
    <style>.docs-graphic { display: none; }</style>
    ${renderSetDivider({ tone: "brand" })}
  </noscript>
  ${GRAPHICS_SCRIPT}`;

/**
 * A graphic inside the link to its page, hidden from assistive tech, which
 * reads the link. The page adds `GRAPHICS_SCRIPT` once.
 */
export const renderGraphicThumbnail = (graphic: DocsGraphic): string =>
  renderFrame(graphic, `aria-hidden="true"`);
