// Matched whole, so names inside are left alone: comments, elements whose text
// isn't prose, and anything already marked. Then single tags, then text.
const HTML_PARTS =
  /<!--[\s\S]*?-->|<(script|style|svg|pre|code)\b[\s\S]*?<\/\1>|<([a-z][\w-]*)\b[^>]*\stranslate="no"[\s\S]*?<\/\2>|<[^>]*>|[^<]+/g;

// "Set the root", "Set it on a container": the verb opens a sentence, and an
// object or a preposition follows, or an element such as `code`.
const SET_VERB =
  /(?:^|[.!?:]\s+)\s*Set(?=\s+(?:an?|each|in|it|its|on|that|the|them|these|this|to|your)\b|\s+$)/g;

// "Monospaced type" is the kind of type, not the consultancy, and
// "Screen-reader" isn't Screen, the image tool.
const NAMES =
  /\b(?:Set System|Set|Monospaced(?! type\b)|Scott Boyle|Screen(?!-)|Berkeley Mono|Holm|Antipode|Clack|Overprint)\b/g;

// The skills and packages are typed as they're written. A lone "set" is the
// skill only as a whole label, or before the word "skill".
const IDENTIFIERS =
  /@monospaced\/[\w-]+|\bset-(?:strict|loose|free)\b|^\s*set\s*$|\bset(?= skill\b)/g;

const mark = (text: string): string => `<span translate="no">${text}</span>`;

const markText = (text: string): string => {
  const verbEnds = new Set(
    [...text.matchAll(SET_VERB)].map((match) => match.index + match[0].length),
  );
  return text
    .replace(NAMES, (name, index: number) =>
      verbEnds.has(index + name.length) ? name : mark(name),
    )
    .replace(IDENTIFIERS, mark);
};

/**
 * Marks names, skill and package names, and code in rendered HTML so that
 * browser translation leaves them as they are. Attributes can't be marked in
 * part, so names in `alt` and `aria-label` stay translatable.
 */
export const protectNames = (html: string): string =>
  html.replace(HTML_PARTS, (part) =>
    part.startsWith("<")
      ? part.replace(
          /^<(pre|code)\b(?![^>]*\stranslate=)/,
          '<$1 translate="no"',
        )
      : markText(part),
  );
