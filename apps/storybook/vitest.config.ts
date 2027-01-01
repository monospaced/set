import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

import type { SetBrand } from "../../packages/core/src/components/root/root.ts";
import type { SetSurfaceVariant } from "../../packages/core/src/components/surface/surface.ts";

// Records, so that a brand or surface missing here is a type error.
const brands = Object.keys({
  mnsp: true,
  wrfr: true,
} satisfies Record<SetBrand, true>);

const surfaces = Object.keys({
  default: true,
  brandSubtle: true,
  brand: true,
  brandSecondary: true,
  brandTertiary: true,
} satisfies Record<SetSurfaceVariant, true>);

/* Themes are set by the browser's color scheme, not the `theme` global, so
   that stories with `withTheme: false` are tested in both. */
const instances = brands.flatMap((brand) =>
  (["light", "dark"] as const).flatMap((colorScheme) =>
    surfaces.map((surface) => ({
      browser: "chromium" as const,
      name: `storybook:${brand}:${colorScheme}:${surface}`,
      provide: { storyGlobals: { brand, surface } },
      provider: playwright({ contextOptions: { colorScheme } }),
    })),
  ),
);

/* Storybook's own test panel keeps one result per story, so it runs only the
   default context. */
const isStorybookUi = process.env.VITEST_STORYBOOK === "true";

export default defineConfig({
  plugins: [storybookTest({ configDir: ".storybook" })],
  test: {
    browser: {
      enabled: true,
      headless: true,
      instances: isStorybookUi ? [{ browser: "chromium" }] : instances,
      provider: playwright(),
    },
    name: "storybook",
    setupFiles: [".storybook/vitest.setup.ts"],
  },
});
