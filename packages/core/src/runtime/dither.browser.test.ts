import { describe, expect, it } from "vitest";

import { INK, mountRoot, nextFrames } from "../testing/runtime";
import {
  createSetDitherPattern,
  fillSetDither,
  getSetBayerMatrix,
  getSetDitherCells,
} from "./dither";
import { resolveSetColor, watchSetTokens } from "./tokens";

/** The canvas's alpha channel as rows of 0s and 1s. */
const bitmap = (context: CanvasRenderingContext2D): string[] => {
  const { data, height, width } = context.getImageData(
    0,
    0,
    context.canvas.width,
    context.canvas.height,
  );
  return Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, column) =>
      (data[(row * width + column) * 4 + 3] ?? 0) > 0 ? "1" : "0",
    ).join(""),
  );
};

const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("No 2D context");
  return context;
};

describe("getSetBayerMatrix", () => {
  it("orders the 2 × 2 and 4 × 4 matrices as Bayer's", () => {
    const orders = (size: 2 | 4) =>
      getSetBayerMatrix(size).map((threshold) => threshold * size * size - 0.5);

    expect(orders(2)).toEqual([0, 2, 3, 1]);
    expect(orders(4)).toEqual([
      0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5,
    ]);
  });

  it("deals every order of the 8 × 8 matrix once", () => {
    const orders = getSetBayerMatrix(8).map(
      (threshold) => threshold * 64 - 0.5,
    );
    expect(orders.slice(0, 8)).toEqual([0, 32, 8, 40, 2, 34, 10, 42]);
    expect([...orders].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 64 }, (_, index) => index),
    );
  });
});

describe("getSetDitherCells", () => {
  it("switches on a share of cells set by the tone", () => {
    expect(getSetDitherCells(0)).toHaveLength(0);
    expect(getSetDitherCells(0.25)).toHaveLength(4);
    expect(getSetDitherCells(1)).toHaveLength(16);
    expect(getSetDitherCells(0.5, 8)).toHaveLength(32);
  });

  it("nests: a denser tone keeps every cell of a sparser one", () => {
    const key = ([column, row]: [number, number]) => `${column},${row}`;
    const denser = new Set(getSetDitherCells(0.75).map(key));
    for (const cell of getSetDitherCells(0.25)) {
      expect(denser.has(key(cell))).toBe(true);
    }
  });
});

describe("fillSetDither", () => {
  it("draws a known tone as a known bitmap, in whole cells", () => {
    const context = canvasOf(8, 4);
    fillSetDither(context, 0, 0, 8, 4, { cell: 2, color: "#000", tone: 0.5 });

    expect(bitmap(context)).toEqual([
      "11001100",
      "11001100",
      "00110011",
      "00110011",
    ]);
  });

  it("counts tiles from the rectangle's corner", () => {
    const context = canvasOf(6, 2);
    fillSetDither(context, 1, 0, 5, 2, { color: "#000", tone: 0.5 });

    expect(bitmap(context)).toEqual(["010101", "001010"]);
  });

  it("counts tiles from a given origin", () => {
    const context = canvasOf(4, 1);
    fillSetDither(context, 0, 0, 4, 1, {
      color: "#000",
      origin: [1, 0],
      tone: 0.5,
    });

    expect(bitmap(context)).toEqual(["0101"]);
  });

  it("leaves the context's fill style as it was", () => {
    const context = canvasOf(4, 4);
    context.fillStyle = "#ff0000";
    fillSetDither(context, 0, 0, 4, 4, { color: "#000", tone: 0.5 });
    expect(context.fillStyle).toBe("#ff0000");
  });
});

describe("createSetDitherPattern", () => {
  it("rounds the cell to whole pixels", () => {
    const context = canvasOf(4, 1);
    const pattern = createSetDitherPattern(context, {
      cell: 1.4,
      color: "#000",
      tone: 0.5,
    });
    if (!pattern) throw new Error("No pattern");
    context.fillStyle = pattern;
    context.fillRect(0, 0, 4, 1);

    expect(bitmap(context)).toEqual(["1010"]);
  });
});

describe("a dithered canvas", () => {
  it("redraws in the new ink on a theme change", async () => {
    const { root, target } = mountRoot();
    const context = canvasOf(4, 4);
    const draw = () => {
      const ink = resolveSetColor(target, INK);
      context.clearRect(0, 0, 4, 4);
      fillSetDither(context, 0, 0, 4, 4, {
        color: ink?.css ?? "",
        tone: 1,
      });
    };
    draw();
    const stop = watchSetTokens(target, draw);

    expect([...context.getImageData(0, 0, 1, 1).data]).toEqual([0, 0, 0, 255]);
    root.dataset.setTheme = "dark";
    await nextFrames();
    expect([...context.getImageData(0, 0, 1, 1).data]).toEqual([
      255, 255, 255, 255,
    ]);
    stop();
  });
});
