import { renderSetHeading, renderSetImage } from "@monospaced/set-core";

import type { ImageryData } from "./_data/imagery";
import imageryData from "./_data/imagery";
import { renderFoundationsShell } from "./_shared/foundations";

interface PageData {
  imagery: ImageryData;
}

const IMAGE =
  "https://res.cloudinary.com/monospaced/image/upload/2025-10-23_12.15.15--cyan";

const exampleImage = renderSetImage({
  adaptive: true,
  alt: "Image rendered as a two-level ordered-dither bitmap on the cyan palette axis.",
  fit: "fluid",
  sources: [
    {
      height: 1096,
      media: "(min-width: 120em)",
      srcSet: `${IMAGE}--16x9--2560--mid.png`,
      width: 2560,
    },
    {
      height: 720,
      media: "(min-width: 64em)",
      srcSet: `${IMAGE}--16x9--mid.png`,
      width: 1280,
    },
    {
      height: 854,
      media: "(min-width: 48em)",
      srcSet: `${IMAGE}--3x2--mid.png`,
      width: 1280,
    },
    {
      height: 1280,
      media: "(min-width: 42em)",
      srcSet: `${IMAGE}--1x1--mid.png`,
      width: 1280,
    },
    {
      height: 640,
      media: "(min-width: 30em)",
      srcSet: `${IMAGE}--1x1--640--mid.png`,
      width: 640,
    },
    {
      height: 800,
      media: "(min-width: 20em)",
      srcSet: `${IMAGE}--4x5--640--mid.png`,
      width: 640,
    },
  ],
  src: `${IMAGE}--4x5--640--mid.png`,
});

export default class Imagery {
  data() {
    return {
      layout: "base.11ty.ts",
      permalink: "/imagery/",
      // Meta description: the strapline with markdown links reduced to text.
      description: imageryData.strapline.replaceAll(
        /\[([^\]]+)\]\([^)]+\)/g,
        "$1",
      ),
      title: imageryData.title,
    };
  }

  render(data: PageData): string {
    return renderFoundationsShell({
      children: `<div class="docs-foundations docs-imagery">
          <div class="section">
            ${renderSetHeading({
              children: "Photography",
              id: "photography",
              level: 2,
              responsive: true,
              size: "lg",
            })}
            <div class="media">${exampleImage}</div>
          </div>
        </div>`,
      graphic: "imagery",
      strapline: data.imagery.strapline,
      title: data.imagery.title,
    });
  }
}
