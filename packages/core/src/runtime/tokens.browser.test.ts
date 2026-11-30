import { afterEach, describe, expect, it, vi } from "vitest";

import { emulateMedia, INK, mountRoot, nextFrames } from "../testing/runtime";
import {
  resolveSetColor,
  resolveSetLength,
  resolveSetString,
  resolveSetTime,
  watchSetTokens,
} from "./tokens";

afterEach(async () => {
  await emulateMedia([{ name: "prefers-color-scheme", value: "light" }]);
});

describe("resolveSetColor", () => {
  it("resolves a color to sRGB channels and a canvas string", () => {
    const { target } = mountRoot();
    target.style.setProperty("--test-color", "rgb(255 128 0)");

    expect(resolveSetColor(target, "--test-color")).toEqual({
      alpha: 1,
      b: 0,
      css: "rgb(255 128 0)",
      g: 128 / 255,
      r: 1,
    });
  });

  it("keeps alpha", () => {
    const { target } = mountRoot();
    target.style.setProperty("--test-color", "rgb(0 0 0 / 0.5)");

    const color = resolveSetColor(target, "--test-color");
    expect(color?.alpha).toBeCloseTo(0.5, 2);
    expect(color?.css).toMatch(/^rgb\(0 0 0 \/ 0\.5/);
  });

  it("clamps a color outside sRGB", () => {
    const { target } = mountRoot();
    target.style.setProperty("--test-color", "color(display-p3 1 0 0)");

    const color = resolveSetColor(target, "--test-color");
    expect(color?.r).toBe(1);
    expect(color?.g).toBe(0);
    expect(color?.b).toBe(0);
  });

  it("follows var() through to the value", () => {
    const { target } = mountRoot();
    target.style.setProperty("--test-alias", `var(${INK})`);

    expect(resolveSetColor(target, "--test-alias")?.css).toBe("rgb(0 0 0)");
  });

  it("returns undefined for a token that isn't set", () => {
    const { target } = mountRoot();
    expect(resolveSetColor(target, "--test-missing")).toBeUndefined();
  });

  it("leaves the element's children as they were", () => {
    const { target } = mountRoot();
    resolveSetColor(target, INK);
    expect(target.childNodes).toHaveLength(0);
  });

  it("follows the theme on the root", () => {
    const { root, target } = mountRoot();
    root.dataset.setTheme = "dark";
    expect(resolveSetColor(target, INK)?.css).toBe("rgb(255 255 255)");
  });

  it("follows the OS scheme when the root has no theme", async () => {
    const { target } = mountRoot();
    await emulateMedia([{ name: "prefers-color-scheme", value: "dark" }]);
    expect(resolveSetColor(target, INK)?.css).toBe("rgb(255 255 255)");
  });

  it("follows a locked content theme inside the opposite theme", () => {
    const { root, target, wrapper } = mountRoot();
    root.dataset.setTheme = "dark";
    wrapper.dataset.setContentTheme = "light";
    expect(resolveSetColor(target, INK)?.css).toBe("rgb(0 0 0)");
  });
});

describe("resolveSetTime", () => {
  it("resolves milliseconds and seconds to milliseconds", () => {
    const { target } = mountRoot();
    target.style.setProperty("--test-fast", "150ms");
    target.style.setProperty("--test-slow", "0.5s");

    expect(resolveSetTime(target, "--test-fast")).toBe(150);
    expect(resolveSetTime(target, "--test-slow")).toBe(500);
  });

  it("returns undefined for a token that isn't set", () => {
    const { target } = mountRoot();
    expect(resolveSetTime(target, "--test-missing")).toBeUndefined();
  });
});

describe("resolveSetLength", () => {
  it("resolves a length to pixels, calc() included", () => {
    const { target } = mountRoot();
    target.style.setProperty("--test-gap", "1.5rem");
    target.style.setProperty("--test-sum", "calc(1rem + 2px)");
    target.style.setProperty("--test-negative", "-0.25rem");

    expect(resolveSetLength(target, "--test-gap")).toBe(24);
    expect(resolveSetLength(target, "--test-sum")).toBe(18);
    expect(resolveSetLength(target, "--test-negative")).toBe(-4);
  });

  it("resolves a length to rem", () => {
    const { target } = mountRoot();
    target.style.setProperty("--test-breakpoint", "48rem");
    expect(resolveSetLength(target, "--test-breakpoint", "rem")).toBe(48);
  });

  it("returns undefined for a token that isn't set", () => {
    const { target } = mountRoot();
    expect(resolveSetLength(target, "--test-missing")).toBeUndefined();
  });
});

describe("resolveSetString", () => {
  it("resolves a keyword", () => {
    const { target } = mountRoot();
    target.style.setProperty("--test-blend", "multiply");
    expect(resolveSetString(target, "--test-blend")).toBe("multiply");
  });

  it("returns undefined for a token that isn't set", () => {
    const { target } = mountRoot();
    expect(resolveSetString(target, "--test-missing")).toBeUndefined();
  });
});

describe("watchSetTokens", () => {
  it("calls back once for a theme switch on the root", async () => {
    const { root, target } = mountRoot();
    const onChange = vi.fn();
    const stop = watchSetTokens(target, onChange);

    root.dataset.setTheme = "dark";
    root.dataset.setBrand = "mnsp";
    await nextFrames();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(resolveSetColor(target, INK)?.css).toBe("rgb(255 255 255)");
    stop();
  });

  it("calls back for a surface change on an ancestor", async () => {
    const { target, wrapper } = mountRoot();
    const onChange = vi.fn();
    const stop = watchSetTokens(target, onChange);

    wrapper.dataset.setSurface = "brand";
    await nextFrames();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(resolveSetColor(target, INK)?.css).toBe("rgb(255 0 0)");
    stop();
  });

  it("calls back for a brand or content theme on the element itself", async () => {
    const { target } = mountRoot();
    const onChange = vi.fn();
    const stop = watchSetTokens(target, onChange);

    target.dataset.setContentTheme = "light";
    await nextFrames();
    expect(onChange).toHaveBeenCalledTimes(1);
    stop();
  });

  it("ignores changes outside the element's ancestry", async () => {
    const { root, target } = mountRoot();
    const sibling = document.createElement("div");
    root.append(sibling);
    const onChange = vi.fn();
    const stop = watchSetTokens(target, onChange);

    sibling.dataset.setSurface = "brand";
    target.dataset.unrelated = "";
    await nextFrames();

    expect(onChange).not.toHaveBeenCalled();
    stop();
  });

  it("calls back when the OS scheme or forced colors change", async () => {
    // Emulated media switches the queries in the test frame but doesn't send
    // it change events, so the queries are stood in for.
    const queries = new Map<string, EventTarget>();
    const matchMedia = vi
      .spyOn(window, "matchMedia")
      .mockImplementation((query) => {
        const list = new EventTarget();
        queries.set(query, list);
        return list as MediaQueryList;
      });
    const { target } = mountRoot();
    const onChange = vi.fn();
    const stop = watchSetTokens(target, onChange);

    queries
      .get("(prefers-color-scheme: dark)")
      ?.dispatchEvent(new Event("change"));
    await nextFrames();
    expect(onChange).toHaveBeenCalledTimes(1);

    queries.get("(forced-colors: active)")?.dispatchEvent(new Event("change"));
    await nextFrames();
    expect(onChange).toHaveBeenCalledTimes(2);

    stop();
    matchMedia.mockRestore();
  });

  it("stops calling back once stopped", async () => {
    const { root, target } = mountRoot();
    const onChange = vi.fn();
    const stop = watchSetTokens(target, onChange);

    stop();
    root.dataset.setTheme = "dark";
    await nextFrames();

    expect(onChange).not.toHaveBeenCalled();
  });
});
