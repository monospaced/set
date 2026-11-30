import { renderSetHeading, renderSetImage } from "@monospaced/set-core";

import type { ImageryData } from "./_data/imagery";
import imageryData from "./_data/imagery";
import { renderFoundationsShell } from "./_shared/foundations";

interface PageData {
  imagery: ImageryData;
}

const IMAGE =
  "https://res.cloudinary.com/monospaced/image/upload/2025-10-23_12.15.15--neutral--16x9";

const exampleImage = renderSetImage({
  alt: "Image rendered as a two-level ordered-dither bitmap in neutrals.",
  fit: "fluid",
  height: 360,
  sources: [
    {
      height: 1440,
      media: "(min-width: 120em)",
      srcSet: `${IMAGE}--2560--mid.png`,
      width: 2560,
    },
    {
      height: 720,
      media: "(min-width: 42em)",
      srcSet: `${IMAGE}--mid.png`,
      width: 1280,
    },
  ],
  src: `${IMAGE}--640--mid.png`,
  width: 640,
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
