/**
 * Develop: the page's own code, at a glance.
 *
 * The React example from the page below, cropped to its component and the
 * registration after it, and drawn the way an editor's minimap draws code:
 * every character a block on Berkeley Mono's 1:2 cell grid, so each line
 * keeps its length and its indent, and the nesting of the markup reads as
 * shape. Kinds of token keep their own tone: keywords, components and
 * calls in solid ink, other names dithered dense in cyan, strings and
 * literals lighter in ink, comments in the muted neutral, punctuation as
 * small marks. Set within the frame's margins on Set's subtle background,
 * the code meeting them top, left and bottom and cropped at the right.
 *
 * The cyan is Design's set square's, its pair: the brand cyan on a light
 * page, and the light theme's pale supporting cyan on a dark one.
 */
import { createSetDitherPattern } from "/assets/set-core.js";

import { ground, inset, inTheme } from "./frame.js";

// The React example in content/develop.md, kept in step by hand.
const CODE = `import {
  defineSetAll,
  Button,
  Heading,
  Root,
  Stack,
  Text,
} from "@monospaced/set-react";

export function App() {
  return (
    <Root appRoot>
      <Stack gap="sm" responsive>
        <Heading level={1}>Hello</Heading>
        <Text as="p">Set is wired up.</Text>
        <Button label="Continue" />
      </Stack>
    </Root>
  );
}

// Once, at startup.
defineSetAll();`;

const KEYWORDS = new Set(["export", "from", "function", "import", "return"]);
const LITERALS = new Set(["false", "null", "true"]);

// The crop: from the component down, so its nesting fills the frame, and
// closed up, without the blank line before the registration.
const EXCERPT = CODE.split("\n")
  .slice(
    CODE.split("\n").findIndex((line) => line.startsWith("export function")),
  )
  .filter((line) => line.trim());
const LINES = EXCERPT.length;
// A block's height as a share of its line's, like a lowercase letter's.
const BLOCK = 0.5;

/** The code as runs of one kind: [line, column, length, kind]. */
const tokens = () => {
  const runs = [];
  EXCERPT.forEach((line, row) => {
    const pattern = /(\/\/.*$)|("[^"]*")|([A-Za-z_$@/-][\w$@/-]*)|(\d+)|(\S)/g;
    for (const match of line.matchAll(pattern)) {
      const [text, comment, string, word, number] = match;
      // A comment keeps its words apart, like the code around it.
      if (comment) {
        for (const part of comment.matchAll(/\S+/g)) {
          runs.push([row, match.index + part.index, part[0].length, "comment"]);
        }
        continue;
      }
      // A call is a name followed by its bracket.
      const call = word && line[match.index + text.length] === "(";
      const kind =
        string || LITERALS.has(word)
          ? "string"
          : word
            ? KEYWORDS.has(word) || call || /^[A-Z]/.test(word)
              ? "keyword"
              : "name"
            : number
              ? "name"
              : "mark";
      runs.push([row, match.index, text.length, kind]);
    }
  });
  return runs;
};

export default {
  type: "2d",

  init() {
    return { runs: tokens() };
  },

  draw({ canvas, colors, context, height, state, width }) {
    const box = inset(width, height);
    const cyan = colors.dark
      ? (inTheme(canvas, "light", "--set-color-brand-support") ?? colors.cyan)
      : colors.cyan;
    const { x: left, y: top } = box;

    // Lines spaced so the first block meets the top margin and the last the
    // bottom; cells are half as wide as a line is tall.
    const line = box.height / (LINES - 1 + BLOCK);
    const cellWidth = line / 2;
    const dither = Math.max(1, Math.round(width / 480));
    const fills = {
      comment: colors.muted,
      keyword: colors.ink,
      mark: colors.ink,
      name: createSetDitherPattern(context, {
        cell: dither,
        color: cyan,
        tone: 0.75,
      }),
      string: createSetDitherPattern(context, {
        cell: dither,
        color: colors.ink,
        tone: 0.44,
      }),
    };

    ground(context, colors, width, height);

    // Cropped at the right margin.
    context.save();
    context.beginPath();
    context.rect(left, top, box.width, box.height);
    context.clip();

    for (const [row, column, length, kind] of state.runs) {
      const x = Math.round(left + column * cellWidth);
      const end = Math.round(left + (column + length) * cellWidth);
      // Every block stands on its line's baseline, punctuation as a lower
      // mark, so the last line meets the bottom margin whatever it holds.
      const bottom = Math.round(top + (row + BLOCK) * line);
      const tall = kind === "mark" ? BLOCK / 2 : BLOCK;
      const y = Math.round(bottom - line * tall);
      // Characters in a run join; runs part by the gap of a space.
      const gap = kind === "mark" ? Math.round(cellWidth * 0.3) : 0;
      context.fillStyle = fills[kind];
      context.fillRect(x + gap, y, end - x - gap * 2, Math.max(1, bottom - y));
    }
    context.restore();
  },
};
