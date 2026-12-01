/**
 * Runtime access to Set's tokens as they resolve at an element, for drawing
 * in canvas or WebGL, which can't read CSS custom properties themselves.
 *
 * A token's value depends on the brand, the theme, the surface, a locked
 * content theme and the OS scheme, so each helper resolves it through
 * computed style at the element and lets the cascade do the work. Nothing is
 * cached: resolve once per change, and use `watchSetTokens` to learn when a
 * change may have moved a value.
 */
import { matchSetMedia, SET_DARK_SCHEME_QUERY } from "../helpers/scheme.js";
import { easingFrom, type SetEasing } from "./easing.js";

/** A color resolved to sRGB: channels from 0 to 1, and a canvas-ready string. */
export interface SetResolvedColor {
  alpha: number;
  b: number;
  /** For a canvas `fillStyle` or `strokeStyle`. */
  css: string;
  g: number;
  r: number;
}

/** A length unit `resolveSetLength` can return. */
export type SetLengthUnit = "px" | "rem";

/** The ancestor attributes that change which token values apply. */
const CONTEXT_ATTRIBUTES = [
  "data-set-brand",
  "data-set-content-theme",
  "data-set-surface",
  "data-set-theme",
];

/** The media features that change which token values apply. */
const CONTEXT_QUERIES = [SET_DARK_SCHEME_QUERY, "(forced-colors: active)"];

/** The token's own value at the element, or undefined if it isn't set. */
const rawValue = (element: Element, token: string): string | undefined => {
  const view = element.ownerDocument.defaultView;
  const value = view?.getComputedStyle(element).getPropertyValue(token).trim();
  return value || undefined;
};

/**
 * Reads a property set to the token on a hidden probe inside the element, so
 * the browser computes the value: colors to a color, lengths to pixels,
 * times to seconds, whatever calc() or var() the token holds. A token of the
 * wrong kind for the property computes as the property's own default, so
 * pick the helper that matches the token.
 */
const probe = (
  element: Element,
  token: string,
  property: string,
): string | undefined => {
  if (!rawValue(element, token)) return undefined;

  const document = element.ownerDocument;
  const span = document.createElement("span");
  span.hidden = true;
  span.style.setProperty(property, `var(${token})`);
  element.append(span);
  const value = document.defaultView
    ?.getComputedStyle(span)
    .getPropertyValue(property)
    .trim();
  span.remove();
  return value || undefined;
};

/** One scratch pixel per document, for reading colors back. */
const swatches = new WeakMap<Document, CanvasRenderingContext2D | null>();

const swatch = (document: Document): CanvasRenderingContext2D | null => {
  if (!swatches.has(document)) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    swatches.set(
      document,
      canvas.getContext("2d", { willReadFrequently: true }),
    );
  }
  return swatches.get(document) ?? null;
};

/**
 * Resolves a color token at the element, in sRGB.
 *
 * The computed color is painted to a pixel and read back, so any color
 * syntax the browser understands comes out as sRGB channels, clamped where
 * the color is outside sRGB, with no color parser of our own.
 *
 * @param element - Where the token is resolved: its theme, surface and brand.
 * @param token - The custom property, e.g. `--set-color-foreground-default`.
 * @returns The color, or undefined if the token isn't set at the element.
 */
