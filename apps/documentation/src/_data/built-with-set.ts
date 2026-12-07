/**
 * Built with Set page metadata and content, available as
 * `data["built-with-set"].*`.
 */

export interface OneShot {
  /** Alt text for the screenshot. */
  alt: string;
  /** The mode it was built in; links to that mode's skill page. */
  mode: "strict" | "loose" | "free";
  name: string;
  /** A qualifier on the mode, such as "drawn graphic only". */
  note?: string;
  /** Folder under `src/built-with-set/`. */
  slug: string;
  /** Screenshot, 16:9 at 1440 wide. */
  src: string;
}

export interface Production {
  /** Alt text for the screenshot. */
  alt: string;
  /** What it is, after its name in the caption. */
  description: string;
  href: string;
  name: string;
  /** Screenshot, 16:9 at 1440 wide. */
  src: string;
}

/** Each section's opening, as markdown. Its figures follow it. */
const productionBody = "## In production";
const experimentsBody = "## Design experiments";

const production: Production[] = [
  {
    alt: "This site's home page, in the dark theme: Set System set huge over a treated photograph of trees in cyan, a sentence on what Set is beside it, and the list of pages down the side.",
    description: "Set's own documentation.",
    href: "/",
    name: "This site",
    src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto,w_2560/set--16x9--1440--dark.png",
  },
  {
    alt: "The Monospaced home page: the logo over a treated photograph of clouds in cyan, with the line Design systems consultancy below it.",
    description: "consultancy website.",
    href: "https://monospaced.com",
    name: "Monospaced",
    src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto,w_2560/monospaced--16x9--1440--dark.png",
  },
  {
    alt: "Screen, in the dark theme: a photograph of leaves treated in magenta, with controls for color, tone, motion, ratio and resolution beside it.",
    description: "Monospaced's brand image tool.",
    href: "https://screen.monospaced.com",
    name: "Screen",
    src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto,w_2560/screen--16x9--1440--dark.png",
  },
];

const oneShots: OneShot[] = [
  {
    alt: "The Holm overview, in the dark theme: a battery at 68% charged as a row of cyan cells, a 24-hour chart of solar against street demand, and panels for your share, selling back and preferences.",
    mode: "strict",
    name: "Holm",
    slug: "holm",
    src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto,w_2560/holm--16x9--1440--dark.png",
  },
  {
    alt: "The Antipode landing page: the headline Every write lands twice beside a globe drawn in dots, with four pairs of regions joined by dotted lines through its centre, and a row of live stats below.",
    mode: "loose",
    name: "Antipode",
    slug: "antipode",
    src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto,w_2560/antipode--16x9--1440--dark.png",
  },
  {
    alt: "The Clack library: a flip-dot board playing a loop above the heading Loops for a board of 512 dots, with a tray of nine loops in rotation and a Send to board button.",
    mode: "free",
    name: "Clack",
    slug: "clack",
    src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto,w_2560/clack--16x9--1440--dark.png",
  },
  {
    alt: "The Overprint programme: the name set huge across the page, the date and venue below, and a halftone disc rising from the bottom edge.",
    mode: "free",
    name: "Overprint",
    note: "drawn graphic only",
    slug: "overprint",
    src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto,w_2560/overprint--16x9--1440--dark.png",
  },
];

export default {
  experimentsBody,
  oneShots,
  production,
  productionBody,
  strapline: "The system in use, from production work to design experiments.",
  title: "Built with Set",
} as const;

export type BuiltWithSetData = typeof import("./built-with-set").default;
