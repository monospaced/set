import { afterEach, describe, expect, it, vi } from "vitest";

import { emulateMedia, nextFrames } from "../testing/runtime";
import { runSetFrames } from "./frames";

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
  await emulateMedia([{ name: "prefers-reduced-motion", value: "" }]);
});

describe("runSetFrames", () => {
  it("steps through frames from the still, once per period", async () => {
    const onFrame = vi.fn();
    const stop = runSetFrames(mountGraphic(), { onFrame, period: 40 });

    await wait(300);
    stop();

    const frames = onFrame.mock.calls.map(([frame]) => frame as number);
    expect(frames[0]).toBe(1);
    expect(frames).toEqual(frames.map((_, index) => index + 1));
    expect(frames.length).toBeGreaterThanOrEqual(4);
    expect(frames.length).toBeLessThanOrEqual(8);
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
