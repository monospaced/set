---
"@monospaced/set-core": patch
---

The published types resolve under TypeScript's `node16` and `nodenext` module resolution. Every relative import in `dist/*.d.ts` now carries its `.js` extension, so the exports no longer turn into `any` there, and the declarations no longer import `./styles.css`. The type build uses `NodeNext`, so a missing extension fails it.
