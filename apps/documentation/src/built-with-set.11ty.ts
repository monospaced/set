import {
  renderSetBox,
  renderSetContainer,
  renderSetFigure,
  renderSetGrid,
  renderSetGridItem,
  renderSetHeading,
  renderSetImage,
  renderSetProse,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";
import { processMarkdown } from "@monospaced/set-markdown";

import type {
  BuiltWithSetData,
  OneShot,
  Production,
} from "./_data/built-with-set";
import builtWithSetData from "./_data/built-with-set";
import { renderGraphic } from "./_shared/graphic";

interface PageData {
  "built-with-set": BuiltWithSetData;
}

// Each site is a figure, as on the Brand page: the screenshot, linking to
// the site, captioned with what it is. Screenshots are 16:9 at 1440.
const renderShowcase = ({
  alt,
  caption,
  href,
  src,
}: {
  alt: string;
  caption: string;
  href: string;
  src: string;
}): string =>
  renderSetFigure({
    caption,
    children: `<a href="${href}">${renderSetImage({
      alt,
      height: 810,
      src,
      width: 1440,
    })}</a>`,
  });

const renderProduction = (site: Production): string =>
  renderShowcase({
    ...site,
    caption: `<a href="${site.href}">${site.name}</a>: ${site.description}`,
  });

// An experiment's caption says how it was made.
const renderOneShot = (oneShot: OneShot): string => {
  const href = `/built-with-set/${oneShot.slug}/`;
  const note = oneShot.note ? ` (${oneShot.note})` : "";

  return renderShowcase({
    alt: oneShot.alt,
    caption: `<a href="${href}">${oneShot.name}</a>: agent one-shot in <a href="/set-${oneShot.mode}/">${oneShot.mode} mode</a>${note}, refined by hand.`,
    href,
    src: oneShot.src,
  });
};

const renderShowcases = (figures: string[]): string =>
  `<div style="max-inline-size: 80rem">${renderSetStack({
    gap: "xl",
    children: figures.join(""),
  })}</div>`;

export default class BuiltWithSet {
  data() {
    return {
      description: builtWithSetData.strapline,
      layout: "base.11ty.ts",
      permalink: "/built-with-set/",
      title: builtWithSetData.title,
    };
  }

  render(data: PageData): string {
    const page = data["built-with-set"];
    const sections: [body: string, figures: string[]][] = [
      [page.productionBody, page.production.map(renderProduction)],
      [page.experimentsBody, page.oneShots.map(renderOneShot)],
    ];

    return renderSetContainer({
      maxInlineSize: "none",
      children: renderSetBox({
        paddingBlock: "lg",
        paddingInline: "none",
        responsive: true,
        children: renderSetGrid({
          responsiveRowGap: "md",
          children: [
            renderSetGridItem({
              colStart: 2,
              colSpan: 10,
              children: renderSetStack({
                gap: "md",
                children: [
                  renderSetHeading({
                    children: page.title,
                    level: 1,
                    responsive: true,
                    size: "2xl",
                  }),
                  renderSetText({
                    as: "p",
                    children: page.strapline,
                    responsive: true,
                    size: "lg",
                  }),
                  renderGraphic("built"),
                ].join(""),
              }),
            }),
            // Sections sit further apart than a heading from its figures,
            // so each heading groups with what follows it.
            renderSetGridItem({
              colStart: 2,
              colSpan: 10,
              children: renderSetStack({
                gap: "xl",
                children: sections
                  .map(([body, figures]) =>
                    renderSetStack({
                      gap: "md",
                      children: [
                        renderSetProse({
                          children: processMarkdown(body),
                          hangingPunctuation: "notebook",
                          responsive: true,
                        }),
                        renderShowcases(figures),
                      ].join(""),
                    }),
                  )
                  .join(""),
              }),
            }),
          ].join(""),
        }),
      }),
    });
  }
}
