---
"@monospaced/set-react": patch
"@monospaced/set-adapter": patch
---

The published types resolve under TypeScript's `node16` and `nodenext` module resolution. The adapter emits the React wrappers with `.js` extensions on their relative imports, so the exports no longer turn into `any` there, and the type build uses `NodeNext`, so a missing extension fails it.
