import {
  escapeHtml,
  renderSetContainer,
  renderSetGrid,
  renderSetGridItem,
  renderSetPoster,
  renderSetPosterImage,
} from "@monospaced/set-core";

import type { NavData, NavItem } from "./_data/nav";
import type { SiteData } from "./_data/site";
import {
  type DocsGraphic,
  GRAPHICS_SCRIPT,
  renderGraphicThumbnail,
} from "./_shared/graphic";

const HERO =
  "https://res.cloudinary.com/monospaced/image/upload/2022-08-27_20.06.48--cyan";

interface PageData {
  nav: NavData;
  site: SiteData;
}

/** One crop of the hero, by its name, for the screens `media` matches. */
const crop = (name: string, width: number, height: number, media: string) => ({
  height,
  media,
  srcSet: `${HERO}--${name}--load--{scheme}.webp`,
  stillSrc: `${HERO}--${name}--adaptive.svg`,
  width,
});

/**
 * Screens of one orientation at least so wide or so tall, as one query
 * rather than a list, since Image prefixes each source's media with its
 * reduced-motion condition.
 */
const atLeast = (orientation: string, width: string, height: string) =>
  `(orientation: ${orientation}) and ((min-width: ${width}) or (min-height: ${height}))`;

// The poster fills the screen below the header, at any shape, so it takes the
// 3:2 crop on a landscape screen and the 4:5 on a portrait one. Each crop's
// dots stay within a CSS pixel or so: each is the smallest that covers the
// poster without scaling up, taken once the poster outgrows the next one
// down in either width or height. The poster is the screen less the 48px
// header, and less the 320px sidebar from 68em.
const poster = renderSetPosterImage({
  adaptive: true,
  sources: [
    // Wider than 1920 (2240 with the sidebar) or taller than 1280.
    crop("3x2--2560", 2560, 1706, atLeast("landscape", "140em", "83em")),
    // Wider than 1280 (1600 with the sidebar) or taller than 854.
    crop("3x2--1920", 1920, 1280, atLeast("landscape", "100em", "56.375em")),
    // Wider than 960 or taller than 640.
    crop("3x2", 1280, 854, atLeast("landscape", "60em", "43em")),
    crop("3x2--960", 960, 640, "(orientation: landscape)"),
    // Wider than 1280 (1600 with the sidebar) or taller than 1600.
    crop("4x5--1920", 1920, 2400, atLeast("portrait", "100em", "103em")),
    // Wider than 960 or taller than 1200.
    crop("4x5", 1280, 1600, atLeast("portrait", "60em", "78em")),
    // Wider than 640 or taller than 800.
    crop("4x5--960", 960, 1200, atLeast("portrait", "40em", "53em")),
  ],
  src: `${HERO}--4x5--640--load--{scheme}.webp`,
  stillSrc: `${HERO}--4x5--640--adaptive.svg`,
});

/**
 * Each page's graphic, by its address: named for the page, but for Built
 * with Set's, and for the two groups, by their first page: Components',
 * Storybook, and Skills', the set skill. The skill pages themselves keep
 * no graphic.
 */
const graphicFor = (href: string): DocsGraphic | undefined => {
  const slug = href.replaceAll("/", "");
  if (slug === "built-with-set") return "built";
  if (slug === "storybook") return "components";
  if (slug === "set") return "skills";
  const graphics: readonly string[] = [
    "brand",
    "breakpoint",
    "color",
    "design",
    "develop",
    "effect",
    "imagery",
    "layout",
    "motion",
    "radius",
    "spacing",
    "typography",
  ];
  return graphics.includes(slug) ? (slug as DocsGraphic) : undefined;
};

/**
 * A page as its graphic, the link to it. Its title is the link's name and a
 * heading in the outline, shown over the graphic on hover and focus.
 */
const renderPlate = ({ href, label }: NavItem, level: 2 | 3): string => {
  const graphic = graphicFor(href);
  return `<a class="docs-home-plate" href="${href}">
    ${graphic ? renderGraphicThumbnail(graphic) : `<div class="docs-graphic" aria-hidden="true"></div>`}
    <h${level} class="title">${label}</h${level}>
  </a>`;
};

const largePlate = (item: NavItem): string =>
  renderSetGridItem({
    colSpan: 6,
    colSpanNarrow: 6,
    colSpanWide: 6,
    children: renderPlate(item, 2),
  });

export default class Index {
  data() {
    return {
      layout: "base.11ty.ts",
      permalink: "/",
      title: "",
    };
  }

  render(data: PageData): string {
    const { nav, site } = data;
    const links = nav.sidebar.flatMap((entry) =>
      "items" in entry ? [] : [entry],
    );
    const groups = nav.sidebar.flatMap((entry) =>
      "items" in entry ? [entry] : [],
    );
    const foundations = groups.find((group) => group.label === "Foundations");
    // A one-page group is shown as itself, titled by the group.
    const singles = groups
      .filter((group) => group !== foundations)
      .map((group) => ({ href: group.items[0].href, label: group.label }));

    const hero = renderSetPoster({
      media: poster,
      children: renderSetContainer({
        maxInlineSize: "none",
        // The strapline sits in the space "Set" leaves on the title's first
        // line, and below the title where that space is too small.
        children: `<div class="docs-home-hero">
          ${renderSetGrid({
            children: [
              renderSetGridItem({
                colSpan: 12,
                colSpanNarrow: 12,
                colSpanWide: 12,
                colStart: 1,
                colStartNarrow: 1,
                colStartWide: 1,
                rowStart: 1,
                rowStartNarrow: 1,
                rowStartWide: 1,
                children: `<div class="docs-home-title">
                  <h1>Set <span>System</span></h1>
                </div>`,
              }),
              renderSetGridItem({
                colSpan: 5,
                colSpanNarrow: 8,
                colSpanWide: 5,
                colStart: 8,
                colStartNarrow: 5,
                colStartWide: 8,
                rowStart: 1,
                rowStartNarrow: 2,
                rowStartWide: 1,
                // A paragraph of its own rather than Text, whose size it
                // can't take.
                children: `<div class="docs-home-strapline">
                  <p class="text">${escapeHtml(site.description)}</p>
                </div>`,
              }),
            ].join(""),
          })}
        </div>`,
      }),
    });

    // Foundations three across, the rest two. The group's heading is only in
    // the outline, ahead of its first page, so the grid holds graphics alone.
    const foundationPlates = (foundations?.items ?? []).map((item, index) =>
      renderSetGridItem({
        colSpan: 4,
        colSpanNarrow: 4,
        colSpanWide: 4,
        children: `${
          index === 0
            ? `<h2 class="visually-hidden">${foundations?.label}</h2>`
            : ""
        }${renderPlate(item, 3)}`,
      }),
    );

    return `${hero}
      ${renderSetContainer({
        maxInlineSize: "none",
        children: `<div class="docs-home-index">
          ${renderSetGrid({
            children: [
              ...links.map(largePlate),
              ...foundationPlates,
              ...singles.map(largePlate),
            ].join(""),
          })}
        </div>`,
      })}
      ${GRAPHICS_SCRIPT}`;
  }
}
