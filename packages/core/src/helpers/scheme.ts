/**
 * The OS color-scheme preference, shared by the Lightswitch and the runtime
 * token watcher so both read it the same way.
 */
import type { SetTheme } from "../components/root/root.js";

export const SET_DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

/** A media query list in the node's own window, if it has `matchMedia`. */
export const matchSetMedia = (
  node: Node,
  query: string,
): MediaQueryList | undefined => {
  const windowRef = (node.ownerDocument ?? (node as Document)).defaultView;
  if (!windowRef || typeof windowRef.matchMedia !== "function") return;
  return windowRef.matchMedia(query);
};

/** The OS theme, light when it can't be read. */
export const resolveSystemTheme = (node: Node): SetTheme =>
  matchSetMedia(node, SET_DARK_SCHEME_QUERY)?.matches ? "dark" : "light";
