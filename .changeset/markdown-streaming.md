---
"@monospaced/set-markdown": minor
---

`processMarkdown` can render text that is still arriving. Pass `{ streaming: true }` to show unfinished bold, emphasis and code as if they were complete, instead of as raw syntax. Unfinished links show as plain text, and unfinished images are left out. Footnote references appear once their footnotes arrive, and become links in the final render.
