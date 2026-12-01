/**
 * Develop page metadata and hero content, available as `data.develop.*`.
 */
export default {
  strapline:
    "Set is a code-first design system distributed as npm packages for websites, web applications, and design-in-browser workflows.",
  title: "Develop",
} as const;

export type DevelopData = typeof import("./develop").default;
