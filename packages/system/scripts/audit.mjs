#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Audits color contrast across every brand, theme and surface.
 *
 * Checks the resolved values in the published tokens JSON against WCAG AA
 * minimums, so tuning a primitive can't silently break a surface. Active
 * (pressed) colors aren't checked.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const tokensDist = path.resolve(pkgRoot, "../tokens/dist");

const BRANDS = ["mnsp", "wrfr"];

const TEXT_MIN = 4.5;
const NON_TEXT_MIN = 3;
// WCAG technique G183: a link told apart from its text by color alone.
const LINK_IN_TEXT_MIN = 3;

const INTENTS = ["info", "success", "warning", "danger"].map(
  (intent) => `intent.${intent}`,
);

const BRAND_COLORS = ["brand.primary", "brand.secondary", "brand.tertiary"];

const PROSE_LINKS = ["interactive.prose.default", "interactive.prose.visited"];

const TEXT = [
  "foreground.default",
  "foreground.prose",
  "foreground.muted.text",
  "interactive.default",
  "interactive.visited",
  "interactive.hover",
  "interactive.neutral.default",
  "interactive.neutral.visited",
  "interactive.neutral.hover",
  ...PROSE_LINKS,
  "interactive.prose.hover",
  ...INTENTS.map((intent) => `${intent}.default`),
];

const NON_TEXT = [
  "foreground.muted.non-text",
  "border.strong",
  "interactive.focus",
  "interactive.neutral.focus",
  "interactive.prose.focus",
];

// Fills that carry `foreground.contrast`.
const FILLS = [
  ...BRAND_COLORS,
  "interactive.default",
  "interactive.hover",
  "interactive.neutral.default",
  "interactive.neutral.hover",
  ...INTENTS.map((intent) => `${intent}.default`),
  "avatar.default",
  ...Array.from({ length: 9 }, (_, index) => `avatar.0${index + 1}`),
];

// The surfaces whose page is a saturated brand color. The brand colors are
// documented there as for large text or non-text only.
const PLATE = /Brand(Secondary|Tertiary)?$/;

/**
 * Composites a color over an opaque backdrop, rounded to the 8-bit channels a
 * screen shows.
 *
 * @param {{ components: number[], alpha?: number }} color
 * @param {{ components: number[] }} backdrop
 * @returns {{ components: number[] }}
 */
function over({ components, alpha = 1 }, backdrop) {
  return {
    components: components.map((channel, index) => {
      const mixed = channel * alpha + backdrop.components[index] * (1 - alpha);
      return Math.round(mixed * 255) / 255;
    }),
  };
}

/**
 * WCAG relative luminance of an opaque sRGB color.
 *
 * @param {{ components: number[] }} color
 * @returns {number}
 */
function luminance({ components }) {
  const [r, g, b] = components.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG contrast ratio of a color on an opaque backdrop.
 *
 * @param {{ components: number[], alpha?: number }} color
 * @param {{ components: number[] }} backdrop
 * @returns {number}
 */
function contrast(color, backdrop) {
  const [lighter, darker] = [
    luminance(over(color, backdrop)),
    luminance(backdrop),
  ].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Creates a lookup for token values as they apply in one theme context,
 * outside forced colors.
 *
 * @param {Record<string, any>} tokens
 * @param {string} theme
 * @returns {(name: string) => any}
 */
function createLookup(tokens, theme) {
  return (name) => {
    const token = tokens[name];
    if (!token) throw new Error(`Unknown token: ${name}`);

    const entry =
      token.byTheme?.[theme] ??
      token.byContext?.[`theme=${theme},forcedColors=off`] ??
      token;
    return entry.$value;
  };
}

/**
 * Checks every pairing in one theme context.
 *
 * @param {Record<string, any>} tokens
 * @param {string} theme
 * @returns {Array<{ pair: string, ratio: number, min: number }>}
 */
function auditTheme(tokens, theme) {
  const value = createLookup(tokens, theme);
  const color = (name) => value(`color.${name}`);
  const results = [];
  const check = (name, backdropName, backdrop, min) => {
    results.push({
      pair: `${name} on ${backdropName}`,
      ratio: contrast(color(name), backdrop),
      min,
    });
  };

  const page = color("background.default");
  const panel = over(color("background.panel"), page);
  const subtle = color("background.subtle");
  const backdrops = {
    page,
    panel,
    "subtle on page": over(subtle, page),
    "subtle on panel": over(subtle, panel),
  };
  const linksUnderlined =
    value("effect.prose-link.default.decoration.line") === "underline";

  for (const [backdropName, backdrop] of Object.entries(backdrops)) {
    for (const name of TEXT) check(name, backdropName, backdrop, TEXT_MIN);
    for (const name of NON_TEXT) {
      check(name, backdropName, backdrop, NON_TEXT_MIN);
    }
    for (const name of BRAND_COLORS) {
      const min = PLATE.test(theme) ? NON_TEXT_MIN : TEXT_MIN;
      check(name, backdropName, backdrop, min);
    }

    if (!linksUnderlined) {
      const text = over(color("foreground.prose"), backdrop);
      for (const name of PROSE_LINKS) {
        check(name, `prose text, ${backdropName}`, text, LINK_IN_TEXT_MIN);
      }
    }
  }

  for (const [backdropName, backdrop] of Object.entries({ page, panel })) {
    for (const intent of INTENTS) {
      const fill = over(color(`${intent}.subtle`), backdrop);
      const fillName = `${intent}.subtle, ${backdropName}`;
      check("foreground.default", fillName, fill, TEXT_MIN);
      check("foreground.prose", fillName, fill, TEXT_MIN);
      check(`${intent}.default`, fillName, fill, TEXT_MIN);
    }
    for (const name of FILLS) {
      const fill = over(color(name), backdrop);
      check("foreground.contrast", `${name}, ${backdropName}`, fill, TEXT_MIN);
    }
  }

  return results;
}

async function readJson(filePath) {
  return JSON.parse(await fs.readFile(filePath, "utf8"));
}

async function main() {
  const failures = [];
  let count = 0;

  for (const brand of BRANDS) {
    const { tokens } = await readJson(
      path.join(tokensDist, `set.${brand}.tokens.json`),
    );
    const resolver = await readJson(
      path.join(pkgRoot, "resolver", `${brand}.resolver.json`),
    );

    for (const theme of Object.keys(resolver.modifiers.theme.contexts)) {
      for (const result of auditTheme(tokens, theme)) {
        count += 1;
        if (result.ratio < result.min) {
          failures.push({ brand, theme, ...result });
        }
      }
    }
  }

  if (failures.length > 0) {
    for (const { brand, theme, pair, ratio, min } of failures) {
      // Rounded down, so a near miss never reads as a pass.
      const shown = (Math.floor(ratio * 100) / 100).toFixed(2);
      console.error(`${brand} ${theme}: ${pair} is ${shown}, needs ${min}`);
    }
    throw new Error(`Contrast audit failed: ${failures.length} of ${count}.`);
  }

  console.log(`Contrast audit passed: ${count} pairings.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
