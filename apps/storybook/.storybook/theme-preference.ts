import { SET_LIGHTSWITCH_STORAGE_KEY } from "../../../packages/core/src/components/lightswitch/lightswitch";

/** The system's color scheme. */
export const getSystemTheme = (): "light" | "dark" =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

// A stored lightswitch override beats the system preference, matching the
// manager chrome (manager.ts) and the pre-paint stamps in the head files.
export const getStoredTheme = (): "light" | "dark" | undefined => {
  try {
    const value = window.localStorage.getItem(SET_LIGHTSWITCH_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : undefined;
  } catch {
    return undefined;
  }
};
