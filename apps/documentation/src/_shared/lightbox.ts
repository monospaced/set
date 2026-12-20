import {
  renderSetButton,
  renderSetContainer,
  renderSetImage,
  renderSetInline,
  type SetImageProps,
} from "@monospaced/set-core";

/**
 * Media that opens in the page's lightbox. `full` is what to show there when
 * a copy of the media itself would be too small a file.
 */
export const renderLightboxItem = (media: string, full = ""): string =>
  `<div class="docs-lightbox-item"><div class="media">${media}</div>${full ? `<template>${full}</template>` : ""}</div>`;

/** An image that opens in the lightbox, with any props that change there. */
export const renderLightboxImage = (
  props: SetImageProps,
  full?: Partial<SetImageProps>,
): string =>
  renderLightboxItem(
    renderSetImage(props),
    full && renderSetImage({ ...props, ...full }),
  );

/**
 * The lightbox and its script, once per page. Its close button is laid out as
 * the page header is, so it opens exactly over the lightswitch.
 */
export const renderLightbox = (): string =>
  `<dialog class="docs-lightbox">
    <div class="stage"></div>
    <div class="bar">${renderSetContainer({
      gutter: "narrow",
      maxInlineSize: "none",
      children: renderSetInline({
        justify: "end",
        children: renderSetButton({
          appearance: "text",
          icon: "close",
          label: "Close",
          labelVisibility: "hidden",
          size: "sm",
          tone: "neutral",
        }),
      }),
    })}</div>
  </dialog>
  <script type="module" src="/assets/scripts/lightbox.js"></script>`;
