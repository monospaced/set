import { describe, expect, it } from "vitest";

import { processMarkdown, processMarkdownInline } from "./index.js";

describe("processMarkdown", () => {
  it("preserves syntax-highlighting classes on fenced code", () => {
    const out = processMarkdown("```js\nconst x = 1;\n```");

    expect(out).toContain("hljs");
    expect(out).toContain("language-js");
  });

  it("preserves GFM footnote href/id pairs after sanitization", () => {
    const out = processMarkdown(
      "Text with footnote.[^1]\n\n[^1]: Footnote body",
    );

    expect(out).toContain('href="#user-content-fn-1"');
    expect(out).toContain('id="user-content-fn-1"');
    expect(out).toContain('href="#user-content-fnref-1"');
    expect(out).toContain('id="user-content-fnref-1"');
    expect(out).not.toContain("user-content-user-content-");
  });

  it("renders inline color references as color chips", () => {
    const out = processMarkdown("`#ff0000`");

    expect(out).toContain("gfm-color-chip");
  });

  it("sanitizes script tags", () => {
    const out = processMarkdown("<script>alert('xss')</script>");

    expect(out).not.toContain("<script>");
  });

  it("adds tabIndex to fenced code blocks for keyboard scroll a11y", () => {
    const out = processMarkdown("```\nfoo\n```");

    expect(out).toMatch(/<code[^>]*\btabindex="0"/);
  });

  it("does not add tabIndex to inline code", () => {
    const out = processMarkdown("a `inline` snippet");

    expect(out).not.toMatch(/<code[^>]*\btabindex/);
  });

  describe("streaming", () => {
    const stream = (markdown: string) =>
      processMarkdown(markdown, { streaming: true });

    it("leaves unfinished syntax alone by default", () => {
      expect(processMarkdown("some **bold")).toBe("<p>some **bold</p>");
    });

    it.each([
      ["some **bold", "<p>some <strong>bold</strong></p>"],
      ["some _emphasis", "<p>some <em>emphasis</em></p>"],
      ["some `code", "<p>some <code>code</code></p>"],
    ])("completes %j", (markdown, html) => {
      expect(stream(markdown)).toBe(html);
    });

    it("shows an unfinished link as text", () => {
      expect(stream("see [a website](https://exam")).toBe(
        "<p>see a website</p>",
      );
    });

    it("omits unfinished images and footnote references", () => {
      expect(stream("look ![Alt](https://exam")).toBe("<p>look </p>");
      expect(stream("text[^1")).toBe("<p>text</p>");
    });

    it("omits a footnote reference until its footnote arrives", () => {
      expect(stream("text[^1] more[^note].")).toBe("<p>text more.</p>");
      expect(stream("text[^1] more\n\n[^1]: d")).toContain("data-footnote-ref");
    });

    it.each(["text\n\n[^", "text\n\n[^1", "text\n\n[^1]", "text\n\n[^1]:"])(
      "doesn't leave an empty paragraph for %j",
      (markdown) => {
        expect(stream(markdown).trim()).toBe("<p>text</p>");
      },
    );

    it("shows a footnote reference as text", () => {
      const markdown = "text[^1]\n\n[^1]: d";

      expect(processMarkdown(markdown)).toContain(
        '<sup><a href="#user-content-fn-1"',
      );
      expect(stream(markdown)).toContain(
        '<sup><span data-footnote-ref="" id="user-content-fnref-1">1</span></sup>',
      );
    });

    it("keeps footnote syntax in code", () => {
      expect(stream("`a[^1]`")).toBe("<p><code>a[^1]</code></p>");
      expect(stream("```\na[^1]\n```")).toContain("a[^1]");
    });

    it("doesn't change complete Markdown without footnotes", () => {
      const markdown =
        "**a** [b](https://example.com) ![c](https://example.com/c.png)";

      expect(stream(markdown)).toBe(processMarkdown(markdown));
    });
  });
});

describe("processMarkdownInline", () => {
  it("strips block-level elements like headings", () => {
    const out = processMarkdownInline("# Should not appear");

    expect(out).not.toContain("<h1");
  });
});
