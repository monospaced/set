import deepmerge from "deepmerge";
import type { Element, ElementContent, Root } from "hast";
import type { Schema } from "hast-util-sanitize";
import rehypeColorChips from "rehype-color-chips";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import remend from "remend";
import { unified } from "unified";
import { SKIP, visit } from "unist-util-visit";

// Allowances for `rehype-highlight` (hljs class names) and
// `rehype-color-chips` (chip class + inline background-color style).
// Required for those plugins' output to survive sanitization.
export const sanitizeSchema: Schema = deepmerge(defaultSchema, {
  attributes: {
    code: ["className", /^language-./],
    span: [
      ["className", /(^hljs-.)|(gfm-color-chip)/],
      ["style", /^background-color./],
    ],
  },
  // `remark-gfm` already prefixes footnote IDs with `user-content-`; applying
  // the sanitize default again breaks the generated href/id pairs.
  clobberPrefix: "",
}) as Schema;

export const sanitizeInlineSchema: Schema = {
  ...sanitizeSchema,
  tagNames: ["a", "b", "br", "code", "cite", "del", "em", "i", "strong", "sup"],
};

// Make fenced code blocks keyboard-focusable so users can scroll overflowing code.
const rehypeAccessibleCodeBlocks = () => (tree: Root) => {
  visit(tree, "element", (node) => {
    if (node.tagName !== "pre") return;
    const code = node.children.find(
      (child): child is Element =>
        child.type === "element" && child.tagName === "code",
    );
    if (code) {
      code.properties = { ...(code.properties ?? {}), tabIndex: 0 };
    }
  });
};

// `remend` completes these with a placeholder URL. A link becomes its text. An
// image without a source would show as broken, and a footnote reference as a
// stray "^1", so those are dropped.
const rehypeDropIncomplete = () => (tree: Root) => {
  visit(tree, "element", (node, index, parent) => {
    if (!parent || index === undefined) return;

    const isLink = node.properties.href === "streamdown:incomplete-link";
    if (!isLink && node.properties.src !== "streamdown:incomplete-image")
      return;

    const label = node.children[0];
    const isFootnote = label?.type === "text" && label.value.startsWith("^");

    parent.children.splice(
      index,
      1,
      ...(isLink && !isFootnote ? (node.children as ElementContent[]) : []),
    );
    return [SKIP, index];
  });
};

// A footnote reference stays plain text until its footnote arrives.
const rehypeDropWaitingFootnotes = () => (tree: Root) => {
  visit(tree, (node) => {
    if (node.type === "element" && node.tagName === "code") return SKIP;
    if (node.type === "text") {
      node.value = node.value.replace(/\[\^[^\]\s]+\]/g, "");
    }
  });
};

// Set's prose component hides footnotes until the text is complete, so until
// then the link would lead nowhere.
const rehypeUnlinkFootnoteReferences = () => (tree: Root) => {
  visit(tree, "element", (node) => {
    if (!("dataFootnoteRef" in node.properties)) return;

    const { dataFootnoteRef, id } = node.properties;
    node.tagName = "span";
    node.properties = { dataFootnoteRef, id };
  });
};

// Paragraphs the plugins above emptied, such as the start of a footnote.
const rehypeDropEmptyParagraphs = () => (tree: Root) => {
  visit(tree, "element", (node, index, parent) => {
    if (!parent || index === undefined || node.tagName !== "p") return;

    if (node.children.every((child) => child.type === "text" && !child.value)) {
      parent.children.splice(index, 1);
      return [SKIP, index];
    }
  });
};

export interface ProcessMarkdownOptions {
  /** Hides unfinished syntax while the text is still arriving. @default false */
  streaming?: boolean;
}

export const processMarkdown = (
  markdown: string,
  { streaming = false }: ProcessMarkdownOptions = {},
): string =>
  String(
    unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(
        streaming
          ? [
              rehypeDropIncomplete,
              rehypeDropWaitingFootnotes,
              rehypeDropEmptyParagraphs,
            ]
          : [],
      )
      .use(rehypeSlug)
      .use(rehypeColorChips)
      .use(rehypeHighlight)
      .use(rehypeAccessibleCodeBlocks)
      .use(rehypeSanitize, sanitizeSchema)
      .use(streaming ? [rehypeUnlinkFootnoteReferences] : [])
      .use(rehypeStringify)
      .processSync(streaming ? remend(markdown) : markdown),
  );

export const processMarkdownInline = (markdown: string): string =>
  String(
    unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(rehypeSanitize, sanitizeInlineSchema)
      .use(rehypeStringify)
      .processSync(markdown),
  );
