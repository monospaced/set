import { readFileSync } from "node:fs";

import {
  renderSetBox,
  renderSetContainer,
  renderSetDivider,
  renderSetGrid,
  renderSetGridItem,
  renderSetHeading,
  renderSetProse,
  renderSetStack,
  renderSetText,
} from "@monospaced/set-core";
import { processMarkdown } from "@monospaced/set-markdown";

import type { DevelopData } from "./_data/develop";
import developData from "./_data/develop";

const bodyMarkdown = readFileSync(
  new URL("./content/develop.md", import.meta.url),
  "utf8",
);

interface PageData {
  develop: DevelopData;
}

export default class Develop {
  data() {
    return {
      description: developData.strapline,
      layout: "base.11ty.ts",
      permalink: "/develop/",
      title: developData.title,
    };
  }

  render(data: PageData): string {
    const develop = data.develop;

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
              colSpan: 11,
              children: renderSetStack({
                gap: "md",
                children: [
                  renderSetHeading({
                    level: 1,
                    responsive: true,
                    size: "2xl",
                    children: develop.title,
                  }),
                  renderSetText({
                    as: "p",
                    children: develop.strapline,
                    size: "lg",
                    responsive: true,
                  }),
                  renderSetDivider({ tone: "brand" }),
                ].join(""),
              }),
            }),
            renderSetGridItem({
              colStart: 2,
              colSpan: 11,
              children: renderSetProse({
                children: processMarkdown(bodyMarkdown),
                hangingPunctuation: "notebook",
                responsive: true,
              }),
            }),
          ].join(""),
        }),
      }),
    });
  }
}
