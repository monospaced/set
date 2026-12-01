import { pathToFileURL } from "node:url";

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("ts", {
    read: false,
    parser: async (filePath) => {
      const mod = await import(pathToFileURL(filePath).href);
      return mod.default;
    },
  });

  eleventyConfig.addExtension("11ty.ts", { key: "11ty.js" });

  eleventyConfig.addPassthroughCopy({
    "node_modules/@monospaced/set-core/dist/core-mnsp.css":
      "assets/set-core.css",
    "node_modules/@monospaced/set-core/dist/index.js": "assets/set-core.js",
    "node_modules/@monospaced/set-assets/src/favicons": "assets/favicons",
    "node_modules/@monospaced/set-assets/src/fonts": "assets/fonts",
    "node_modules/@monospaced/set-assets/src/fonts.css": "assets/fonts.css",
    "../storybook/storybook-static": "storybook",
    // The one-shot pages are complete documents of their own.
    "src/built-with-set": "built-with-set",
    "src/images": "images",
    "src/scripts": "assets/scripts",
    "src/styles": "assets/styles",
    "src/_headers": "_headers",
    "src/_redirects": "_redirects",
  });

  return {
    dir: {
      includes: "_includes",
      input: "src",
      output: "dist",
    },
    htmlTemplateEngine: false,
    templateFormats: ["11ty.ts"],
  };
}
