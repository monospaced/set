import path from "node:path";

import target from "@monospaced/set-config/browserslist/esbuild";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target,
    lib: {
      cssFileName: "core",
      entry: path.resolve(__dirname, "src/build.ts"),
      fileName: () => "index.js",
      formats: ["es"],
    },
    sourcemap: true,
  },
});
