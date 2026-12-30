import { serializeSetNode, type SetNode } from "../../helpers/node.js";
import { normalizeOptionalHtmlId } from "../../helpers/string.js";
import {
  resolveSetMotion,
  SET_MOTION_ATTRIBUTE,
  watchSetMotion,
} from "../../runtime/motion.js";
import type { SetComponentSpec } from "../../spec.js";
import type { SetAspectRatio } from "../../types.js";

export const SET_IMAGE_TAG_NAME = "set-image";

export type SetImageAspectRatio = SetAspectRatio;
export type SetImageFit = "intrinsic" | "fluid" | "cover";
export type SetImageGravity =
  "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW" | "C";
export type SetImageScheme = "light" | "dark";
export interface SetImageSource {
  /**
   * The intrinsic height of the source, in pixels.
   */
  height?: number;
  /**
   * Media condition that is evaluated for the source.
   * Same format as the HTML `source[media]` attribute.
   */
  media?: string;
  /**
   * The HTML `sizes` attribute for the source.
   */
  sizes?: string;
  /**
   * A comma-separated list of candidate image sources.
   * Same format as the HTML `source[srcset]` attribute.
   */
  srcSet: string;
  /**
   * Intro overlay for this source in an `animated` sequence. Requires the
   * top-level `leadSrc`, which turns sequencing on.
   */
  leadSrc?: string;
  /**
   * Reduced-motion still for this source's animated asset.
   */
  stillSrc?: string;
  /**
   * MIME type for the `srcSet` resources.
   */
  type?: string;
  /**
   * The intrinsic width of the source, in pixels.
   */
  width?: number;
}

export interface SetImageProps {
  /** Show the light or dark variant to match the surrounding scheme. @default false */
  adaptive?: boolean;
  /** Alternative text. @default "" */
  alt?: string;
  /** Aspect ratio applied to the wrapper. */
  aspectRatio?: SetImageAspectRatio;
  /** Layout mode. @default "intrinsic" */
  fit?: SetImageFit;
  /** Enables default image shadow treatment. @default false */
  shadow?: boolean;
  /** Height in pixels. */
  height?: number;
  /** DOM id. */
  id?: string;
  /** Defers loading until the image is near the viewport. @default false */
  lazy?: boolean;
  /** Intro overlay that plays once, then reveals `src`. */
  leadSrc?: string;
  /** Shows a pattern until the image loads. @default false */
  placeholder?: boolean;
  /** Marks the image as high priority for fetch. @default false */
  priority?: boolean;
  /** Focal gravity for the cover crop. @default "C" */
  gravity?: SetImageGravity;
  /** Applies the default corner radius. @default false */
  radius?: boolean;
  /** HTML `sizes` attribute. */
  sizes?: string;
  /** Responsive source-set definitions for `<picture>`. */
  sources?: SetImageSource[];
  /** Candidate sources for the fallback `<img>` (HTML `img[srcset]` format). */
  srcSet?: string;
  /** Reduced-motion still. */
  stillSrc?: string;
  /** Image source URL. */
  src: string;
  /** Width in pixels. */
  width?: number;
}

/**
 * Builds the IR tree for the Set image component.
 *
 * @param props - Image component props.
 * @returns IR node for image/picture markup.
 */
