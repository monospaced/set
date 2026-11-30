/**
 * Imagery page metadata and hero content, available as `data.imagery.*`.
 */
export default {
  strapline:
    "Set's images are drawn graphics made from the system's own materials, and photographs given the brand treatment made with [Screen](https://screen.monospaced.com).",
  title: "Imagery",
} as const;

export type ImageryData = typeof import("./imagery").default;