export function resolveSetColor(
  element: Element,
  token: string,
): SetResolvedColor | undefined {
  const color = probe(element, token, "color");
  const context = color ? swatch(element.ownerDocument) : null;
  if (!color || !context) return undefined;

  context.clearRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data;
  const alpha = a / 255;

  return {
    alpha,
    b: b / 255,
    css: alpha === 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${alpha})`,
    g: g / 255,
    r: r / 255,
  };
}

/**
 * Resolves an easing token at the element to a progress function, for
 * animating in canvas or WebGL on Set's curves.
 *
 * It follows `cubic-bezier()`, `steps()` and the CSS keywords, such as
 * `ease-in-out` and `linear`.
 *
 * @param element - Where the token is resolved.
 * @param token - The custom property, e.g. `--set-motion-easing-ease-in-out`.
 * @returns Progress for a time, both from 0 to 1, or undefined if the token
 *   isn't set at the element or isn't a timing function it can follow.
 */
export function resolveSetEasing(
  element: Element,
  token: string,
): SetEasing | undefined {
  // Computed timing functions come back normalised, keywords included.
  const value = probe(element, token, "transition-timing-function");
  return value ? easingFrom(value) : undefined;
}

/**
 * Resolves a duration token at the element.
 *
 * @param element - Where the token is resolved.
 * @param token - The custom property, e.g. `--set-motion-duration-5000`.
 * @returns Milliseconds, or undefined if the token isn't set at the element.
 */
export function resolveSetTime(
  element: Element,
  token: string,
): number | undefined {
  // Computed durations are always in seconds.
  const value = probe(element, token, "transition-duration");
  const seconds = value ? Number.parseFloat(value) : Number.NaN;
  return Number.isFinite(seconds) ? seconds * 1000 : undefined;
}

/**
 * Resolves a length token at the element.
 *
 * `rem` divides by the root's font size. Breakpoints are the exception to
 * watch: in a media query, `rem` is the browser's default font size, which
 * matches the root's unless the page sets its own.
 *
 * @param element - Where the token is resolved: responsive tokens resolve
 *   at the current viewport size.
 * @param token - The custom property, e.g. `--set-spacing-horizontal-400`.
 * @param unit - `px` (the default) or `rem`.
 * @returns The length, or undefined if the token isn't set at the element.
 */
export function resolveSetLength(
  element: Element,
  token: string,
  unit: SetLengthUnit = "px",
): number | undefined {
  // Outline offset takes any length, negative too, and computes to pixels.
  const value = probe(element, token, "outline-offset");
  const pixels = value?.endsWith("px") ? Number.parseFloat(value) : Number.NaN;
  if (!Number.isFinite(pixels)) return undefined;
  if (unit === "px") return pixels;

  const root = element.ownerDocument.documentElement;
  const view = element.ownerDocument.defaultView;
  const fontSize = Number.parseFloat(
    view?.getComputedStyle(root).fontSize ?? "",
  );
  return pixels / (fontSize || 16);
}

/**
 * Resolves a token to its value at the element, as a string: for keywords
 * and other values the other helpers don't cover, such as a blend mode or an
 * easing curve.
 *
 * @param element - Where the token is resolved.
 * @param token - The custom property, e.g. `--set-effect-blend-overprint`.
 * @returns The value, or undefined if the token isn't set at the element.
 */
export function resolveSetString(
  element: Element,
  token: string,
): string | undefined {
  return rawValue(element, token);
}

/**
 * Calls back when a change may have moved the tokens that apply at the
 * element: a brand, theme, surface or content-theme attribute on the element
 * or any ancestor, the OS color scheme, or forced colors.
 *
 * Changes are batched to one call per animation frame, so a theme switch
 * that touches several attributes resolves once. The callback doesn't say
 * what changed: resolve the tokens again, and compare if a redraw is costly.
 * Responsive tokens change with the viewport, not with these, so resolve
 * those again on resize.
 *
 * @param element - The element whose tokens to watch.
 * @param onChange - Called after a change, at most once a frame.
 * @returns A function that stops watching.
 */
export function watchSetTokens(
  element: Element,
  onChange: () => void,
): () => void {
  const document = element.ownerDocument;
  const view = document.defaultView;
  let request = 0;

  const schedule = (): void => {
    if (request || !view) return;
    request = view.requestAnimationFrame(() => {
      request = 0;
      onChange();
    });
  };

  // One observer on the whole document: an attribute change counts when it
  // lands on the element or one of its ancestors.
  const observer = new MutationObserver((records) => {
    if (records.some((record) => record.target.contains(element))) schedule();
  });
  observer.observe(document.documentElement, {
    attributeFilter: CONTEXT_ATTRIBUTES,
    attributes: true,
    subtree: true,
  });

  const queries = CONTEXT_QUERIES.map((query) => matchSetMedia(element, query));
  for (const query of queries) query?.addEventListener("change", schedule);

  return () => {
    observer.disconnect();
    for (const query of queries) query?.removeEventListener("change", schedule);
    if (request) view?.cancelAnimationFrame(request);
    request = 0;
  };
}
