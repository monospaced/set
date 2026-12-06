---
"@monospaced/set-core": patch
---

`renderSetPosterImage` accepts `leadSrc`, so a Poster can sequence a lead into its animated image. It already passed through at runtime, but the type rejected it. Image now throws when a source has a `leadSrc` and there's no top-level one: sequencing only turns on with the top-level `leadSrc`, so a source-only lead was silently ignored.
