import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// The runtime helpers need a real browser: computed style, canvas pixels,
// media queries and observers.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          environment: "jsdom",
          exclude: ["src/**/*.browser.test.ts"],
          include: ["src/**/*.test.ts"],
          name: "unit",
        },
      },
      {
        test: {
          browser: {
            enabled: true,
            headless: true,
            instances: [{ browser: "chromium" }],
            provider: playwright(),
          },
          include: ["src/**/*.browser.test.ts"],
          name: "browser",
        },
      },
    ],
  },
});
