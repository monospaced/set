# @monospaced/set-icons

## 0.30.0

### Minor Changes

- 84c108c: New icons: `attach`, `ellipsis`, `stop`, `thumb-down` and `thumb-up`.

## 0.29.0

No changes in this release.

## 0.28.2

No changes in this release.

## 0.28.1

No changes in this release.

## 0.28.0

### Minor Changes

- dedb166: Add a `pause` icon, a pair of filled bars to go with `play`. It's drawn for Set rather than taken from TDesign, whose pause closes its gap under Set's stroke.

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

### Minor Changes

- ac98459: Add `@monospaced/set-icons`: Set icons as data. The icon registry that
  lived inside core (the TDesign name list, the first-party icons, the
  generator and the generated geometry) moves to its own package, typed
  with a literal `IconName` union, so platforms other than the web can
  share it without depending on the web library. Core now depends on it
  and re-exports `SET_ICON_NAMES` and `SetIconName` unchanged;
  `tdesign-icons-svg` is no longer a runtime dependency of core.
