---
"@monospaced/set-core": patch
---

Image's animated sources now gate every query in a `media` list to the motion preference, not just the first. Before, a source with a comma-separated `media`, such as `(orientation: landscape) and (min-width: 60em), (orientation: landscape) and (min-height: 43em)`, had its reduced-motion still match without reduced motion from the second query on, so the still showed in place of the animation.
