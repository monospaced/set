/**
 * Shared set-up for the runtime helpers' browser tests: a Set root whose ink
 * a theme and a locked content theme change, as in Set, and ways to wait for
 * the browser and emulate media.
 */
import { cdp } from "vitest/browser";

export const INK = "--test-color-ink";

const CSS = `
.set { ${INK}: #000000; }
.set[data-set-theme="dark"] { ${INK}: #ffffff; }
.set [data-set-content-theme="light"] { ${INK}: #000000; }
`;

/** A Set root with a wrapper and a target inside, on a fresh stylesheet. */
export const mountRoot = (): {
  root: HTMLElement;
  target: HTMLElement;
  wrapper: HTMLElement;
} => {
  document.body.innerHTML = "";
  document.head.querySelector("style[data-test]")?.remove();

  const style = document.createElement("style");
  style.dataset.test = "";
  style.textContent = CSS;
  document.head.append(style);

  const root = document.createElement("div");
  root.className = "set";
  const wrapper = document.createElement("div");
  const target = document.createElement("div");
  wrapper.append(target);
  root.append(wrapper);
  document.body.append(root);
  return { root, target, wrapper };
};

/** Waits for the next two animation frames, past any batched callbacks. */
export const nextFrames = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  });

/** Emulates media features in the page, e.g. the OS color scheme. */
export const emulateMedia = async (
  features: Array<{ name: string; value: string }>,
): Promise<void> => {
  await cdp().send("Emulation.setEmulatedMedia", { features });
};
