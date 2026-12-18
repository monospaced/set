import { readFileSync } from "node:fs";

import {
  escapeHtml,
  renderSetContainer,
  renderSetGrid,
  renderSetGridItem,
  renderSetPoster,
  renderSetPosterImage,
  renderSetProse,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";

import type { NavData, NavItem } from "./_data/nav";
import type { SiteData } from "./_data/site";
import {
  type DocsGraphic,
  GRAPHICS_SCRIPT,
  isDocsGraphic,
  renderGraphicThumbnail,
} from "./_shared/graphic";

const HERO =
  "https://res.cloudinary.com/monospaced/image/upload/2022-08-27_20.06.48--cyan";

interface PageData {
  nav: NavData;
  site: SiteData;
}

const crop = (name: string, width: number, height: number, media: string) => ({
  height,
  media,
  srcSet: `${HERO}--${name}--load--{scheme}.webp`,
  stillSrc: `${HERO}--${name}--adaptive.svg`,
  width,
});

const atLeast = (orientation: string, width: string, height: string) =>
  `(orientation: ${orientation}) and ((min-width: ${width}) or (min-height: ${height}))`;

// The 3:2 crop on a landscape screen, the 4:5 on a portrait one, each the
// smallest that covers the poster without scaling up, so the dots stay
// within a CSS pixel or so. A crop takes over once the poster outgrows the
// next one down, so its breakpoints are that crop's size plus the 48px
// header and, from 68em, the 320px sidebar.
const poster = renderSetPosterImage({
  adaptive: true,
  sources: [
    crop("3x2--2560", 2560, 1706, atLeast("landscape", "140em", "83em")),
    crop("3x2--1920", 1920, 1280, atLeast("landscape", "100em", "56.375em")),
    crop("3x2", 1280, 854, atLeast("landscape", "60em", "43em")),
    crop("3x2--960", 960, 640, "(orientation: landscape)"),
    crop("4x5--1920", 1920, 2400, atLeast("portrait", "100em", "103em")),
    crop("4x5", 1280, 1600, atLeast("portrait", "60em", "78em")),
    crop("4x5--960", 960, 1200, atLeast("portrait", "40em", "53em")),
  ],
  src: `${HERO}--4x5--640--load--{scheme}.webp`,
  stillSrc: `${HERO}--4x5--640--adaptive.svg`,
});

// The colophon's version, read from the package at build time.
const { version } = JSON.parse(
  readFileSync(
    new URL("../../../packages/core/package.json", import.meta.url),
    "utf8",
  ),
) as { version: string };

const GRAPHIC_ALIASES: Record<string, DocsGraphic> = {
  "built-with-set": "built",
  set: "skills",
  storybook: "components",
};

const graphicFor = (href: string): DocsGraphic => {
  const slug = href.replaceAll("/", "");
  const graphic = GRAPHIC_ALIASES[slug] ?? slug;
  if (!isDocsGraphic(graphic)) {
    throw new Error(`No graphic for the homepage's ${href} plate.`);
  }
  return graphic;
};

const renderPlate = ({ href, label }: NavItem, level: 2 | 3): string =>
  `<a class="docs-home-plate" href="${href}">
    ${renderGraphicThumbnail(graphicFor(href))}
    <h${level} class="title">${label}</h${level}>
  </a>`;

// Each heading is set in its first line's text style, so the two share a
// baseline.
const renderSection = (title: string, content: string): string =>
  renderSetGrid({
    children: [
      renderSetGridItem({
        colSpan: 2,
        colSpanNarrow: 2,
        colSpanWide: 2,
        children: `<h2 class="docs-home-section-title">${title}</h2>`,
      }),
      renderSetGridItem({
        colSpan: 6,
        colSpanNarrow: 10,
        colSpanWide: 6,
        colStart: 3,
        colStartNarrow: 3,
        colStartWide: 3,
        children: content,
      }),
    ].join(""),
  });

const lead = (children: string): string =>
  renderSetText({ as: "p", children, linkVisited: false, responsive: true });

const small = (children: string): string =>
  renderSetText({
    as: "p",
    children,
    linkVisited: false,
    responsive: true,
    size: "sm",
  });

const install = renderSection(
  "Install",
  renderSetStack({
    children: [
      lead("Start a project in one command."),
      renderSetProse({
        children: `<pre><code class="language-sh" tabindex="0">pnpm create @monospaced/set my-site</code></pre>`,
      }),
      small(
        `<a href="/develop/">Develop</a> covers the options, and setting up a project by hand.`,
      ),
    ].join(""),
  }),
);

const colophon = renderSection(
  "Colophon",
  renderSetStack({
    children: [
      lead(`Built with Set ${version}.`),
      renderSetStack({
        gap: "sm",
        children: [
          small(
            `Rendered by <a href="https://www.11ty.dev/">Eleventy</a>. Set in <a href="https://usgraphics.com/products/berkeley-mono">Berkeley Mono</a>. Photographs by Scott Boyle, treated with <a href="https://screen.monospaced.com">Screen</a>.`,
          ),
          small(
            `© ${new Date().getFullYear()} Monospaced. All rights reserved.`,
          ),
        ].join(""),
      }),
    ].join(""),
  }),
);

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
        // The strapline beside "Set", or below the title where there's no
        // room.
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
                // Not Text, which can't take its fluid size. The name links
                // to Monospaced, without its possessive.
                children: `<div class="docs-home-strapline">
                  <p class="text">${escapeHtml(site.description).replace(
                    site.organization,
                    `<a href="https://monospaced.com">${site.organization}</a>`,
                  )}</p>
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
      ${renderSetContainer({
        maxInlineSize: "none",
        children: `<div class="docs-home-more">
          ${renderSetStack({ gap: "xl", children: install + colophon })}
        </div>`,
      })}
      ${GRAPHICS_SCRIPT}`;
  }
}
