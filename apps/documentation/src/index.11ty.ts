import {
  renderSetContainer,
  renderSetGrid,
  renderSetGridItem,
  renderSetPoster,
  renderSetPosterImage,
  renderSetText,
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

// The poster fills the screen below the header, so it takes the landscape
// crop wherever the sidebar is beside it, and the portrait crop below that.
const poster = renderSetPosterImage({
  adaptive: true,
  sources: [
    {
      height: 854,
      media: "(min-width: 58em)",
      srcSet: `${HERO}--3x2--load--{scheme}.webp`,
      stillSrc: `${HERO}--3x2--adaptive.svg`,
      width: 1280,
    },
  ],
  src: `${HERO}--4x5--640--load--{scheme}.webp`,
  stillSrc: `${HERO}--4x5--640--adaptive.svg`,
});

/** Each page's graphic, by its address: named for the page but for one. */
const graphicFor = (href: string): DocsGraphic | undefined => {
  const slug = href.replaceAll("/", "");
  if (slug === "built-with-set") return "built";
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
                children: `<div class="docs-home-strapline">
                  <div class="text">${renderSetText({
                    as: "p",
                    children: site.description,
                    responsive: true,
                    size: "lg",
                  })}</div>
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
