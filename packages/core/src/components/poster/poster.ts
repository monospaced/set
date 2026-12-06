import { serializeSetNode, type SetNode } from "../../helpers/node.js";
import { normalizeOptionalHtmlId } from "../../helpers/string.js";
import type { SetComponentSpec } from "../../spec.js";
import {
  renderSetImage,
  type SetImageGravity,
  type SetImageSource,
} from "../image/image.js";
import type { SetTheme } from "../root/root.js";
import type { SetSurfaceVariant } from "../surface/surface.js";

export type SetPosterSurface = SetSurfaceVariant;

declare const __posterMediaTag: unique symbol;
/**
 * HTML string returned by `renderSetPosterImage`. The tagged type forces
 * consumers through the helper, which locks the cover/priority defaults
 * Poster's layout needs.
 */
export type SetPosterMedia = string & {
  readonly [__posterMediaTag]: true;
};

declare const __posterAdaptiveMediaTag: unique symbol;
/**
 * HTML string returned by `renderSetPosterImage` for adaptive media. The
 * separate tag lets Poster reject `contentTheme` at the type level:
 * adaptive media follows the ambient scheme, so a lock would strand the
 * other variant.
 */
export type SetPosterAdaptiveMedia = string & {
  readonly [__posterAdaptiveMediaTag]: true;
};

export interface SetPosterImageProps {
  /** Show the light or dark variant to match the surrounding scheme. @default false */
  adaptive?: boolean;
  /** Focal gravity for the cover crop. @default "C" */
  gravity?: SetImageGravity;
  /** Intro overlay that plays once, then reveals `src`. Requires `stillSrc`. */
  leadSrc?: string;
  /** HTML `sizes` attribute. */
  sizes?: string;
  /** Responsive source-set definitions for `<picture>`. */
  sources?: SetImageSource[];
  /** Image source URL. */
  src: string;
  /** Candidate sources for the image (HTML `img[srcset]` format). */
  srcSet?: string;
  /** Reduced-motion still; providing it marks the media as animated. */
  stillSrc?: string;
}

/**
 * Renders the image media for a Poster. `fit` and `priority` are locked
 * to the values Poster's layout needs; `alt` is empty because Poster's
 * image is decorative (content-over-background).
 *
 * @param props - Poster image props.
 * @returns HTML string suitable for Poster's `media` prop.
 */
export function renderSetPosterImage(
  props: SetPosterImageProps & { adaptive: true },
): SetPosterAdaptiveMedia;
export function renderSetPosterImage(
  props: SetPosterImageProps & { adaptive?: false },
): SetPosterMedia;
export function renderSetPosterImage(
  props: SetPosterImageProps,
): SetPosterMedia | SetPosterAdaptiveMedia {
  return renderSetImage({
    ...props,
    alt: "",
    fit: "cover",
    priority: true,
  }) as SetPosterMedia | SetPosterAdaptiveMedia;
}

interface SetPosterBaseProps {
  /** Foreground HTML content above the media. Caller sanitizes untrusted content. */
  children?: string;
  /** DOM id. */
  id?: string;
  /** Surface context. Emits `data-set-surface` when provided. */
  surface?: SetPosterSurface;
}

export type SetPosterProps = SetPosterBaseProps &
  (
    | {
        /** Absolute theme lock for foreground content over non-themeable media. */
        contentTheme?: SetTheme;
        /** Background media; build with `renderSetPosterImage`. */
        media: SetPosterMedia;
      }
    | {
        /** Adaptive media follows the ambient scheme; a lock is incoherent. */
        contentTheme?: never;
        /** Adaptive background media; build with `renderSetPosterImage`. */
        media: SetPosterAdaptiveMedia;
      }
  );

/**
 * Builds the IR tree for the Set poster component.
 *
 * Accepts the props union loosely: adapters route media through slots,
 * so the adaptive/contentTheme exclusion is enforced by `SetPosterProps`
 * at authoring surfaces rather than here.
 *
 * @param props - Poster component props.
 * @returns IR node for a poster container.
 */
export function buildSetPoster({
  children,
  contentTheme,
  id,
  media,
  surface,
}: SetPosterBaseProps & {
  contentTheme?: SetTheme;
  media: SetPosterMedia | SetPosterAdaptiveMedia;
}): SetNode {
  const normalizedId = normalizeOptionalHtmlId(id);
  const resolvedSurface = contentTheme ? (surface ?? "default") : surface;
  const posterChildren: SetNode[] = [
    {
      kind: "element",
      tag: "div",
      attrs: { class: "image-wrapper" },
      children: [{ kind: "raw", html: media }],
    },
  ];

  if (children) {
    posterChildren.push({
      kind: "element",
      tag: "div",
      attrs: { class: "content" },
      children: [{ kind: "raw", html: children }],
    });
  }

  return {
    kind: "element",
    tag: "div",
    attrs: {
      class: "set-poster",
      "data-set-content-theme": contentTheme,
      "data-set-surface": resolvedSurface,
      id: normalizedId,
    },
    children: posterChildren,
  };
}

/**
 * SSR renderer for the Set poster component.
 *
 * Emits a single `div.poster` root containing a media wrapper behind optional
 * trusted foreground content. `contentTheme`, when provided, is an absolute
 * local foreground theme override intended for poster-like content over
 * non-themeable media.
 *
 * @param props - Poster component props.
 * @returns HTML string for a poster container.
 */
export function renderSetPoster(props: SetPosterProps): string {
  return serializeSetNode(buildSetPoster(props));
}

/** Declarative poster contract mirror for tooling, docs, and adapters. */
export const SET_POSTER_SPEC: SetComponentSpec = {
  name: "poster",
  category: "structure",
  description: "Use `poster` to layer content over background media.",
  output: { element: "div", class: "set-poster" },
  content: {
    kind: "slots",
    slots: [
      { prop: "media", kind: "html" },
      { prop: "children", kind: "html" },
    ],
  },
  props: {
    children: {
      description: "Foreground content rendered over the media.",
      type: { kind: "html" },
    },
    contentTheme: {
      description:
        "Absolute theme lock for foreground content over non-themeable media.",
      ignoredWhen:
        "`media` is adaptive (it matches the surrounding scheme by itself)",
      type: { kind: "enum", values: ["light", "dark"] },
    },
    id: {
      description: "DOM id.",
      type: { kind: "string" },
    },
    media: {
      description:
        "Background media markup. Build with `renderSetPosterImage`.",
      required: true,
      type: { kind: "html" },
    },
    surface: {
      description: "Surface context.",
      type: {
        kind: "enum",
        values: [
          "default",
          "brandSubtle",
          "brand",
          "brandSecondary",
          "brandTertiary",
        ],
      },
    },
  },
  events: {},
  rules: {
    attributes: [
      {
        target: { on: "host" },
        attribute: "data-set-content-theme",
        condition: { kind: "when-provided", prop: "contentTheme" },
        value: { kind: "prop", prop: "contentTheme" },
      },
      {
        target: { on: "host" },
        attribute: "data-set-surface",
        condition: {
          kind: "all",
          of: [
            { kind: "when-provided", prop: "contentTheme" },
            { kind: "not", of: { kind: "when-provided", prop: "surface" } },
          ],
        },
        value: { kind: "literal", text: "default" },
      },
      {
        target: { on: "host" },
        attribute: "data-set-surface",
        condition: { kind: "when-provided", prop: "surface" },
        value: { kind: "prop", prop: "surface" },
      },
      {
        target: { on: "host" },
        attribute: "id",
        condition: { kind: "when-non-empty", prop: "id" },
        value: { kind: "prop", prop: "id" },
      },
    ],
  },
};
