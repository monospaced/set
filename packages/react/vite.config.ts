import path from "node:path";

import target from "@monospaced/set-config/browserslist/esbuild";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target,
    lib: {
      entry: path.resolve(__dirname, "src/index.ts"),
      fileName: () => "index.js",
      formats: ["es"],
    },
    rollupOptions: {
      external: [
        "react",
        "react/jsx-runtime",
        "react-dom",
        "@monospaced/set-core",
      ],
    },
    sourcemap: true,
  },
});
