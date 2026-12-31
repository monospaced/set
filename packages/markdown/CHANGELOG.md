# @monospaced/set-markdown

## 0.30.0

### Minor Changes

- b51d035: `processMarkdown` can render text that is still arriving. Pass `{ streaming: true }` to show unfinished bold, emphasis and code as if they were complete, instead of as raw syntax. Unfinished links show as plain text.

## 0.29.0

No changes in this release.

## 0.28.2

No changes in this release.

## 0.28.1

No changes in this release.

## 0.28.0

No changes in this release.

## 0.27.0

### Minor Changes

- 00fadcd: ES modules only, on Node 22.12 or later. Core and React no longer ship a CommonJS build: `require` loads the ES module directly, as Node does from 22.12, so a CommonJS project still works, and its types now match what loads. All four packages export under `default` rather than `import`, so `require` can resolve them, and declare the Node floor in `engines`.

## 0.26.0

No changes in this release.

## 0.25.0

No changes in this release.

## 0.24.0

No changes in this release.

## 0.23.0

No changes in this release.

## 0.22.0

## 0.21.0

## 0.20.2

## 0.20.1

## 0.20.0

## 0.19.1

## 0.19.0

## 0.18.0

## 0.17.0

## 0.16.0

## 0.15.0

## 0.14.2

## 0.14.1

## 0.14.0

## 0.13.0

## 0.12.0

## 0.11.0

## 0.10.1

## 0.10.0

## 0.9.0

## 0.8.0

## 0.7.0

## 0.6.0

## 0.5.1

## 0.5.0

## 0.4.0

## 0.3.0

## 0.2.0

## 0.1.0

## 0.0.1
