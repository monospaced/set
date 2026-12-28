# `@monospaced/set-markdown`

Opinionated GFM markdown → safe HTML utility. Pairs with Set's `prose` component.

## Install

```sh
pnpm add @monospaced/set-markdown
```

## Usage

Two named exports cover full-document and inline rendering.

```ts
import {
  processMarkdown,
  processMarkdownInline,
} from "@monospaced/set-markdown";

const html = processMarkdown("# Hello\n\nMarkdown **rocks**.");
const inline = processMarkdownInline("a **bold** label");
```

Both return an HTML string.

### Streaming

For text that arrives in pieces, such as an AI chat response, pass `streaming` and process the text so far each time it grows:

```ts
const html = processMarkdown(textSoFar, { streaming: true });
```

- **Bold, emphasis and code** render as if complete, instead of showing their raw syntax.
- **Links** are plain text until complete.
- **Images** are left out until complete.
- **Footnote references** are left out until their footnotes arrive, and are plain text until the final render.
- **Tables** show their header row as raw syntax until the delimiter row arrives.

Leave the option off for the final text.

Pair it with the `streaming` prop on Set's `prose` component, which shows a caret.

## Features

- GFM extensions: tables, strikethrough, autolinks, footnotes
- Heading `id` slugs (for in-page anchor links)
- Inline color chip swatches for color literals (e.g. `#ff69b4`)
- Syntax highlighting on fenced code blocks (highlight.js class names)
- Defensive sanitization (XSS hardening on the output HTML)

`processMarkdownInline` is for rendering markdown _inside_ a single block-level HTML element (e.g. `<p>`, `<figcaption>`) where nested block elements would produce invalid HTML. The output is restricted to a small set of inline tags; headings, paragraphs, lists, and code blocks are stripped.

## Sanitization

The pipeline runs `rehype-sanitize` over the output. The default schema permits:

- highlight.js classes on `<code>` and `<span>`
- color-chip class and inline `style` for color swatches
- Standard GFM elements

Sanitization is a defensive default. The package assumes markdown source is trusted (authored, agent-generated, or reviewed) but still scrubs the output to harden against XSS in the rare case untrusted markdown reaches the renderer. Adversarial input (CMS user content, comment systems, third-party feeds) requires its own input controls upstream — the sanitize layer here is a safety net, not a primary line of defence.

## Extension

The sanitize schemas are exported so consumers building custom unified pipelines, or layering their own transforms, can extend them without re-deriving the same allowances:

```ts
import { sanitizeSchema, sanitizeInlineSchema } from "@monospaced/set-markdown";
```

## Pairing with `@monospaced/set-core`'s `prose` component

The HTML this package emits uses GFM's element set. Set's `prose` component (shipped with `@monospaced/set-core`) styles the same set, so the output drops in directly:

```ts
import { renderSetProse } from "@monospaced/set-core";
import { processMarkdown } from "@monospaced/set-markdown";

const html = renderSetProse({
  children: processMarkdown(markdown),
});
```
