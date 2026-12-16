---
"@monospaced/set-core": minor
"@monospaced/set-react": minor
"@monospaced/set-skills": minor
---

Autoplaying animation and video can be paused.

`Autoplay` is a new control, a sibling to `Lightswitch`: a pause and play button that switches motion off and on for the page and remembers the choice. It is hidden under reduced motion, where nothing autoplays.

`Root` takes `motion="off"`, which is what `Autoplay` sets. It emits `data-set-motion="off"`: `runSetFrames` holds the still, an animated `Image` shows its still, a `Video` doesn't autoplay, and an animated `Logo` doesn't play. `resolveSetMotion` and `watchSetMotion` let your own graphics follow it.