export function buildSetImage({
  adaptive,
  alt = "",
  aspectRatio,
  fit = "intrinsic",
  gravity = "C",
  height,
  id,
  lazy,
  leadSrc,
  placeholder,
  priority,
  radius,
  shadow,
  sizes,
  sources,
  src,
  srcSet,
  stillSrc,
  width,
}: SetImageProps): SetNode {
  const cover = fit === "cover";
  const normalizedId = normalizeOptionalHtmlId(id);
  const normalizedSrc = src.trim();
  const normalizedSrcSet = srcSet?.trim();
  const normalizedLeadSrc = leadSrc?.trim();
  const normalizedStillSrc = stillSrc?.trim();
  const normalizedSizes = sizes?.trim();
  const normalizedSources =
    sources?.map((source, index) => {
      const normalizedSrcSet = source.srcSet.trim();
      const normalizedMedia = source.media?.trim();
      const normalizedType = source.type?.trim();
      const normalizedSourceSizes = source.sizes?.trim();
      const normalizedSourceLeadSrc = source.leadSrc?.trim();
      const normalizedSourceStillSrc = source.stillSrc?.trim();

      if (!normalizedSrcSet) {
        throw new Error(`sources[${index}].srcSet must be non-empty.`);
      }

      return {
        height: source.height,
        leadSrc: normalizedSourceLeadSrc || undefined,
        media: normalizedMedia || undefined,
        sizes: normalizedSourceSizes || undefined,
        srcSet: normalizedSrcSet,
        stillSrc: normalizedSourceStillSrc || undefined,
        type: normalizedType || undefined,
        width: source.width,
      };
    }) || [];

  if (!normalizedSrc) {
    throw new Error("src must be a non-empty string.");
  }

  if (
    adaptive &&
    [
      normalizedSrc,
      normalizedSrcSet,
      ...normalizedSources.map((source) => source.srcSet),
    ].some((url) => url?.includes("#"))
  ) {
    throw new Error("adaptive sources must not contain URL fragments.");
  }

  // An image is animated when a `stillSrc` is provided: the reduced-motion
  // fallback is the one non-negotiable layer, so its presence opts in to the
  // animated machinery. Nothing here animates the asset itself.
  const animated = Boolean(normalizedStillSrc);
  const animatedPaired = Boolean(animated && adaptive);
  // A `leadSrc` opts into sequencing: it plays once as an overlay, then fades
  // to reveal `src`.
  const sequenced = Boolean(animated && normalizedLeadSrc);
  const hasLeadSrc =
    Boolean(normalizedLeadSrc) ||
    normalizedSources.some((source) => source.leadSrc);

  if (!animated && hasLeadSrc) {
    throw new Error("leadSrc requires a stillSrc.");
  }

  if (
    !normalizedLeadSrc &&
    normalizedSources.some((source) => source.leadSrc)
  ) {
    throw new Error("sources leadSrc requires a top-level leadSrc.");
  }

  if (!animated && normalizedSources.some((source) => source.stillSrc)) {
    throw new Error("sources stillSrc requires a top-level stillSrc.");
  }

  if (animated) {
    const motionUrls = [
      normalizedSrc,
      normalizedSrcSet,
      normalizedLeadSrc,
      ...normalizedSources.flatMap((source) => [source.srcSet, source.leadSrc]),
    ].filter((url): url is string => Boolean(url));
    const tokened = motionUrls.filter((url) => url.includes("{scheme}"));

    if (adaptive && tokened.length !== motionUrls.length) {
      throw new Error(
        "adaptive animated sources must contain a {scheme} placeholder.",
      );
    }

    if (!adaptive && tokened.length > 0) {
      throw new Error(
        "the {scheme} placeholder requires adaptive to enable light/dark.",
      );
    }

    const stillUrls = [
      normalizedStillSrc,
      ...normalizedSources.map((source) => source.stillSrc),
    ].filter((url): url is string => Boolean(url));

    if (stillUrls.some((url) => url.includes("#"))) {
      throw new Error("stillSrc must not contain URL fragments.");
    }
  }

  // Split like the browser: comma + whitespace, so embedded URL commas
  // survive. Anything beyond URL + one descriptor is ambiguous — throw.
  const withScheme = (srcSet: string, scheme: SetImageScheme): string =>
    srcSet
      .split(/,\s+/)
      .map((candidate) => {
        const [url, ...descriptor] = candidate.trim().split(/\s+/);
        if (!url || descriptor.length > 1) {
          throw new Error(
            "adaptive srcSet candidates must be a URL plus at most one descriptor, separated by a comma and whitespace.",
          );
        }
        return [`${url}#${scheme}`, ...descriptor].join(" ");
      })
      .join(", ");

  const buildMediaNode = (scheme?: SetImageScheme): SetNode => {
    const imgNode: SetNode = {
      kind: "element",
      tag: "img",
      attrs: {
        alt,
        class: "img",
        "data-scheme":
          scheme && normalizedSources.length === 0 ? scheme : undefined,
        fetchpriority: priority ? "high" : undefined,
        height: cover ? undefined : height ? String(height) : undefined,
        loading: lazy && !priority ? "lazy" : undefined,
        sizes:
          normalizedSources.length > 0
            ? undefined
            : normalizedSizes || undefined,
        src: scheme ? `${normalizedSrc}#${scheme}` : normalizedSrc,
        srcset:
          normalizedSrcSet && scheme
            ? withScheme(normalizedSrcSet, scheme)
            : normalizedSrcSet || undefined,
        width: cover ? undefined : width ? String(width) : undefined,
      },
      children: [],
    };

    if (normalizedSources.length === 0) {
      return imgNode;
    }

    const sourceNodes: SetNode[] = normalizedSources.map((source) => ({
      kind: "element",
      tag: "source",
      attrs: {
        height: source.height ? String(source.height) : undefined,
        media: source.media,
        sizes: source.sizes,
        srcset: scheme ? withScheme(source.srcSet, scheme) : source.srcSet,
        type: source.type,
        width: source.width ? String(source.width) : undefined,
      },
      children: [],
    }));
    return {
      kind: "element",
      tag: "picture",
      attrs: { "data-scheme": scheme },
      children: [...sourceNodes, imgNode],
    };
  };

  // Two scheme mechanisms: motion URLs substitute a `{scheme}` token per file;
  // the still appends a `#light`/`#dark` fragment. Both no-op without a scheme.
  const reducedMotion = "(prefers-reduced-motion: reduce)";
  const substituteScheme = (url: string, scheme?: SetImageScheme): string =>
    scheme ? url.replaceAll("{scheme}", scheme) : url;
  const withStillScheme = (url: string, scheme?: SetImageScheme): string =>
    scheme ? `${url}#${scheme}` : url;

  // A media list matches when any of its queries does, so each query takes
  // the condition. Only top-level commas split the list.
  const withMotionCondition = (condition: string, media?: string): string => {
    if (!media) return condition;
    const queries: string[] = [];
    let depth = 0;
    let start = 0;
    for (let index = 0; index < media.length; index += 1) {
      const character = media[index];
      if (character === "(") depth += 1;
      else if (character === ")") depth -= 1;
      else if (character === "," && depth === 0) {
        queries.push(media.slice(start, index));
        start = index + 1;
      }
    }
    queries.push(media.slice(start));
    return queries
      .map((query) => query.trim())
      .filter(Boolean)
      .map((query) => `${condition} and ${query}`)
      .join(", ");
  };

  // Stills are placed first: `<picture>` uses the first matching source, so
  // under reduced motion the browser downloads only the still.
  const buildAnimatedMediaNode = (scheme?: SetImageScheme): SetNode => {
    const stillSources: SetNode[] = normalizedSources
      .filter((source) => source.stillSrc)
      .map((source) => ({
        kind: "element",
        tag: "source",
        attrs: {
          height: source.height ? String(source.height) : undefined,
          media: withMotionCondition(reducedMotion, source.media),
          srcset: withStillScheme(source.stillSrc as string, scheme),
          width: source.width ? String(source.width) : undefined,
        },
        children: [],
      }));

    stillSources.push({
      kind: "element",
      tag: "source",
      attrs: {
        media: reducedMotion,
        srcset: withStillScheme(normalizedStillSrc as string, scheme),
      },
      children: [],
    });

    const motionSources: SetNode[] = normalizedSources.map((source) => ({
      kind: "element",
      tag: "source",
      attrs: {
        height: source.height ? String(source.height) : undefined,
        media: source.media,
        sizes: source.sizes,
        srcset: substituteScheme(source.srcSet, scheme),
        type: source.type,
        width: source.width ? String(source.width) : undefined,
      },
      children: [],
    }));

    const imgNode: SetNode = {
      kind: "element",
      tag: "img",
      attrs: {
        alt,
        class: "img",
        fetchpriority: priority ? "high" : undefined,
        height: cover ? undefined : height ? String(height) : undefined,
        loading: lazy && !priority ? "lazy" : undefined,
        sizes:
          normalizedSources.length > 0
            ? undefined
            : normalizedSizes || undefined,
        src: substituteScheme(normalizedSrc, scheme),
        srcset: normalizedSrcSet
          ? substituteScheme(normalizedSrcSet, scheme)
          : undefined,
        width: cover ? undefined : width ? String(width) : undefined,
      },
      children: [],
    };

    return {
      kind: "element",
      tag: "picture",
      attrs: { "data-scheme": scheme },
      children: [...stillSources, ...motionSources, imgNode],
    };
  };

  // The lead overlay plays once, then CSS fades it to reveal `src`. Its motion
  // is gated to `prefers-reduced-motion: no-preference` so it neither loads nor
  // shows under reduced motion; the still stands in as its fallback image. It
  // is decorative (empty alt): the base layer is always in the DOM and its img
  // carries the alt, so the overlay must not announce a duplicate.
  const buildAnimatedLead = (scheme?: SetImageScheme): SetNode => {
    const noPreference = "(prefers-reduced-motion: no-preference)";
    const motionSources: SetNode[] = normalizedSources
      .map((source): SetNode | undefined => {
        if (!source.leadSrc) return undefined;
        return {
          kind: "element",
          tag: "source",
          attrs: {
            height: source.height ? String(source.height) : undefined,
            media: withMotionCondition(noPreference, source.media),
            sizes: source.sizes,
            srcset: substituteScheme(source.leadSrc, scheme),
            type: source.type,
            width: source.width ? String(source.width) : undefined,
          },
          children: [],
        };
      })
      .filter((node): node is SetNode => Boolean(node));

    motionSources.push({
      kind: "element",
      tag: "source",
      attrs: {
        media: noPreference,
        sizes:
          normalizedSources.length > 0
            ? undefined
            : normalizedSizes || undefined,
        srcset: substituteScheme(normalizedLeadSrc as string, scheme),
      },
      children: [],
    });

    const imgNode: SetNode = {
      kind: "element",
      tag: "img",
      attrs: {
        alt: "",
        class: "img",
        height: cover ? undefined : height ? String(height) : undefined,
        src: withStillScheme(normalizedStillSrc as string, scheme),
        width: cover ? undefined : width ? String(width) : undefined,
      },
      children: [],
    };

    return {
      kind: "element",
      tag: "picture",
      attrs: { "data-scheme": scheme, "data-layer": "lead" },
      children: [...motionSources, imgNode],
    };
  };

  // Sequence overlays a lead layer (plays once, fades) on the base `src`
  // picture; otherwise just the base picture.
  const buildAnimatedScheme = (scheme?: SetImageScheme): SetNode[] =>
    sequenced
      ? [buildAnimatedMediaNode(scheme), buildAnimatedLead(scheme)]
      : [buildAnimatedMediaNode(scheme)];

  const mediaNodes: SetNode[] = animated
    ? animatedPaired
      ? [...buildAnimatedScheme("light"), ...buildAnimatedScheme("dark")]
      : buildAnimatedScheme()
    : adaptive
      ? [buildMediaNode("light"), buildMediaNode("dark")]
      : [buildMediaNode()];

  const styleChunks: string[] = [];
  if (height) styleChunks.push(`--set-image-block-size: ${height / 16}rem`);
  if (width) styleChunks.push(`--set-image-inline-size: ${width / 16}rem`);

  return {
    kind: "element",
    tag: SET_IMAGE_TAG_NAME,
    attrs: {
      class: "set-image",
      "data-adaptive": Boolean(adaptive),
      "data-animated": Boolean(animated),
      "data-sequenced": sequenced,
      "data-aspect-ratio": cover && !height ? aspectRatio : undefined,
      "data-fluid": fit === "fluid",
      "data-gravity": cover && gravity !== "C" ? gravity : undefined,
      "data-placeholder": Boolean(placeholder),
      "data-shadow": Boolean(shadow),
      "data-object-fit": cover ? "cover" : undefined,
      "data-radius": Boolean(radius),
      id: normalizedId,
      style: styleChunks.length > 0 ? styleChunks.join("; ") : undefined,
    },
    children: mediaNodes,
  };
}

