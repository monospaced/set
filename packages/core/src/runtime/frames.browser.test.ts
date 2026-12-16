import { afterEach, describe, expect, it, vi } from "vitest";

import { emulateMedia, nextFrames } from "../test/runtime.js";
import { runSetFrames } from "./frames.js";

const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

const mountGraphic = (top = "0px") => {
  document.body.innerHTML = "";
  const element = document.createElement("div");
  element.style.cssText = `position: absolute; top: ${top}; width: 10px; height: 10px;`;
  document.body.append(element);
  return element;
};

afterEach(async () => {
  document.body.removeAttribute("data-set-motion");
  await emulateMedia([{ name: "prefers-reduced-motion", value: "" }]);
});

describe("runSetFrames", () => {
  it("steps forward from the still, once per period", async () => {
    const onFrame = vi.fn();
    const start = performance.now();
    const stop = runSetFrames(mountGraphic(), { onFrame, period: 40 });

    await wait(300);
    stop();
    const elapsed = performance.now() - start;

    // A late animation frame skips to the current frame, so frames only
    // ever rise, and never run ahead of the time passed.
    const frames = onFrame.mock.calls.map(([frame]) => frame as number);
    expect(frames[0]).toBeGreaterThanOrEqual(1);
    for (const [index, frame] of frames.slice(1).entries()) {
      expect(frame).toBeGreaterThan(frames[index] ?? 0);
    }
    expect(frames.at(-1)).toBeGreaterThanOrEqual(3);
    expect(frames.at(-1)).toBeLessThanOrEqual(Math.floor(elapsed / 40));
  });

  it("holds still while the element is off screen", async () => {
    const onFrame = vi.fn();
    const stop = runSetFrames(mountGraphic("10000px"), {
      onFrame,
      period: 20,
    });

    await wait(150);
    expect(onFrame).not.toHaveBeenCalled();
    stop();
  });

  it("holds the designed still under reduced motion", async () => {
    await emulateMedia([{ name: "prefers-reduced-motion", value: "reduce" }]);
    const onFrame = vi.fn();
    const stop = runSetFrames(mountGraphic(), { onFrame, period: 20 });

    await wait(150);
    expect(onFrame).not.toHaveBeenCalled();
    stop();
  });

  it("returns to frame 0 when reduced motion turns on", async () => {
    const onFrame = vi.fn();
    const stop = runSetFrames(mountGraphic(), { onFrame, period: 20 });

    await wait(100);
    expect(onFrame).toHaveBeenCalled();
    await emulateMedia([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await nextFrames();

    expect(onFrame).toHaveBeenLastCalledWith(0);
    const calls = onFrame.mock.calls.length;
    await wait(100);
    expect(onFrame).toHaveBeenCalledTimes(calls);
    stop();
  });

  it("holds the designed still while motion is switched off", async () => {
    const element = mountGraphic();
    document.body.setAttribute("data-set-motion", "off");
    const onFrame = vi.fn();
    const stop = runSetFrames(element, { onFrame, period: 20 });

    await wait(150);
    expect(onFrame).not.toHaveBeenCalled();
    stop();
  });

  it("returns to frame 0 when motion is switched off, and runs again when it is switched on", async () => {
    const element = mountGraphic();
    const onFrame = vi.fn();
    const stop = runSetFrames(element, { onFrame, period: 20 });

    await wait(100);
    expect(onFrame).toHaveBeenCalled();
    document.body.setAttribute("data-set-motion", "off");
    await nextFrames();

    expect(onFrame).toHaveBeenLastCalledWith(0);
    const calls = onFrame.mock.calls.length;
    await wait(100);
    expect(onFrame).toHaveBeenCalledTimes(calls);

    document.body.removeAttribute("data-set-motion");
    await wait(100);
    expect(onFrame.mock.calls.length).toBeGreaterThan(calls);
    stop();
  });

  it("stops for good", async () => {
    const onFrame = vi.fn();
    const stop = runSetFrames(mountGraphic(), { onFrame, period: 20 });
    stop();

    await wait(100);
    expect(onFrame).not.toHaveBeenCalled();
  });

  it("does nothing without a positive period", async () => {
    const onFrame = vi.fn();
    const stop = runSetFrames(mountGraphic(), { onFrame, period: 0 });

    await wait(60);
    expect(onFrame).not.toHaveBeenCalled();
    stop();
  });
});
