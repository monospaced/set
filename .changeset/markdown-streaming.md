---
"@monospaced/set-markdown": minor
---

`processMarkdown` can render text that is still arriving. Pass `{ streaming: true }` to show unfinished bold, emphasis, code and links as if they were complete, instead of as raw syntax. Images are left out until they are complete, and footnote references until their footnotes arrive.