/**
 * SSR renderer for the Set image component.
 *
 * Emits meaningful light-DOM HTML inside a `set-image` host. The output is
 * functional without JS — scheme selection and the reduced-motion still are
 * CSS-driven; the sequenced hand-off is performed by `defineSetImage`, and
 * without it a sequenced image simply holds the lead overlay's last frame.
 *
 * @param props - Image component props.
 * @returns HTML string for image/picture markup.
 */
export function renderSetImage(props: SetImageProps): string {
  return serializeSetNode(buildSetImage(props));
}

/**
 * Defines the `set-image` custom element runtime.
 *
 * Safe to call multiple times, and entirely optional. It only affects
 * *sequenced* (`leadSrc`) images: it arms each lead overlay's hand-off once
 * that overlay's frames have loaded, so the reveal runs from playback
 * readiness rather than a render-anchored timer that can clip on slow
 * connections. Without it a sequenced image holds the lead overlay's last
 * frame and never reveals the base.
 */
export function defineSetImage(): void {
  if (customElements.get(SET_IMAGE_TAG_NAME)) return;

  const reducedMotionMedia = "(prefers-reduced-motion: reduce)";
  const noPreferenceMedia = "(prefers-reduced-motion: no-preference)";

  // What a source's media becomes with motion switched off. A still is
  // limited to reduced motion, so that condition is dropped and the rest,
  // which picks the size, is kept. A lead's motion source matches nothing.
  const stillMedia = (media: string): string => {
    if (media.includes(noPreferenceMedia)) return "not all";
    if (!media.includes(reducedMotionMedia)) return media;
    return media
      .replaceAll(`${reducedMotionMedia} and `, "")
      .replaceAll(reducedMotionMedia, "all");
  };

  class SetImageElement extends HTMLElement {
    #media = new WeakMap<HTMLSourceElement, string>();
    #stopWatching: (() => void) | undefined;

    connectedCallback(): void {
      // Only animated images have anything to enhance.
      if (!this.hasAttribute("data-animated")) return;

      this.#stopWatching?.();
      this.#stopWatching = watchSetMotion(this, () => {
        this.#sync();
      });
      this.#sync();
    }

    disconnectedCallback(): void {
      this.#stopWatching?.();
      this.#stopWatching = undefined;
    }

    // A picture picks its source by media query alone, so with motion
    // switched off the sources' queries are rewritten to pick the stills,
    // and put back when motion returns. Under reduced motion the queries
    // already pick the stills.
    #sync(): void {
      const off = this.closest(`[${SET_MOTION_ATTRIBUTE}="off"]`) !== null;

      // The leads whose sources changed are loading a different file.
      const reloading = new Set<Element>();
      for (const source of this.querySelectorAll("source")) {
        const media = this.#media.get(source) ?? source.media;
        this.#media.set(source, media);
        const next = off ? stillMedia(media) : media;
        if (source.media === next) continue;
        source.media = next;
        const lead = source.closest('[data-layer="lead"]');
        if (lead) reloading.add(lead);
      }

      // A sequenced image has a lead overlay to hand off from; a paired
      // image has one per scheme. Without motion CSS hides the overlays, so
      // the sequence is left alone, and armed again when motion returns.
      const leads = this.querySelectorAll<HTMLElement>('[data-layer="lead"]');
      if (!resolveSetMotion(this)) {
        for (const lead of leads) lead.removeAttribute("data-sequencing");
        return;
      }

      for (const lead of leads) {
        if (lead.hasAttribute("data-sequencing")) continue;
        this.#anchor(lead, reloading.has(lead));
      }
    }

    // Arm the overlay's hide from playback readiness. The CSS hide only runs
    // once `data-sequencing` is set, so until then the lead holds its last
    // frame — nothing can clip the hand-off before the frames have loaded.
    #anchor(lead: HTMLElement, reloading = false): void {
      const img = lead.querySelector("img");
      if (!img) return;

      const start = (): void => {
        lead.setAttribute("data-sequencing", "");
      };

      // `complete` can read true before the `<picture>` has selected and begun
      // loading its source — arming then would hide before the frames render
      // and clip a slow load. `naturalWidth` is only non-zero once real pixels
      // have loaded, so gate on it; otherwise wait for the load (or error, so
      // a broken source still hides). A lead that is loading a different file
      // still reads as complete from the last one, so it always waits.
      if (!reloading && img.complete && img.naturalWidth > 0) {
        start();
      } else {
        img.addEventListener("load", start, { once: true });
        img.addEventListener("error", start, { once: true });
      }
    }
  }

  customElements.define(SET_IMAGE_TAG_NAME, SetImageElement);
}

