import { SET_AUTOPLAY_STORAGE_KEY } from "../../../packages/core/src/components/autoplay/autoplay";

// A pause stored by the autoplay control, as the control itself reads it.
export const getStoredMotion = (): "off" | undefined => {
  try {
    return window.localStorage.getItem(SET_AUTOPLAY_STORAGE_KEY) === "off"
      ? "off"
      : undefined;
  } catch {
    return undefined;
  }
};
