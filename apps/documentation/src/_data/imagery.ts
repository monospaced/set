/**
 * Imagery page metadata and hero content, available as `data.imagery.*`.
 */
export default {
  strapline:
    "Set's images are photographs given a brand treatment with [Screen](https://screen.monospaced.com), and drawn graphics made from the system's own materials.",
  title: "Imagery",
} as const;

export type ImageryData = typeof import("./imagery").default;
