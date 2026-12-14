---
"@monospaced/set-core": minor
"@monospaced/set-react": minor
---

Page has a skip link. It is the first thing in the page to take focus, out of view until it does, and jumps to the main region, so keyboard users can skip the header. Its text is `skipLinkLabel`, "Skip to content" by default.

`mainId` sets the id of the main region, `main` by default, and the link points at whatever it is. Set `skipLink: false` for a Page that isn't the whole document, such as one of several on a page, and give each its own `mainId`.
