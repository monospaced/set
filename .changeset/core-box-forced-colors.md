---
"@monospaced/set-core": patch
---

`Box` draws its outline only when `border` is set. Without a border, it drew a transparent outline, which forced colors mode showed as a border.
