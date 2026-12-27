import { getByText } from "@testing-library/dom";
import { describe, expect, it } from "vitest";

import { describeSpecConsistency } from "../../test/spec.js";
import { renderSetProse, SET_PROSE_SPEC, type SetProseProps } from "./prose.js";

function mountProse(html: string): HTMLElement {
  document.body.innerHTML = `<div class="set">${html}</div>`;
  return document.body.querySelector(".set") as HTMLElement;
}

describe("renderSetProse", () => {
  it("renders a prose div wrapper", () => {
    const root = mountProse(renderSetProse({ children: "Hello world" }));
    const prose = getByText(root, "Hello world");

    expect(prose.tagName).toBe("DIV");
    expect(prose.classList.contains("set-prose")).toBe(true);
  });

  it("omits default align and emits non-default align", () => {
    const defaultRoot = mountProse(
      renderSetProse({ align: "start", children: "Body" }),
    );
    const defaultProse = getByText(defaultRoot, "Body");
    expect(defaultProse.hasAttribute("data-align")).toBe(false);

    const centeredRoot = mountProse(
      renderSetProse({ align: "center", children: "Body" }),
    );
    const centeredProse = getByText(centeredRoot, "Body");
    expect(centeredProse.getAttribute("data-align")).toBe("center");
  });

  it("omits hanging punctuation by default and emits enum values", () => {
    const defaultRoot = mountProse(renderSetProse({ children: "Body" }));
    const defaultProse = getByText(defaultRoot, "Body");
    expect(defaultProse.hasAttribute("data-hanging-punctuation")).toBe(false);

    const alwaysRoot = mountProse(
      renderSetProse({ children: "Body", hangingPunctuation: "always" }),
    );
    const alwaysProse = getByText(alwaysRoot, "Body");
    expect(alwaysProse.getAttribute("data-hanging-punctuation")).toBe("always");

    const notebookRoot = mountProse(
      renderSetProse({ children: "Body", hangingPunctuation: "notebook" }),
    );
    const notebookProse = getByText(notebookRoot, "Body");
    expect(notebookProse.getAttribute("data-hanging-punctuation")).toBe(
      "notebook",
    );
  });

  it('omits data-link-visited by default and emits "off" when disabled', () => {
    const withDefaultLinks = mountProse(
      renderSetProse({ children: 'Body with <a href="/docs">link</a>.' }),
    );
    const defaultLinksProse = getByText(withDefaultLinks, /Body with/i);
    expect(defaultLinksProse.hasAttribute("data-link-visited")).toBe(false);

    const withDisabledVisited = mountProse(
      renderSetProse({
        children: 'Body with <a href="/docs">link</a>.',
        linkVisited: false,
      }),
    );
    const disabledVisitedProse = getByText(withDisabledVisited, /Body with/i);
    expect(disabledVisitedProse.getAttribute("data-link-visited")).toBe("off");
  });

  it("omits data-monospaced by default and emits it when enabled", () => {
    const defaultRoot = mountProse(renderSetProse({ children: "Body" }));
    const defaultProse = getByText(defaultRoot, "Body");
    expect(defaultProse.hasAttribute("data-monospaced")).toBe(false);

    const monoRoot = mountProse(
      renderSetProse({ children: "Body", monospaced: true }),
    );
    const monoProse = getByText(monoRoot, "Body");
    expect(monoProse.hasAttribute("data-monospaced")).toBe(true);
  });

  it("emits measured by default and omits responsive by default", () => {
    const root = mountProse(renderSetProse({ children: "Body" }));
    const prose = getByText(root, "Body");
    expect(prose.hasAttribute("data-measured")).toBe(true);
    expect(prose.hasAttribute("data-responsive")).toBe(false);

    const explicitRoot = mountProse(
      renderSetProse({ children: "Body", measured: false, responsive: true }),
    );
    const explicitProse = getByText(explicitRoot, "Body");
    expect(explicitProse.hasAttribute("data-measured")).toBe(false);
    expect(explicitProse.hasAttribute("data-responsive")).toBe(true);
  });

  it("omits default tone and emits muted tone", () => {
    const defaultRoot = mountProse(
      renderSetProse({ children: "Body", tone: "default" }),
    );
    expect(getByText(defaultRoot, "Body").hasAttribute("data-tone")).toBe(
      false,
    );

    const mutedRoot = mountProse(
      renderSetProse({ children: "Body", tone: "muted" }),
    );
    expect(getByText(mutedRoot, "Body").getAttribute("data-tone")).toBe(
      "muted",
    );
  });

  it("omits data-streaming by default and emits it when enabled", () => {
    const defaultRoot = mountProse(renderSetProse({ children: "Body" }));
    expect(getByText(defaultRoot, "Body").hasAttribute("data-streaming")).toBe(
      false,
    );

    const streamingRoot = mountProse(
      renderSetProse({ children: "Body", streaming: true }),
    );
    expect(
      getByText(streamingRoot, "Body").hasAttribute("data-streaming"),
    ).toBe(true);
  });

  it("renders trusted HTML content", () => {
    const root = mountProse(
      renderSetProse({
        children:
          '<p>Lorem ipsum <em>dolor</em> sit amet, <a href="/docs">docs</a>.</p>',
      }),
    );

    expect(root.querySelector("p")?.textContent).toContain("Lorem ipsum");
    expect(root.querySelector("em")?.textContent).toBe("dolor");
    expect(root.querySelector("a")?.getAttribute("href")).toBe("/docs");
  });

  it("allows empty or whitespace children without throwing", () => {
    const emptyRoot = mountProse(renderSetProse({ children: "" }));
    const emptyProse = emptyRoot.querySelector(".set-prose");
    expect(emptyProse).toBeTruthy();
    expect(emptyProse?.innerHTML).toBe("");

    const whitespaceRoot = mountProse(renderSetProse({ children: "   " }));
    const whitespaceProse = whitespaceRoot.querySelector(".set-prose");
    expect(whitespaceProse).toBeTruthy();
    expect(whitespaceProse?.innerHTML).toBe("   ");
  });

  it("renders consumer-provided id on the host", () => {
    const root = mountProse(
      renderSetProse({ children: "<p>Body</p>", id: "my-prose" }),
    );
    const prose = root.querySelector(".set-prose") as HTMLElement;

    expect(prose.id).toBe("my-prose");
  });

  it("omits id when not provided", () => {
    const root = mountProse(renderSetProse({ children: "<p>Body</p>" }));
    const prose = root.querySelector(".set-prose") as HTMLElement;

    expect(prose.hasAttribute("id")).toBe(false);
  });

  it("throws on a syntactically invalid id", () => {
    expect(() =>
      renderSetProse({ children: "<p>Body</p>", id: "not valid" }),
    ).toThrow();
  });
});

describeSpecConsistency<SetProseProps>({
  baseProps: { children: "<p>Body</p>" },
  renderer: renderSetProse,
  spec: SET_PROSE_SPEC,
});
