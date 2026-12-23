---
"@monospaced/set-core": patch
---

`sizeSetCanvas` always calls `onResize` when it starts, even when the canvas's buffer is already the right size, such as a cloned canvas or one sized in markup. It skipped the call, so such a canvas was never drawn and showed black.
