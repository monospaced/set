import deepmerge from "deepmerge";
import type { Element, Root } from "hast";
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

// `remend` gives unfinished links and images a placeholder URL. It also takes an
// unfinished footnote reference for a link, which would show as a stray "^1".
const rehypeResolvePlaceholders = () => (tree: Root) => {
  visit(tree, "element", (node, index, parent) => {
    if (!parent || index === undefined) return;

    const isLink = node.properties.href === "streamdown:incomplete-link";
    const isImage = node.properties.src === "streamdown:incomplete-image";
    if (!isLink && !isImage) return;

    const label = node.children[0];
    const isFootnote = label?.type === "text" && label.value.startsWith("^");

    parent.children.splice(index, 1, ...(isFootnote ? [] : node.children));
    return [SKIP, index];
  });
};

// Until its footnote arrives, a reference is parsed as the text "[^1]".
const rehypeDropUnmatchedReferences = () => (tree: Root) => {
  visit(tree, (node) => {
    if (node.type === "element" && node.tagName === "code") return SKIP;
    if (node.type === "text") {
      node.value = node.value.replace(/\[\^[^\]\s]+\]/g, "");
    }
  });
};

// Set's prose component hides footnotes while streaming, so a link to one would
// lead nowhere.
const rehypeUnlinkReferences = () => (tree: Root) => {
  visit(tree, "element", (node) => {
    if (!("dataFootnoteRef" in node.properties)) return;

    const { dataFootnoteRef, id } = node.properties;
    node.tagName = "span";
    node.properties = { dataFootnoteRef, id };
  });
};

// Such as a paragraph holding only the start of a footnote.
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
              rehypeResolvePlaceholders,
              rehypeDropUnmatchedReferences,
              rehypeDropEmptyParagraphs,
            ]
          : [],
      )
      .use(rehypeSlug)
      .use(rehypeColorChips)
      .use(rehypeHighlight)
      .use(rehypeAccessibleCodeBlocks)
      .use(rehypeSanitize, sanitizeSchema)
      .use(streaming ? [rehypeUnlinkReferences] : [])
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
