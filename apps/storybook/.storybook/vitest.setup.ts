import * as a11yAddonAnnotations from "@storybook/addon-a11y/preview";
import { setProjectAnnotations } from "@storybook/web-components-vite";
import { beforeAll, inject } from "vitest";

import * as previewAnnotations from "./preview";

declare module "vitest" {
  interface ProvidedContext {
    storyGlobals?: { brand: string; surface: string };
  }
}

const annotations = setProjectAnnotations([
  a11yAddonAnnotations,
  previewAnnotations,
  { initialGlobals: inject("storyGlobals") ?? {} },
]);

beforeAll(annotations.beforeAll);
