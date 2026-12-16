/**
 * Brand: the logo, on its own.
 *
 * The canvas is the ground: a field of the brand cyan, in the page's theme.
 * Over it sits Set's own Logo component, the primary logo in its neutral,
 * white on the light theme's cyan and black on the dark theme's, with its
 * boot animation: see `renderGraphic` and `.docs-graphic-logo` for where
 * it goes.
 */
export default {
  type: "2d",

  draw({ colors, context, height, width }) {
    context.fillStyle = colors.cyan;
    context.fillRect(0, 0, width, height);
  },
};
