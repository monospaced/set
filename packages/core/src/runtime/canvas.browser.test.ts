import { afterEach, describe, expect, it, vi } from "vitest";
import { cdp } from "vitest/browser";

import { nextFrames } from "../test/runtime.js";
import { sizeSetCanvas } from "./canvas.js";

const setDensity = async (deviceScaleFactor: number): Promise<void> => {
  await cdp().send("Emulation.setDeviceMetricsOverride", {
    deviceScaleFactor,
    height: 600,
    mobile: false,
    width: 800,
  });
};

const mountCanvas = (width: string, height = "100px") => {
  document.body.innerHTML = "";
  const canvas = document.createElement("canvas");
  canvas.style.display = "block";
  canvas.style.width = width;
  canvas.style.height = height;
  document.body.append(canvas);
  return canvas;
};

afterEach(async () => {
  await cdp().send("Emulation.clearDeviceMetricsOverride");
});

describe("sizeSetCanvas", () => {
  it("sizes the buffer to the device pixels at once", async () => {
    await setDensity(2);
    const canvas = mountCanvas("200px");
    const onResize = vi.fn();
    const stop = sizeSetCanvas(canvas, { onResize });

    expect([canvas.width, canvas.height]).toEqual([400, 200]);
    expect(onResize).toHaveBeenCalledWith({
      height: 200,
      ratio: 2,
      width: 400,
    });
    stop();
  });

  it("calls back at once when the buffer is already the right size", async () => {
    await setDensity(1);
    const canvas = mountCanvas("200px");
    canvas.width = 200;
    canvas.height = 100;
    const onResize = vi.fn();
    const stop = sizeSetCanvas(canvas, { onResize });

    expect(onResize).toHaveBeenCalledWith({
      height: 100,
      ratio: 1,
      width: 200,
    });
    await nextFrames();
    expect(onResize).toHaveBeenCalledTimes(1);
    stop();
  });

  it("sets the height from an aspect ratio", async () => {
    await setDensity(1);
    const canvas = mountCanvas("320px");
    const stop = sizeSetCanvas(canvas, { aspectRatio: 16 / 9, onResize() {} });

    expect([canvas.width, canvas.height]).toEqual([320, 180]);
    stop();
  });

  it("drops to a whole ratio past the maximum width", async () => {
    await setDensity(3);
    const canvas = mountCanvas("300px");
    const onResize = vi.fn();
    const stop = sizeSetCanvas(canvas, { maxWidth: 700, onResize });

    expect(canvas.width).toBe(600);
    expect(onResize).toHaveBeenLastCalledWith(
      expect.objectContaining({ ratio: 2 }),
    );
    stop();
  });

  it("never drops below one canvas pixel per CSS pixel", async () => {
    await setDensity(2);
    const canvas = mountCanvas("600px");
    const stop = sizeSetCanvas(canvas, { maxWidth: 500, onResize() {} });

    expect(canvas.width).toBe(600);
    stop();
  });

  it("resizes when the box changes, and only then", async () => {
    await setDensity(1);
    const canvas = mountCanvas("200px");
    const onResize = vi.fn();
    const stop = sizeSetCanvas(canvas, { onResize });
    await nextFrames();
    expect(onResize).toHaveBeenCalledTimes(1);

    canvas.style.width = "250px";
    await nextFrames();
    expect(onResize).toHaveBeenCalledTimes(2);
    expect(canvas.width).toBe(250);

    stop();
    canvas.style.width = "300px";
    await nextFrames();
    expect(onResize).toHaveBeenCalledTimes(2);
  });
});