/** Declarative image contract mirror for tooling, docs, and adapters. */
export const SET_IMAGE_SPEC: SetComponentSpec = {
  name: "image",
  category: "graphic",
  description:
    "Use `image` to render a responsive image with intrinsic, fluid, or cover fit, and optional art-directed `sources`.",
  output: { element: SET_IMAGE_TAG_NAME, class: "set-image" },
  content: { kind: "none" },
  props: {
    adaptive: {
      default: false,
      description:
        "Shows the image's light or dark variant to match the surrounding color scheme. Use with adaptive assets exported from Screen, which carry both variants in one file; the component selects one by adding `#light`/`#dark` to the URL. With an animated image (opted in by `stillSrc`), it pairs light/dark webp instead, via a `{scheme}` placeholder in the URLs.",
      type: { kind: "boolean" },
    },
    alt: {
      default: "",
      description: "Alternative text. Leave empty for decorative images.",
      type: { kind: "string" },
    },
    gravity: {
      default: "C",
      description: "Focal point used when cropping.",
      ignoredWhen: '`fit` is not `"cover"`',
      type: {
        kind: "enum",
        values: ["N", "NE", "E", "SE", "S", "SW", "W", "NW", "C"],
      },
    },
    radius: {
      default: false,
      description: "Applies the default corner radius.",
      type: { kind: "boolean" },
    },
    aspectRatio: {
      description: "Aspect ratio applied to the wrapper.",
      ignoredWhen: '`fit` is not `"cover"`, or `height` is set',
      type: {
        kind: "enum",
        values: ["1:1", "4:5", "3:2", "16:9", "21:9", "3:1", "4:1"],
      },
    },
    fit: {
      default: "intrinsic",
      description:
        "Layout mode. `intrinsic` renders at the image's own dimensions, `fluid` scales to the container's full inline size at the active source's aspect ratio, `cover` renders a cropped fill (`object-fit: cover`) sized by the wrapper. For `fluid`, provide candidates sized for large viewports via `srcSet`/`sources` so upscaled rendering stays sharp.",
      type: { kind: "enum", values: ["intrinsic", "fluid", "cover"] },
    },
    shadow: {
      default: false,
      description: "Applies a drop shadow to the image.",
      type: { kind: "boolean" },
    },
    height: {
      description:
        "Height in pixels. Under `intrinsic` and `fluid`, an aspect-ratio hint — with `width`, reserves the correctly shaped box before load; rendered height follows the aspect ratio. Under `cover`, the wrapper's block size, overriding `aspectRatio`.",
      type: { kind: "number" },
    },
    id: {
      description: "DOM id.",
      type: { kind: "string" },
    },
    lazy: {
      default: false,
      description: "Defers loading until the image is near the viewport.",
      type: { kind: "boolean" },
    },
    placeholder: {
      default: false,
      description:
        "Shows a pattern in the image's place until it loads. For opaque images only.",
      ignoredWhen: '`fit` is not `"cover"` and `width` or `height` is not set',
      type: { kind: "boolean" },
    },
    priority: {
      default: false,
      description:
        "Marks the image as high priority for fetch. Overrides `lazy`.",
      type: { kind: "boolean" },
    },
    sizes: {
      description: "`sizes` attribute used with `srcSet`.",
      ignoredWhen: "`sources` are provided",
      type: { kind: "string" },
    },
    sources: {
      description: "Responsive sources rendered inside a `<picture>`.",
      type: {
        kind: "array",
        itemShape: {
          height: {
            description: "Intrinsic height in pixels.",
            type: { kind: "number" },
          },
          media: {
            description: "`media` condition evaluated for the source.",
            type: { kind: "string" },
          },
          sizes: {
            description: "`sizes` attribute for the source.",
            type: { kind: "string" },
          },
          srcSet: {
            description: "Candidate sources for this media entry.",
            required: true,
            type: { kind: "string" },
          },
          leadSrc: {
            description:
              "Intro overlay for this source in an animated sequence. Requires the top-level `leadSrc`, which turns sequencing on.",
            type: { kind: "string" },
          },
          stillSrc: {
            description:
              "Reduced-motion still for this source's animated asset. For a light/dark still, use an adaptive SVG.",
            type: { kind: "string" },
          },
          type: {
            description: "MIME type for the source resources.",
            type: { kind: "string" },
          },
          width: {
            description: "Intrinsic width in pixels.",
            type: { kind: "number" },
          },
        },
      },
    },
    srcSet: {
      description: "Candidate sources for the fallback image.",
      type: { kind: "string" },
    },
    leadSrc: {
      description:
        "An intro overlay that sequences an animated image (requires `stillSrc`): `leadSrc` plays once, then the component reveals `src` after a fixed hold. Follows the same `{scheme}` rules as animated sources (see `stillSrc`).",
      type: { kind: "string" },
    },
    stillSrc: {
      description:
        "Reduced-motion still; providing it marks the image as animated (e.g. an animated `webp` in `src`). The still is shown when the user prefers reduced motion. Any image works; for a light/dark still use an adaptive SVG exported from Screen, which the component selects with `#light`/`#dark` when combined with `adaptive`. With `adaptive`, the animated `src`/`srcSet`/`sources` URLs carry no Cloudinary version and a `{scheme}` placeholder — matching Screen's animated exports — which the component substitutes across a light/dark pair; without it, a single unthemed animated asset renders. Add a `leadSrc` to sequence: it plays once as an overlay, then reveals `src` after a fixed hold.",
      type: { kind: "string" },
    },
    src: {
      description: "Image source URL.",
      required: true,
      type: { kind: "string" },
    },
    width: {
      description:
        "Width in pixels. Under `intrinsic`, the rendered width, capped at the container; under `fluid`, an aspect-ratio hint; under `cover`, the wrapper's inline size (`aspectRatio` still derives the block size while `height` is unset).",
      type: { kind: "number" },
    },
  },
  events: {},
  rules: {
    attributes: [
      {
        target: { on: "host" },
        attribute: "data-adaptive",
        condition: { kind: "when-truthy", prop: "adaptive" },
      },
      {
        target: { on: "host" },
        attribute: "data-animated",
        condition: { kind: "when-non-empty", prop: "stillSrc" },
      },
      {
        target: { on: "host" },
        attribute: "data-sequenced",
        condition: { kind: "when-non-empty", prop: "leadSrc" },
      },
      {
        target: { on: "host" },
        attribute: "data-object-fit",
        condition: { kind: "when-equals", prop: "fit", to: "cover" },
        value: { kind: "literal", text: "cover" },
      },
      {
        target: { on: "host" },
        attribute: "data-placeholder",
        condition: { kind: "when-truthy", prop: "placeholder" },
      },
      {
        target: { on: "host" },
        attribute: "data-shadow",
        condition: { kind: "when-truthy", prop: "shadow" },
      },
      {
        target: { on: "host" },
        attribute: "data-radius",
        condition: { kind: "when-truthy", prop: "radius" },
      },
      {
        target: { on: "host" },
        attribute: "data-fluid",
        condition: { kind: "when-equals", prop: "fit", to: "fluid" },
      },
      {
        target: { on: "descendant", selector: "img" },
        attribute: "class",
        condition: { kind: "always" },
        value: { kind: "literal", text: "img" },
      },
      {
        target: { on: "descendant", selector: "img" },
        attribute: "alt",
        condition: { kind: "always" },
        value: { kind: "prop", prop: "alt" },
      },
      {
        target: { on: "descendant", selector: "img" },
        attribute: "src",
        condition: { kind: "always" },
        value: { kind: "template", pattern: "{src}" },
      },
      {
        target: { on: "descendant", selector: "img" },
        attribute: "srcset",
        condition: { kind: "when-non-empty", prop: "srcSet" },
        value: { kind: "prop", prop: "srcSet" },
      },
      {
        target: { on: "descendant", selector: "img" },
        attribute: "fetchpriority",
        condition: { kind: "when-truthy", prop: "priority" },
        value: { kind: "literal", text: "high" },
      },
      {
        target: { on: "descendant", selector: "img" },
        attribute: "loading",
        condition: {
          kind: "all",
          of: [
            { kind: "when-truthy", prop: "lazy" },
            { kind: "not", of: { kind: "when-truthy", prop: "priority" } },
          ],
        },
        value: { kind: "literal", text: "lazy" },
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
