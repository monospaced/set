import {
  renderSetBox,
  renderSetContainer,
  renderSetFigure,
  renderSetGrid,
  renderSetGridItem,
  renderSetHeading,
  renderSetImage,
  renderSetStack,
  renderSetText,
  renderSetVideo,
} from "@monospaced/set-core";

import type { BrandData } from "./_data/brand";
import brandData from "./_data/brand";
import { renderGraphic } from "./_shared/graphic";
import {
  renderLightbox,
  renderLightboxImage,
  renderLightboxItem,
} from "./_shared/lightbox";

interface PageData {
  brand: BrandData;
}

export default class Brand {
  data() {
    return {
      description: brandData.strapline,
      layout: "base.11ty.ts",
      permalink: "/brand/",
      title: brandData.title,
    };
  }

  render(data: PageData): string {
    const brand = data.brand;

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
                    level: 1,
                    responsive: true,
                    size: "2xl",
                    children: brand.title,
                  }),
                  renderSetText({
                    as: "p",
                    children: brand.strapline,
                    responsive: true,
                    size: "lg",
                  }),
                  renderLightboxItem(renderGraphic("brand"), { label: "Logo" }),
                ].join(""),
              }),
            }),
            renderSetGridItem({
              colStart: 2,
              colSpan: 10,
              children: `<div style="max-inline-size: 80rem">${renderSetStack({
                gap: "md",
                responsive: true,
                children: [
                  renderSetFigure({
                    caption: "Logo construction",
                    children: renderLightboxItem(
                      renderSetVideo({
                        autoPlay: true,
                        height: 548,
                        loop: true,
                        muted: true,
                        playsInline: true,
                        poster:
                          "https://res.cloudinary.com/monospaced/video/upload/so_9,f_auto,q_auto/Logo_construction.jpg",
                        src: "https://res.cloudinary.com/monospaced/video/upload/Logo_construction.mp4",
                        width: 1280,
                      }),
                    ),
                  }),
                  renderSetFigure({
                    caption: "Logomark",
                    children: renderLightboxImage({
                      adaptive: true,
                      alt: "The logomark alone: a narrow vertical checkerboard of pixel cells centered on a brand cyan field",
                      height: 548,
                      src: "https://res.cloudinary.com/monospaced/image/upload/Logomark.svg",
                      width: 1280,
                    }),
                  }),
                  renderSetFigure({
                    caption: "Logomark animation",
                    children: renderLightboxImage({
                      adaptive: true,
                      alt: "The logomark drawing itself, one pixel cell at a time, in a loop",
                      height: 548,
                      src: "https://res.cloudinary.com/monospaced/image/upload/Logomark_animated--{scheme}.webp",
                      stillSrc:
                        "https://res.cloudinary.com/monospaced/image/upload/Logomark_still.svg",
                      width: 1280,
                    }),
                  }),
                  // renderSetFigure({
                  //   caption: "Emblem",
                  //   children: renderSetImage({
                  //     alt: "The wordmark set between two horizontal checkered strips, white on brand cyan",
                  //     height: 548,
                  //     src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Emblem_myotyd.png",
                  //     width: 1280,
                  //   }),
                  // }),
                  renderSetFigure({
                    caption: "Typography",
                    children: `<div class="docs-photo-treatment">${[
                      renderLightboxImage({
                        adaptive: true,
                        alt: "Type specimen: the name Berkeley Mono TX-02 above a dashed rule, then 'Hamburgefonstiv' and the digits zero to nine",
                        height: 548,
                        src: "https://res.cloudinary.com/monospaced/image/upload/Typeface.svg",
                        width: 1280,
                      }),
                      renderLightboxImage({
                        adaptive: true,
                        alt: "A sample sentence set in monospaced type: 'Execute gzip benchmarks to analyse quirky dev proxy flaws before building json.'",
                        height: 548,
                        src: "https://res.cloudinary.com/monospaced/image/upload/Prose_typography.svg",
                        width: 1280,
                      }),
                      renderLightboxImage({
                        adaptive: true,
                        alt: "The word Heading set large in semibold, condensed monospaced type, filling the width of the plate",
                        height: 548,
                        src: "https://res.cloudinary.com/monospaced/image/upload/Display_typography.svg",
                        width: 1280,
                      }),
                      renderLightboxImage({
                        adaptive: true,
                        alt: "A code sample distinguishing easily confused glyphs — capital O, zero, capital I, one, and lowercase l — with arrow and comparison ligatures",
                        height: 548,
                        src: "https://res.cloudinary.com/monospaced/image/upload/Monospace_typography.svg",
                        width: 1280,
                      }),
                    ].join("")}</div>`,
                  }),
                  renderSetFigure({
                    caption: "Iconography",
                    children: renderLightboxImage({
                      adaptive: true,
                      alt: "A set of outline interface icons in a grid, drawn at a consistent stroke weight to match Berkeley Mono.",
                      height: 548,
                      src: "https://res.cloudinary.com/monospaced/image/upload/Iconography.svg",
                      width: 1280,
                    }),
                  }),
                  renderSetFigure({
                    caption: "Color",
                    children: renderLightboxImage({
                      alt: "The three brand color ramps as stacked bands of twelve steps, each running from near-white to near-black: cyan filling the top two thirds, magenta a quarter below it, and yellow a thin band at the bottom",
                      height: 548,
                      src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Brand_color.png",
                      width: 1280,
                    }),
                  }),
                  renderSetFigure({
                    caption: "Logo colorways",
                    children: renderLightboxImage({
                      alt: "Four logo colorways in quadrants: deep teal on pale cyan, near-black on mid cyan, white on brand cyan, and light cyan on near-black",
                      height: 548,
                      src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Logo_colorways.png",
                      width: 1280,
                    }),
                  }),
                  renderSetFigure({
                    caption: "Logomark colorways",
                    children: renderLightboxImage({
                      alt: "The logomark repeated across four side-by-side panels, each pairing a different tone from the cyan ramp with its background",
                      height: 548,
                      src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Logomark_colorways.png",
                      width: 1280,
                    }),
                  }),
                  renderSetFigure({
                    caption: "Dither",
                    children: renderLightboxImage({
                      alt: "The three brand colors as stacked bands of ordered dither, each shading from light to dark through four tones in a pattern of square pixels: cyan filling the top two thirds, magenta a quarter below it, and yellow a thin band at the bottom",
                      height: 548,
                      src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Dither.png",
                      width: 1280,
                    }),
                  }),
                  renderSetFigure({
                    caption: "Spectrum",
                    children: renderLightboxImage({
                      alt: "Ten color ramps stacked in rows, a neutral gray above nine supporting hues, each running light to dark",
                      height: 548,
                      src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Spectrum.png",
                      width: 1280,
                    }),
                  }),
                  renderSetFigure({
                    caption: "Interface colors",
                    children: `<div class="docs-plate-quad">${[
                      renderLightboxImage({
                        adaptive: true,
                        alt: "Four status messages: Info in azure, Success in green, Warning in orange and Error in red, each a tinted panel with a matching icon, title and one-line description.",
                        fit: "fluid",
                        height: 548,
                        src: "https://res.cloudinary.com/monospaced/image/upload/Interface_colors_1.svg",
                        width: 1280,
                      }),
                      renderLightboxImage({
                        adaptive: true,
                        alt: "Column and pie charts of component instance counts, with each of eight components in a distinct supporting color and a legend beneath.",
                        fit: "fluid",
                        height: 548,
                        src: "https://res.cloudinary.com/monospaced/image/upload/Interface_colors_2.svg",
                        width: 1280,
                      }),
                      renderLightboxImage({
                        adaptive: true,
                        alt: "Three rows of generic avatar icons in circles, tinted through rose, violet and orange in alternating lighter and darker steps.",
                        fit: "fluid",
                        height: 548,
                        src: "https://res.cloudinary.com/monospaced/image/upload/Interface_colors_3.svg",
                        width: 1280,
                      }),
                      renderLightboxImage({
                        adaptive: true,
                        alt: "A JavaScript sample syntax-highlighted in the brand palette: blue keywords, yellow class names, green strings, red constants and a gray italic comment.",
                        fit: "fluid",
                        height: 548,
                        src: "https://res.cloudinary.com/monospaced/image/upload/Interface_colors_4.svg",
                        width: 1280,
                      }),
                    ].join("")}</div>`,
                  }),
                  renderSetFigure({
                    caption: "Photo treatment",
                    children: `<div class="docs-photo-lockup">${[
                      renderLightboxImage({
                        alt: "Cyan halftone photograph of a city seen from above, with a railway cutting through dense rooftops",
                        fit: "fluid",
                        height: 960,
                        sources: [
                          {
                            height: 1280,
                            media: "(min-width: 103em)",
                            srcSet:
                              "https://res.cloudinary.com/monospaced/image/upload/2016-05-14_17.55.53--cyan--3x2--1920--mid.png",
                            width: 1920,
                          },
                          {
                            height: 854,
                            media: "(min-width: 46em)",
                            srcSet:
                              "https://res.cloudinary.com/monospaced/image/upload/2016-05-14_17.55.53--cyan--3x2--mid.png",
                            width: 1280,
                          },
                          {
                            height: 640,
                            media: "(min-width: 40em)",
                            srcSet:
                              "https://res.cloudinary.com/monospaced/image/upload/2016-05-14_17.55.53--cyan--3x2--960--mid.png",
                            width: 960,
                          },
                        ],
                        src: "https://res.cloudinary.com/monospaced/image/upload/2016-05-14_17.55.53--cyan--1x1--960--mid.png",
                        width: 960,
                      }),
                      renderLightboxImage(
                        {
                          alt: "Magenta halftone photograph of a smiling woman among soap bubbles",
                          fit: "fluid",
                          height: 412,
                          sources: [
                            {
                              height: 960,
                              media: "(min-width: 103em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2006-07-14_23.00.00--magenta--1x1--960--mid.png",
                              width: 960,
                            },
                            {
                              height: 640,
                              media: "(min-width: 46em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2006-07-14_23.00.00--magenta--1x1--640--mid.png",
                              width: 640,
                            },
                            {
                              height: 480,
                              media: "(min-width: 40em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2006-07-14_23.00.00--magenta--1x1--480--mid.png",
                              width: 480,
                            },
                          ],
                          src: "https://res.cloudinary.com/monospaced/image/upload/2006-07-14_23.00.00--magenta--21x9--960--mid.png",
                          width: 960,
                        },
                        {
                          sources: [
                            {
                              height: 960,
                              media: "(min-width: 40em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2006-07-14_23.00.00--magenta--1x1--960--mid.png",
                              width: 960,
                            },
                          ],
                        },
                      ),
                      renderLightboxImage(
                        {
                          alt: "Yellow halftone photograph of weathered wooden boards",
                          fit: "fluid",
                          height: 240,
                          sources: [
                            {
                              height: 320,
                              media: "(min-width: 103em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2011-07-14_23.10.00--yellow--3x1--960--mid.png",
                              width: 960,
                            },
                            {
                              height: 214,
                              media: "(min-width: 46em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2011-07-14_23.10.00--yellow--3x1--640--mid.png",
                              width: 640,
                            },
                            {
                              height: 160,
                              media: "(min-width: 40em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2011-07-14_23.10.00--yellow--3x1--480--mid.png",
                              width: 480,
                            },
                          ],
                          src: "https://res.cloudinary.com/monospaced/image/upload/2011-07-14_23.10.00--yellow--4x1--960--mid.png",
                          width: 960,
                        },
                        {
                          sources: [
                            {
                              height: 427,
                              media: "(min-width: 64em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2011-07-14_23.10.00--yellow--3x1--mid.png",
                              width: 1280,
                            },
                            {
                              height: 320,
                              media: "(min-width: 40em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2011-07-14_23.10.00--yellow--3x1--960--mid.png",
                              width: 960,
                            },
                          ],
                        },
                      ),
                    ].join("")}</div>`,
                  }),
                  renderSetFigure({
                    caption: "Animated and adaptive photo treatment",
                    children: `<div class="docs-photo-treatment">${[
                      renderLightboxImage(
                        {
                          alt: "Cyan halftone photograph of cumulonimbus cloud with a looping scan animation effect",
                          fit: "fluid",
                          sources: [
                            {
                              height: 426,
                              media: "(min-width: 103em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--scan--mid.webp",
                              stillSrc:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--mid.png",
                              width: 640,
                            },
                            {
                              height: 320,
                              media: "(min-width: 40em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--480--scan--mid.webp",
                              stillSrc:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--480--mid.png",
                              width: 480,
                            },
                            {
                              height: 426,
                              media: "(min-width: 33em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--scan--mid.webp",
                              stillSrc:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--mid.png",
                              width: 640,
                            },
                            {
                              height: 320,
                              media: "(min-width: 20em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--480--scan--mid.webp",
                              stillSrc:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--480--mid.png",
                              width: 480,
                            },
                          ],
                          src: "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--480--scan--mid.webp",
                          stillSrc:
                            "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--480--mid.png",
                        },
                        {
                          sources: [
                            {
                              height: 426,
                              media: "(min-width: 33em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--scan--mid.webp",
                              stillSrc:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--mid.png",
                              width: 640,
                            },
                          ],
                        },
                        "Animated photo treatment",
                      ),
                      renderLightboxImage(
                        {
                          adaptive: true,
                          alt: "Cyan halftone photograph of cumulonimbus clouds, adaptive to current light/dark mode",
                          fit: "fluid",
                          sources: [
                            {
                              height: 854,
                              media: "(min-width: 103em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--adaptive.svg",
                              width: 1280,
                            },
                            {
                              height: 640,
                              media: "(min-width: 46em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--960--adaptive.svg",
                              width: 960,
                            },
                            {
                              height: 427,
                              media: "(min-width: 40em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--adaptive.svg",
                              width: 640,
                            },
                            {
                              height: 640,
                              media: "(min-width: 24em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--960--adaptive.svg",
                              width: 960,
                            },
                            {
                              height: 427,
                              media: "(min-width: 20em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--adaptive.svg",
                              width: 640,
                            },
                          ],
                          src: "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--adaptive.svg",
                        },
                        {
                          sources: [
                            {
                              height: 854,
                              media: "(min-width: 64em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--adaptive.svg",
                              width: 1280,
                            },
                            {
                              height: 640,
                              media: "(min-width: 40em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--960--adaptive.svg",
                              width: 960,
                            },
                            {
                              height: 427,
                              media: "(min-width: 20em)",
                              srcSet:
                                "https://res.cloudinary.com/monospaced/image/upload/2018-04-20_15.28.26--cyan--3x2--640--adaptive.svg",
                              width: 640,
                            },
                          ],
                        },
                        "Adaptive photo treatment",
                      ),
                    ].join("")}</div>`,
                  }),
                  renderSetFigure({
                    caption: "Drawn graphics",
                    children: `<div class="docs-photo-treatment">${[
                      renderLightboxItem(renderGraphic("floppy")),
                      renderLightboxItem(renderGraphic("teapot")),
                      renderLightboxItem(renderGraphic("typestract")),
                      renderLightboxItem(renderGraphic("separations")),
                    ].join("")}</div>`,
                  }),
                  renderSetFigure({
                    caption: "Logo on photo treatment",
                    children: renderLightboxImage({
                      alt: "Monospaced logo in white over a changing series of cyan halftone photographs: cloud, a curtain, bare branches and city buildings",
                      fit: "fluid",
                      sources: [
                        {
                          height: 1280,
                          media: "(min-width: 92.75em)",
                          srcSet:
                            "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment_animated_1920.webp",
                          stillSrc:
                            "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment_1920.png",
                          width: 1920,
                        },
                        {
                          height: 854,
                          media: "(min-width: 40em)",
                          srcSet:
                            "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment_animated.webp",
                          stillSrc:
                            "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment.png",
                          width: 1280,
                        },
                        {
                          height: 640,
                          media: "(min-width: 24em)",
                          srcSet:
                            "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment_animated_960.webp",
                          stillSrc:
                            "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment_960.png",
                          width: 960,
                        },
                        {
                          height: 427,
                          media: "(min-width: 20em)",
                          srcSet:
                            "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment_animated_640.webp",
                          stillSrc:
                            "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment_640.png",
                          width: 640,
                        },
                      ],
                      src: "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment_animated_640.webp",
                      stillSrc:
                        "https://res.cloudinary.com/monospaced/image/upload/Logo_on_photo_treatment_640.png",
                    }),
                  }),
                  renderSetFigure({
                    caption: "Web",
                    children: `<div class="docs-photo-treatment">${[
                      renderLightboxItem(
                        `<div class="docs-plate-subtle">${renderSetImage({
                          alt: "Bluesky profile header for Monospaced: a cyan halftone banner, the logomark as the circular avatar, and the handle @monospaced.com.",
                          fit: "fluid",
                          height: 853,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Web_1.png",
                          width: 1280,
                        })}</div>`,
                      ),
                      renderLightboxItem(
                        `<div class="docs-plate-subtle">${renderSetImage({
                          alt: "Link preview card for monospaced.com, showing the cyan halftone OG image above the site title and description.",
                          fit: "fluid",
                          height: 853,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Web_2.png",
                          width: 1280,
                        })}</div>`,
                      ),
                      renderLightboxItem(
                        `<div class="docs-plate-subtle">${renderSetImage({
                          alt: "A browser's shortcuts row with six site icons; the last is the Monospaced logomark on a brand cyan tile, labelled 'monospaced'",
                          fit: "fluid",
                          height: 853,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Web_3.png",
                          width: 1280,
                        })}</div>`,
                      ),
                      renderLightboxItem(
                        `<div class="docs-plate-subtle">${renderSetImage({
                          alt: "A Google search result for monospaced.com, with the logomark favicon beside the URL and the site description below.",
                          fit: "fluid",
                          height: 853,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/Web_4.png",
                          width: 1280,
                        })}</div>`,
                      ),
                    ].join("")}</div>`,
                  }),
                  renderSetFigure({
                    caption: "Mobile",
                    children: `<div class="docs-photo-treatment">${[
                      renderLightboxImage(
                        {
                          alt: "A phone on an oak table showing the monospaced.com homepage in dark mode: the Monospaced logo in white over a dark cyan halftone photograph of cloud, with the strapline at the foot.",
                          fit: "fluid",
                          height: 960,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_1280/Mobile_1.jpg",
                          width: 1280,
                        },
                        {
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Mobile_1.jpg",
                        },
                      ),
                      renderLightboxImage(
                        {
                          alt: "A phone showing the Set System site in light mode: drawn graphics of a set square, lines of code and a stack of screens, one above another.",
                          fit: "fluid",
                          height: 960,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_1280/Mobile_2.jpg",
                          width: 1280,
                        },
                        {
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Mobile_2.jpg",
                        },
                      ),
                      renderLightboxImage(
                        {
                          alt: "A phone showing an article on monospaced.com in light mode, titled Kitchen sink, with a table and running text set in monospaced type.",
                          fit: "fluid",
                          height: 960,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_1280/Mobile_3.jpg",
                          width: 1280,
                        },
                        {
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Mobile_3.jpg",
                        },
                      ),
                      renderLightboxImage(
                        {
                          alt: "A phone showing the Screen web app in dark mode, with a magenta halftone photograph above a short description of the tool.",
                          fit: "fluid",
                          height: 960,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_1280/Mobile_4.jpg",
                          width: 1280,
                        },
                        {
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Mobile_4.jpg",
                        },
                      ),
                    ].join("")}</div>`,
                  }),
                  renderSetFigure({
                    caption: "Tablet",
                    children: `<div class="docs-photo-treatment">${[
                      renderLightboxImage(
                        {
                          alt: "A tablet showing the Screen web app in light mode, with a wide magenta halftone photograph above a short description of the tool.",
                          fit: "fluid",
                          height: 960,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_1280/Tablet_1.jpg",
                          width: 1280,
                        },
                        {
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Tablet_1.jpg",
                        },
                      ),
                      renderLightboxImage(
                        {
                          alt: "A tablet showing an article on monospaced.com in dark mode, with paragraphs and links set in monospaced type.",
                          fit: "fluid",
                          height: 960,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_1280/Tablet_2.jpg",
                          width: 1280,
                        },
                        {
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Tablet_2.jpg",
                        },
                      ),
                      renderLightboxImage(
                        {
                          alt: "A tablet showing the Set component Storybook in dark mode: a sidebar listing components, beside a drawn graphic of electronic chips joined by cyan circuit traces.",
                          fit: "fluid",
                          height: 960,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_1280/Tablet_3.jpg",
                          width: 1280,
                        },
                        {
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Tablet_3.jpg",
                        },
                      ),
                      renderLightboxImage(
                        {
                          alt: "A tablet on an oak table showing the monospaced.com homepage in light mode: the Monospaced logo in black over a cyan halftone photograph of cloud, with the strapline at the foot.",
                          fit: "fluid",
                          height: 960,
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_1280/Tablet_4.jpg",
                          width: 1280,
                        },
                        {
                          src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Tablet_4.jpg",
                        },
                      ),
                    ].join("")}</div>`,
                  }),
                  renderSetFigure({
                    caption: "Stickers",
                    children: renderLightboxImage({
                      alt: "A silver laptop lid on an oak table, covered in Monospaced stickers: the logo and logomark in cyan, a magenta logomark, a strip of four logomark colorways, a set square, a stack of punch cards, a dithered cube, a cartoon portrait and a television test card.",
                      height: 960,
                      src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Stickers_j0kqx8.jpg",
                      width: 1280,
                    }),
                  }),
                  renderSetFigure({
                    caption: "Poster",
                    children: `<div class="docs-plate-stack">${[
                      renderLightboxImage({
                        alt: "Two posters in wooden frames on a dark wall: one sets the word Monospaced ten times, with a bold run of letters stepping along it line by line, the other a tall grid of spectrum color swatches, in the proportion of the logomark, above the name Monospaced set in type",
                        height: 960,
                        src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Poster_pair.jpg",
                        width: 1280,
                      }),
                      renderLightboxImage({
                        alt: "A poster in a wooden frame on a dark wall: a cyan halftone photograph of a sailing boat on calm water, under the letters Mnspcd set large across the top",
                        height: 960,
                        src: "https://res.cloudinary.com/monospaced/image/upload/f_auto,q_auto/c_limit,w_2560/Poster.jpg",
                        width: 1280,
                      }),
                    ].join("")}</div>`,
                  }),
                ].join(""),
              })}</div>${renderLightbox()}`,
            }),
          ].join(""),
        }),
      }),
    });
  }
}
