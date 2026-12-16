/**
 * Whether autoplaying animation and video may run: not under reduced motion, and not
 * inside `data-set-motion="off"`, which the Root's `motion` prop sets.
 */
import { matchSetMedia } from "../helpers/scheme.js";

export const SET_MOTION_ATTRIBUTE = "data-set-motion";
export const SET_REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const OFF_SELECTOR = `[${SET_MOTION_ATTRIBUTE}="off"]`;

/**
 * Reads whether motion may run for an element.
 *
 * @param element - The element that would move.
 * @returns `false` under reduced motion, or when the element or one of its
 *   ancestors has motion switched off.
 */
export function resolveSetMotion(element: Element): boolean {
  if (element.closest(OFF_SELECTOR)) return false;
  return !matchSetMedia(element, SET_REDUCED_MOTION_QUERY)?.matches;
}

/**
 * Watches whether motion may run for an element: the reduced-motion
 * preference, and motion switched off or on for the element or one of its
 * ancestors.
 *
 * @param element - The element that would move.
 * @param onChange - Called with the new answer, only when it changes.
 * @returns A function that stops watching.
 */
export function watchSetMotion(
  element: Element,
  onChange: (motion: boolean) => void,
): () => void {
  let motion = resolveSetMotion(element);

  const update = (): void => {
    const next = resolveSetMotion(element);
    if (next === motion) return;
    motion = next;
    onChange(motion);
  };

  // One observer on the whole document: the attribute counts when it lands
  // on the element or one of its ancestors.
  const observer = new MutationObserver((records) => {
    if (records.some((record) => record.target.contains(element))) update();
  });
  observer.observe(element.ownerDocument.documentElement, {
    attributeFilter: [SET_MOTION_ATTRIBUTE],
    attributes: true,
    subtree: true,
  });

  const query = matchSetMedia(element, SET_REDUCED_MOTION_QUERY);
  query?.addEventListener("change", update);

  return () => {
    observer.disconnect();
    query?.removeEventListener("change", update);
  };
}
