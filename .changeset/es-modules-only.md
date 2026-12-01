---
"@monospaced/set-core": minor
"@monospaced/set-react": minor
"@monospaced/set-icons": minor
"@monospaced/set-markdown": minor
---

ES modules only, on Node 22.12 or later. Core and React no longer ship a CommonJS build: `require` loads the ES module directly, as Node does from 22.12, so a CommonJS project still works, and its types now match what loads. All four packages export under `default` rather than `import`, so `require` can resolve them, and declare the Node floor in `engines`.
