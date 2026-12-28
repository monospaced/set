const NAMES =
  "Built with Set|Set System|Set|Monospaced|Screen|Holm|Antipode|Clack|Overprint|set(?:-strict|-loose|-free)?";

// Matched whole so nothing inside is touched: elements whose text isn't prose.
// Then a heading or label that is only a name, or the link that opens a caption.
const TARGETS = new RegExp(
  [
    String.raw`<(script|style|svg)\b[\s\S]*?</\1>`,
    String.raw`<pre\b[\s\S]*?</pre>`,
    String.raw`<(h[1-6]|span)\b[^>]*>\s*(?:${NAMES})\s*</\2>`,
    String.raw`(?<=<figcaption\b[^>]*>(?:<span\b[^>]*>)?)<a\b[^>]*>(?:${NAMES})</a>`,
  ].join("|"),
  "g",
);

/**
 * Marks code blocks, and names that stand alone, in rendered HTML so that browser
 * translation leaves them as they are. Names inside sentences are left
 * unmarked: Google Translate splits a sentence at a marked name, which drops
 * the spaces around it and translates each side separately.
 */
export const protectNames = (html: string): string =>
  html.replace(TARGETS, (part) =>
    /^<(?:script|style|svg)\b/.test(part) || /^<[^>]*\stranslate=/.test(part)
      ? part
      : part.replace(/^<[a-z][a-z0-9]*/, '$& translate="no"'),
  );
