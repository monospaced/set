---
"@monospaced/set-react": patch
---

`Image` with `width` or `height`, and `Dither` and `Pattern` with `blockSize` or `inlineSize`, no longer throw in React. Their inline styles were passed as a string, which React rejects.
