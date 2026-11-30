---
"@monospaced/set-skills": patch
---

The `set` skill points canvas and WebGL work at core's runtime helpers: the `resolveSet*` helpers for tokens, `watchSetTokens` for theme changes, `runSetFrames` for stepped motion and reduced motion, and `sizeSetCanvas` with the dither helpers for crisp pixel graphics. Crisp pixel graphics get their own rule, which says never to apply `image-rendering: pixelated` to a canvas.
