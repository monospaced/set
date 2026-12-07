export default {
  extends: ["@monospaced/set-config/stylelint"],
  ignoreFiles: [
    "**/build/**",
    "**/dist/**",
    "**/storybook-static/**",
    "packages/config/set.catalog.css",
    // Pinned copies of core's built CSS, for the frozen one-shot pages.
    "apps/documentation/src/built-with-set/styles/**",
  ],
};
