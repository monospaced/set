/**
 * Shared set-up for the runtime helpers' browser tests: a stylesheet that
 * resolves tokens the way Set's does, by brand, theme, surface, content theme
 * and OS scheme, and ways to wait for the browser and emulate media.
 */
import { cdp } from "vitest/browser";

export const INK = "--test-color-ink";

// Light by default, dark by the OS unless the root locks a theme, and a
// surface and a locked content theme that override both, as in Set.
const CSS = `
.set { ${INK}: #000000; }
.set[data-set-theme="dark"] { ${INK}: #ffffff; }
@media (prefers-color-scheme: dark) {
  .set:not([data-set-theme="light"]) { ${INK}: #ffffff; }
}
.set [data-set-surface="brand"] { ${INK}: #ff0000; }
.set [data-set-content-theme="light"] { ${INK}: #000000; }
.set [data-set-brand="other"] { ${INK}: #0000ff; }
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
