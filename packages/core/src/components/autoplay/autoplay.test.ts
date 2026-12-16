import { beforeEach, describe, expect, it } from "vitest";

import { describeSpecConsistency } from "../../test/spec.js";
import { renderSetIcon, type SetIconName } from "../icon/icon.js";
import {
  defineSetAutoplay,
  renderSetAutoplay,
  SET_AUTOPLAY_EVENT_CHANGE,
  SET_AUTOPLAY_SPEC,
  SET_AUTOPLAY_STORAGE_KEY,
  type SetAutoplayProps,
} from "./autoplay.js";

type Action = "pause" | "play";

function mountAutoplay(html: string, rootAttributes = ""): HTMLElement {
  document.body.innerHTML = `<div class="set"${rootAttributes ? ` ${rootAttributes}` : ""}>${html}</div>`;
  return document.body.querySelector(".set") as HTMLElement;
}

function getButton(root: HTMLElement): HTMLButtonElement {
  const button = root.querySelector("button");
  expect(button).toBeTruthy();
  return button as HTMLButtonElement;
}

function getOption(root: HTMLElement, action: Action): HTMLElement {
  const option = root.querySelector(`.option[data-option="${action}"]`);
  expect(option).toBeTruthy();
  return option as HTMLElement;
}

function getOptionLabel(root: HTMLElement, action: Action): string {
  return getOption(root, action).querySelector(".label")?.textContent ?? "";
}

function iconPath(name: SetIconName): string {
  const probe = document.createElement("div");
  probe.innerHTML = renderSetIcon({ ariaHidden: true, name, size: "fill" });
  return probe.querySelector("path")?.getAttribute("d") ?? "";
}

function getOptionIconPath(root: HTMLElement, action: Action): string {
  return (
    getOption(root, action).querySelector("svg path")?.getAttribute("d") ??
    "missing"
  );
}

beforeEach(() => {
  localStorage.clear();
});

describe("renderSetAutoplay", () => {
  it("renders an icon-only toggle button", () => {
    const root = mountAutoplay(renderSetAutoplay({}));
    const button = getButton(root);

    expect(button.type).toBe("button");
    expect(button.classList.contains("toggle")).toBe(true);
    expect(button.getAttribute("data-appearance")).toBe("text");
    expect(button.getAttribute("data-size")).toBe("md");
  });

  it("renders both actions, each with its own icon", () => {
    const root = mountAutoplay(renderSetAutoplay({}));

    expect(getOptionIconPath(root, "pause")).toBe(iconPath("pause"));
    expect(getOptionIconPath(root, "play")).toBe(iconPath("play"));
    expect(getOptionLabel(root, "pause")).toBe("Pause motion");
    expect(getOptionLabel(root, "play")).toBe("Play motion");
  });

  it("renders custom labels", () => {
    const root = mountAutoplay(
      renderSetAutoplay({ labelPause: "Stop", labelPlay: "Start" }),
    );

    expect(getOptionLabel(root, "pause")).toBe("Stop");
    expect(getOptionLabel(root, "play")).toBe("Start");
  });

  it("falls back to default labels when blank", () => {
    const root = mountAutoplay(
      renderSetAutoplay({ labelPause: " ", labelPlay: "" }),
    );

    expect(getOptionLabel(root, "pause")).toBe("Pause motion");
    expect(getOptionLabel(root, "play")).toBe("Play motion");
  });

  it("renders consumer-provided id on the host", () => {
    const root = mountAutoplay(renderSetAutoplay({ id: "motion" }));

    expect(root.querySelector("set-autoplay")?.id).toBe("motion");
  });

  it("throws on a syntactically invalid id", () => {
    expect(() => renderSetAutoplay({ id: "has space" })).toThrow();
  });
});

describe("defineSetAutoplay", () => {
  beforeEach(() => {
    defineSetAutoplay();
  });

  it("registers the custom element and tolerates repeat definition", () => {
    expect(customElements.get("set-autoplay")).toBeTruthy();
    expect(() => defineSetAutoplay()).not.toThrow();
  });

  it("leaves the root alone on connect when nothing is stored", () => {
    const root = mountAutoplay(renderSetAutoplay({}));

    expect(root.hasAttribute("data-set-motion")).toBe(false);
  });

  it("applies a stored pause to the root on connect", () => {
    localStorage.setItem(SET_AUTOPLAY_STORAGE_KEY, "off");
    const root = mountAutoplay(renderSetAutoplay({}));

    expect(root.getAttribute("data-set-motion")).toBe("off");
  });

  it("pauses and stores the pause", () => {
    const root = mountAutoplay(renderSetAutoplay({}));

    getButton(root).click();

    expect(root.getAttribute("data-set-motion")).toBe("off");
    expect(localStorage.getItem(SET_AUTOPLAY_STORAGE_KEY)).toBe("off");
  });

  it("plays again and clears the stored pause", () => {
    const root = mountAutoplay(renderSetAutoplay({}));
    const button = getButton(root);

    button.click();
    button.click();

    expect(root.hasAttribute("data-set-motion")).toBe(false);
    expect(localStorage.getItem(SET_AUTOPLAY_STORAGE_KEY)).toBeNull();
  });

  it("releases an author-set pause on the root", () => {
    const root = mountAutoplay(renderSetAutoplay({}), 'data-set-motion="off"');

    getButton(root).click();

    expect(root.hasAttribute("data-set-motion")).toBe(false);
    expect(localStorage.getItem(SET_AUTOPLAY_STORAGE_KEY)).toBeNull();
  });

  it("keeps both actions in the DOM across toggles", () => {
    const root = mountAutoplay(renderSetAutoplay({}));

    getButton(root).click();

    expect(root.querySelectorAll(".option")).toHaveLength(2);
  });

  it("dispatches a change event describing the new state", () => {
    const root = mountAutoplay(renderSetAutoplay({}));
    const details: unknown[] = [];
    root.addEventListener(SET_AUTOPLAY_EVENT_CHANGE, (event) => {
      details.push((event as CustomEvent).detail);
    });

    getButton(root).click();
    getButton(root).click();

    expect(details).toEqual([{ paused: true }, { paused: false }]);
  });
});

describeSpecConsistency<SetAutoplayProps>({
  baseProps: {},
  renderer: renderSetAutoplay,
  spec: SET_AUTOPLAY_SPEC,
});
