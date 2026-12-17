/**
 * Typestract: an abstract typed on the grid.
 *
 * Typewriter concrete poetry, as Dom Sylvester Houédard made it: no words,
 * only a figure built by typing one character over and over, moving the
 * carriage a step each line, and typing over what is there. Three leaning
 * sheets step down the page, each a block of one character set a column
 * further over on every line: hyphens in ink, bars in cyan, hyphens again,
 * the two colors a typewriter's ribbon gave. Where a sheet lies over
 * another the characters are struck one over the other, and a hyphen under
 * a bar makes a cross. Nothing is drawn but characters, on a page of 96
 * columns by 27 lines of the 1:2 cell. On Set's subtle background.
 */
import { ground } from "./frame.js";

// The page, in characters: the frame's 16:9 in 1:2 cells.
const COLUMNS = 96;
const LINES = 27;
// A sheet, in characters and lines. Each line starts a column further left
// than the one above.
const SHEET = { columns: 30, lines: 13 };
// The sheets, back to front: what each is typed in, its ink, and where its
// bottom line starts.
const SHEETS = [
  { character: "-", column: 6, ink: "ink", line: 2 },
  { character: "|", column: 27, ink: "cyan", line: 7 },
  { character: "-", column: 48, ink: "ink", line: 12 },
];
// The characters' size, as a share of the line, and weight: heavier on a
// light page, where dark strokes on light read thinner than the reverse.
const TYPE = { size: 0.9, weight: { dark: 500, light: 800 } };

export default {
  type: "2d",

  async load({ canvas }) {
    const family = getComputedStyle(canvas).fontFamily;
    const characters = SHEETS.map((sheet) => sheet.character).join("");
    await Promise.all(
      Object.values(TYPE.weight).map((weight) =>
        document.fonts.load(`${weight} 1em ${family}`, characters),
      ),
    );
  },

  init({ canvas }) {
    return { family: getComputedStyle(canvas).fontFamily };
  },

  draw({ colors, context, height, state, width }) {
    const line = height / LINES;
    const character = width / COLUMNS;

    ground(context, colors, width, height);

    const weight = colors.dark ? TYPE.weight.dark : TYPE.weight.light;
    context.font = `${weight} ${TYPE.size * line}px ${state.family}`;
    context.textAlign = "center";
    context.textBaseline = "middle";

    for (const sheet of SHEETS) {
      context.fillStyle = colors[sheet.ink];
      for (let row = 0; row < SHEET.lines; row += 1) {
        const lean = SHEET.lines - 1 - row;
        const middle = Math.round((sheet.line + row + 0.5) * line);
        for (let column = 0; column < SHEET.columns; column += 1) {
          context.fillText(
            sheet.character,
            Math.round((sheet.column + lean + column + 0.5) * character),
            middle,
          );
        }
      }
    }
  },
};
