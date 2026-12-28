---
"@monospaced/set-markdown": minor
---

`processMarkdown` can render text that is still arriving. Pass `{ streaming: true }` to show unfinished bold, emphasis and code as if they were complete, instead of as raw syntax. Links show as plain text until they are complete. Images are left out until they are complete, and footnote references until their footnotes arrive. Footnote references are plain text while streaming.
