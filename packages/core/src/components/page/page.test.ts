import { describe, expect, it } from "vitest";

import { describeSpecConsistency } from "../../test/spec.js";
import { renderSetPage, SET_PAGE_SPEC, type SetPageProps } from "./page.js";

function mountPage(html: string): HTMLElement {
  document.body.innerHTML = `<div class="set">${html}</div>`;
  return document.body.querySelector(".set") as HTMLElement;
}

describe("renderSetPage", () => {
  it("renders the page shell with prescribed regions", () => {
    const root = mountPage(
      renderSetPage({
        banner: '<div class="page-banner">Banner</div>',
        children: "Main",
        centerMain: true,
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
      }),
    );
    const page = root.querySelector(".set-page") as HTMLElement;

    expect(page.tagName).toBe("DIV");
    expect(page.className).toBe("set-page");
    expect(page.hasAttribute("data-center-main")).toBe(true);
    expect(page.hasAttribute("data-header-border")).toBe(false);
    expect(page.getAttribute("data-header-size")).toBe("md");
    expect(page.hasAttribute("data-header-sticky")).toBe(false);
    expect(page.children[1]?.className).toBe("page-banner");
    expect(page.querySelector("header")?.textContent).toBe("Header");
    expect(page.querySelector(".main")?.textContent).toBe("Main");
    expect(page.querySelector("footer")?.textContent).toBe("Footer");
  });

  it("renders trusted main HTML without escaping", () => {
    const root = mountPage(
      renderSetPage({
        banner: '<a href="/banner">Banner</a>',
        children: "<p>Main <em>body</em></p>",
        footer: '<a href="/footer">Footer</a>',
        header: '<a href="/header">Header</a>',
      }),
    );
    const page = root.querySelector(".set-page") as HTMLElement;

    expect(page.querySelector(".main em")?.textContent).toBe("body");
    expect(page.children[1]?.getAttribute("href")).toBe("/banner");
    expect(page.querySelector("header a")?.getAttribute("href")).toBe(
      "/header",
    );
    expect(page.querySelector("footer a")?.getAttribute("href")).toBe(
      "/footer",
    );
  });

  it("omits data-center-main when centerMain is false", () => {
    const root = mountPage(
      renderSetPage({
        children: "Main",
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
      }),
    );

    expect(
      root.querySelector(".set-page")?.hasAttribute("data-center-main"),
    ).toBe(false);
  });

  it("omits banner content when banner is not provided", () => {
    const root = mountPage(
      renderSetPage({
        children: "Main",
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
      }),
    );

    expect(root.querySelector(".set-page")?.children[1]?.tagName).toBe(
      "HEADER",
    );
  });

  it("emits data-header-border when provided", () => {
    const root = mountPage(
      renderSetPage({
        children: "Main",
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        headerBorder: "scroll",
      }),
    );

    expect(
      root.querySelector(".set-page")?.getAttribute("data-header-border"),
    ).toBe("scroll");
  });

  it("emits data-header-sticky when provided", () => {
    const root = mountPage(
      renderSetPage({
        children: "Main",
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        headerSticky: "always",
      }),
    );

    expect(
      root.querySelector(".set-page")?.getAttribute("data-header-sticky"),
    ).toBe("always");
  });

  it("gives the header its own surface and background", () => {
    const plain = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
      }),
    ).querySelector(".set-page > header") as HTMLElement;

    expect(plain.hasAttribute("data-set-surface")).toBe(false);
    expect(plain.hasAttribute("data-background")).toBe(false);
    expect(plain.hasAttribute("data-set-content-theme")).toBe(false);

    // A content theme resolves against a surface on the same element, so one
    // is supplied when only the theme is given.
    const themed = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        headerContentTheme: "light",
      }),
    ).querySelector(".set-page > header") as HTMLElement;

    expect(themed.getAttribute("data-set-surface")).toBe("default");
    expect(themed.getAttribute("data-set-content-theme")).toBe("light");

    const styled = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        headerBackground: "transparent",
        headerContentTheme: "dark",
        headerSurface: "brand",
      }),
    ).querySelector(".set-page > header") as HTMLElement;

    expect(styled.getAttribute("data-set-surface")).toBe("brand");
    expect(styled.getAttribute("data-background")).toBe("transparent");
    expect(styled.getAttribute("data-set-content-theme")).toBe("dark");
  });

  it("renders consumer-provided id on the host", () => {
    const root = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        id: "my-page",
      }),
    );
    const page = root.querySelector(".set-page") as HTMLElement;

    expect(page.id).toBe("my-page");
  });

  it("omits id when not provided", () => {
    const root = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
      }),
    );
    const page = root.querySelector(".set-page") as HTMLElement;

    expect(page.hasAttribute("id")).toBe(false);
  });

  it("throws on a syntactically invalid id", () => {
    expect(() =>
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        id: "not valid",
      }),
    ).toThrow();
  });

  it("renders mainId on the main region", () => {
    const root = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        mainId: "content",
      }),
    );
    const main = root.querySelector(".set-page > .main") as HTMLElement;

    expect(main.id).toBe("content");
    expect(root.querySelector(".set-page")?.hasAttribute("id")).toBe(false);
  });

  it("gives the main region the id main by default", () => {
    const root = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
      }),
    );
    const main = root.querySelector(".set-page > .main") as HTMLElement;

    expect(main.id).toBe("main");
  });

  it("omits the main region's id, and the skip link with it, for an empty mainId", () => {
    const root = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        mainId: "",
      }),
    );
    const main = root.querySelector(".set-page > .main") as HTMLElement;

    expect(main.hasAttribute("id")).toBe(false);
    expect(root.querySelector(".skip-link")).toBeNull();
  });

  it("renders a skip link to the main region, first in the page", () => {
    const root = mountPage(
      renderSetPage({
        banner: '<div class="set-banner">Banner</div>',
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
      }),
    );
    const page = root.querySelector(".set-page") as HTMLElement;
    const link = page.firstElementChild as HTMLAnchorElement;

    expect(link.matches("a.skip-link")).toBe(true);
    expect(link.getAttribute("href")).toBe("#main");
    expect(link.getAttribute("data-set-content-theme")).toBe("dark");
    expect(link.textContent).toBe("Skip to content");
  });

  it("points the skip link at mainId and takes its text from skipLinkLabel", () => {
    const root = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        mainId: "content",
        skipLinkLabel: "Skip <nav>",
      }),
    );
    const link = root.querySelector(".set-page > .skip-link") as HTMLElement;

    expect(link.getAttribute("href")).toBe("#content");
    expect(link.textContent).toBe("Skip <nav>");
    expect(link.children).toHaveLength(0);
  });

  it("omits the skip link when skipLink is false, keeping a mainId", () => {
    const root = mountPage(
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        mainId: "content",
        skipLink: false,
      }),
    );

    expect(root.querySelector(".skip-link")).toBeNull();
    expect(root.querySelector(".set-page > .main")?.id).toBe("content");
  });

  it("throws on a syntactically invalid mainId", () => {
    expect(() =>
      renderSetPage({
        footer: "<div>Footer</div>",
        header: "<div>Header</div>",
        mainId: "not valid",
      }),
    ).toThrow();
  });
});

describeSpecConsistency<SetPageProps>({
  baseProps: { footer: "<div>F</div>", header: "<div>H</div>" },
  renderer: renderSetPage,
  spec: SET_PAGE_SPEC,
});
