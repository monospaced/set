import {
  escapeHtml,
  renderSetButton,
  renderSetContainer,
  renderSetImage,
  renderSetInline,
  renderSetText,
  type SetButtonProps,
  type SetImageProps,
} from "@monospaced/set-core";

/**
 * Media that opens in the page's lightbox. `full` is what to show there when
 * a copy of the media itself would be too small a file. `label` names the
 * media there in place of its figure's caption, or where it has no figure.
 */
export const renderLightboxItem = (
  media: string,
  { full = "", label = "" } = {},
): string =>
  `<div class="docs-lightbox-item"${label ? ` data-label="${escapeHtml(label)}"` : ""}><div class="media">${media}</div>${full ? `<template>${full}</template>` : ""}</div>`;

/**
 * An image that opens in the lightbox, with any props that change there and
 * its own label, as for `renderLightboxItem`.
 */
export const renderLightboxImage = (
  props: SetImageProps,
  full?: Partial<SetImageProps>,
  label?: string,
): string =>
  renderLightboxItem(renderSetImage(props), {
    full: full && renderSetImage({ ...props, ...full }),
    label,
  });

const renderBarButton = (
  props: Pick<SetButtonProps, "icon" | "iconMirrored" | "id" | "label">,
): string =>
  renderSetButton({
    ...props,
    appearance: "text",
    labelVisibility: "hidden",
    size: "sm",
    tone: "neutral",
  });

/**
 * The lightbox and its script, once per page. Its bar is laid out as the page
 * header is, so the close button opens exactly over the lightswitch.
 */
export const renderLightbox = (): string =>
  `<dialog class="docs-lightbox">
    <div class="stage"></div>
    <div class="bar">${renderSetContainer({
      gutter: "narrow",
      maxInlineSize: "none",
      children: renderSetInline({
        gap: "sm",
        justify: "between",
        nowrap: true,
        children: [
          `<div class="caption">${renderSetText({
            as: "p",
            children: "",
            id: "docs-lightbox-caption",
            size: "sm",
          })}</div>`,
          renderSetInline({
            gap: "xs",
            nowrap: true,
            children: [
              renderBarButton({
                icon: "arrow-left",
                iconMirrored: "rtl",
                id: "docs-lightbox-previous",
                label: "Previous",
              }),
              renderBarButton({
                icon: "arrow-right",
                iconMirrored: "rtl",
                id: "docs-lightbox-next",
                label: "Next",
              }),
              renderBarButton({
                icon: "close",
                id: "docs-lightbox-close",
                label: "Close",
              }),
            ].join(""),
          }),
        ].join(""),
      }),
    })}</div>
    <p class="status visually-hidden" role="status"></p>
  </dialog>
  <script type="module" src="/assets/scripts/lightbox.js"></script>`;
