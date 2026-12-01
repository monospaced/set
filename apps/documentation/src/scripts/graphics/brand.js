/**
 * Brand: the logo, on its own.
 *
 * The canvas is the ground: a field of the brand cyan, the light theme's in
 * either, as the logo images below it are (`renderGraphic` locks the
 * graphic to the light theme). Over it sits Set's own Logo component, the
 * primary logo in its neutral, locked to white, so it's never redrawn or
 * recolored, with its boot animation: see `renderGraphic` and
 * `.docs-graphic-logo` for where it goes.
 */
export default {
  type: "2d",

  draw({ colors, context, height, width }) {
    context.fillStyle = colors.cyan;
    context.fillRect(0, 0, width, height);
  },
};
