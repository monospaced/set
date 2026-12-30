#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";

import { resolveAllContextPermutations } from "./resolve-context-tree.mjs";

/**
 * Pipeline stage that resolves every context permutation of one resolver.
 *
 * Writes the alias-resolved token trees, keyed by context ID, that the CSS and
 * JSON stages both read.
 */

const cwd = process.cwd();

/**
 * Parses required CLI flags and validates invocation shape.
 *
 * @param {string[]} argv
 * @returns {Record<string, string>}
 */
function parseArgs(argv) {
  const args = {};

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "--resolver") args.resolver = argv[i + 1];
    if (arg === "--out") args.out = argv[i + 1];
  }

  if (typeof args.resolver !== "string" || typeof args.out !== "string") {
    throw new Error(
      "Usage: node scripts/pipeline/resolve-contexts.mjs --resolver <resolver.json> --out <resolved.json>",
    );
  }

  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const resolverPath = path.resolve(cwd, args.resolver);
  const outPath = path.resolve(cwd, args.out);
  const tmpDir = path.join(cwd, "build", "tmp");

  await fs.rm(tmpDir, { recursive: true, force: true });
  await fs.mkdir(tmpDir, { recursive: true });
  await fs.mkdir(path.dirname(outPath), { recursive: true });

  const resolvedById = await resolveAllContextPermutations({
    cwd,
    resolverPath,
    tmpDir,
  });

  await fs.writeFile(outPath, `${JSON.stringify(resolvedById)}\n`, "utf8");
  await fs.rm(tmpDir, { recursive: true, force: true });

  console.log(`Wrote resolved contexts: ${path.relative(cwd, outPath)}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
