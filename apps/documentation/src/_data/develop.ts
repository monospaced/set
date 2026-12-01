/**
 * Develop page metadata and hero content, available as `data.develop.*`.
 */
export default {
  strapline:
    "Building in Monospaced's visual brand identity with Set: what to install, and how to set it up.",
  title: "Develop",
} as const;

export type DevelopData = typeof import("./develop").default;
