---
"@monospaced/set-tokens": minor
---

Dimensions and durations are published as DTCG 2025.10 objects, on their own and inside composite values such as typography and shadow.

Breaking: a `$value` such as `"16px"` is now `{ "value": 16, "unit": "px" }`, and `"100ms"` is `{ "value": 100, "unit": "ms" }`. Join `value` and `unit` where you need a CSS string.

Tokens also carry the `$type` their source group declares, which the flat output dropped.
