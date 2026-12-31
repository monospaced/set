# @monospaced/set-react

## 0.30.0

### Minor Changes

- c9d13d2: `Image`, `Pattern` and `Dither` take two wider aspect ratios: set `aspectRatio` to `3:1` or `4:1`.
- 11c323e: New `Code` component: a code block with a copy button.
- 35d6700: `Details` can show that its content is in progress. Set `activity: "busy"` to swap the marker for a spinner; the details can still be opened and closed. Render with `activity: "idle"` to switch state at runtime by setting `data-activity`.
- f57f68e: `Details` can work as an accordion. Give several the same `name` and opening one closes the others; browsers without support open them independently.
- 52c1e57: `Image` can show a pattern while it loads. Set `placeholder` to fill the space reserved by the image's size until the image covers it. Use it for opaque images, as the pattern shows through transparent areas.
- 52c1e57: `Pattern` can be animated. Set `animated` to make scattered tiles come and go. Under reduced motion, or with motion off, the whole pattern slowly fades instead.
- 35d6700: `Prose` has a `tone` prop, `"default"` or `"muted"`, matching `Text`.
- b51d035: `Prose` can show that its text is still arriving. Set `streaming` to put a blinking caret after the last line of text, and unset it when the text is complete. Footnotes stay hidden until then. Your app parses any Markdown, appends the content, and announces it to assistive technology.
- 8833635: `Spinner` can show its label. Set `labelVisibility: "visible"` to put the label beside the spinner, for states such as "Thinking…" in a chat. The default is still `"hidden"`.
- 937c1a5: `Textarea` can grow with its content. Set `autoGrow` to size its height to the text, starting from `rows`. `inlineSize` is ignored, so the textarea is always full width. Browsers without `field-sizing` support keep the fixed height and the resize handle.
- 84c108c: New icons: `attach`, `ellipsis`, `stop`, `thumb-down` and `thumb-up`.

### Patch Changes

- 937c1a5: `Image` with `width` or `height`, and `Dither` and `Pattern` with `blockSize` or `inlineSize`, no longer throw in React. Their inline styles were passed as a string, which React rejects.
- Updated dependencies [cc7beac]
- Updated dependencies [155a8f0]
- Updated dependencies [c9d13d2]
- Updated dependencies [e7572dc]
- Updated dependencies [dbc7227]
- Updated dependencies [11c323e]
- Updated dependencies [35d6700]
- Updated dependencies [f57f68e]
- Updated dependencies [52c1e57]
- Updated dependencies [e7572dc]
- Updated dependencies [52c1e57]
- Updated dependencies [eaf4c56]
- Updated dependencies [78de848]
- Updated dependencies [ea16e70]
- Updated dependencies [35d6700]
- Updated dependencies [b51d035]
- Updated dependencies [b51d035]
- Updated dependencies [be0ba7d]
- Updated dependencies [95731ac]
- Updated dependencies [3d11abb]
- Updated dependencies [8833635]
- Updated dependencies [937c1a5]
- Updated dependencies [84c108c]
  - @monospaced/set-core@0.30.0

## 0.29.0

### Minor Changes

- 8d062da: Autoplaying animation and video can be paused.

  `Autoplay` is a new control, a sibling to `Lightswitch`: a pause and play button that switches motion off and on for the page and remembers the choice. It is hidden under reduced motion, where nothing autoplays.

  `Root` takes `motion="off"`, which is what `Autoplay` sets. It emits `data-set-motion="off"`: `runSetFrames` holds the still, an animated `Image` shows its still, a `Video` doesn't autoplay, and an animated `Logo` doesn't play. `resolveSetMotion` and `watchSetMotion` let your own graphics follow it.

- 2f486ba: Page has a skip link. It is the first thing in the page to take focus, out of view until it does, and jumps to the main region, so keyboard users can skip the header. Its text is `skipLinkLabel`, "Skip to content" by default.

  `mainId` sets the id of the main region, `main` by default, and the link points at whatever it is. Set `skipLink: false` for a Page that isn't the whole document, such as one of several on a page, and give each its own `mainId`.

### Patch Changes

- Updated dependencies [8d062da]
- Updated dependencies [2f486ba]
  - @monospaced/set-core@0.29.0

## 0.28.2

### Patch Changes

- Updated dependencies [751597e]
  - @monospaced/set-core@0.28.2

## 0.28.1

### Patch Changes

- Updated dependencies [98e4375]
  - @monospaced/set-core@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies [dedb166]
  - @monospaced/set-core@0.28.0

## 0.27.0

### Minor Changes

- 00fadcd: ES modules only, on Node 22.12 or later. Core and React no longer ship a CommonJS build: `require` loads the ES module directly, as Node does from 22.12, so a CommonJS project still works, and its types now match what loads. All four packages export under `default` rather than `import`, so `require` can resolve them, and declare the Node floor in `engines`.

### Patch Changes

- 00fadcd: The published types resolve under TypeScript's `node16` and `nodenext` module resolution. The adapter emits the React wrappers with `.js` extensions on their relative imports, so the exports no longer turn into `any` there, and the type build uses `NodeNext`, so a missing extension fails it.
- Updated dependencies [44d330f]
- Updated dependencies [00fadcd]
- Updated dependencies [aac969b]
- Updated dependencies [00fadcd]
  - @monospaced/set-core@0.27.0

## 0.26.0

### Minor Changes

- f5babc7: `Page` gains `headerBackground`, `headerSurface` and `headerContentTheme`, and `stickyHeader` is renamed `headerSticky`, with core.
- f5babc7: Removes `Panel`, with core.

### Patch Changes

- Updated dependencies [f5babc7]
- Updated dependencies [f5babc7]
- Updated dependencies [f5babc7]
- Updated dependencies [f5babc7]
- Updated dependencies [f5babc7]
- Updated dependencies [f5babc7]
  - @monospaced/set-core@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies [f67cae0]
  - @monospaced/set-core@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies [a86a92d]
- Updated dependencies [38758da]
- Updated dependencies [d6af4c1]
- Updated dependencies [912a7cb]
- Updated dependencies [78c06d2]
- Updated dependencies [cac4b01]
- Updated dependencies [ad55800]
- Updated dependencies [d9565ac]
  - @monospaced/set-core@0.24.0

## 0.23.0

### Patch Changes

- 3349db9: Build with Vite 8. Scaffolded projects install Vite 8 and, in the React variant, `@vitejs/plugin-react` 6. Core's stylesheets are now minified by Lightning CSS, which makes them about 5% smaller with no intended change in rendering.
- Updated dependencies [633c13e]
- Updated dependencies [3349db9]
- Updated dependencies [dd66e8e]
  - @monospaced/set-core@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies [13dea87]
  - @monospaced/set-core@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies [53b370d]
  - @monospaced/set-core@0.21.0

## 0.20.2

### Patch Changes

- Updated dependencies [58ed4db]
  - @monospaced/set-core@0.20.2

## 0.20.1

### Patch Changes

- Updated dependencies [a0789cd]
  - @monospaced/set-core@0.20.1

## 0.20.0

### Patch Changes

- Updated dependencies [ac98459]
- Updated dependencies [4331b53]
  - @monospaced/set-core@0.20.0

## 0.19.1

### Patch Changes

- Updated dependencies [6b42fa3]
  - @monospaced/set-core@0.19.1

## 0.19.0

### Patch Changes

- Updated dependencies [d099950]
  - @monospaced/set-core@0.19.0

## 0.18.0

### Patch Changes

- Updated dependencies [eaca87e]
- Updated dependencies [eaca87e]
- Updated dependencies [eaca87e]
  - @monospaced/set-core@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies [6e6ab8f]
  - @monospaced/set-core@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [b3306cd]
  - @monospaced/set-core@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies [2d75c33]
- Updated dependencies [a8243c9]
  - @monospaced/set-core@0.15.0

## 0.14.2

### Patch Changes

- Updated dependencies [196603e]
  - @monospaced/set-core@0.14.2

## 0.14.1

### Patch Changes

- Updated dependencies [568602e]
  - @monospaced/set-core@0.14.1

## 0.14.0

### Patch Changes

- Updated dependencies [ecb2b2a]
  - @monospaced/set-core@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [a858188]
  - @monospaced/set-core@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [f2ebd03]
  - @monospaced/set-core@0.12.0

## 0.11.0

### Patch Changes

- @monospaced/set-core@0.11.0

## 0.10.1

### Patch Changes

- Updated dependencies [bc5e07c]
  - @monospaced/set-core@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [9e27413]
- Updated dependencies [9e27413]
  - @monospaced/set-core@0.10.0

## 0.9.0

### Patch Changes

- Updated dependencies [2618c28]
- Updated dependencies [2618c28]
  - @monospaced/set-core@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [313ff15]
  - @monospaced/set-core@0.8.0

## 0.7.0

### Patch Changes

- Updated dependencies [7408b6d]
  - @monospaced/set-core@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [b98673a]
- Updated dependencies [b98673a]
  - @monospaced/set-core@0.6.0

## 0.5.1

### Patch Changes

- Updated dependencies [c5b896b]
  - @monospaced/set-core@0.5.1

## 0.5.0

### Patch Changes

- Updated dependencies [ee7012f]
- Updated dependencies [01b73f5]
- Updated dependencies [de412b2]
- Updated dependencies [448a851]
- Updated dependencies [de412b2]
  - @monospaced/set-core@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies [4921fe9]
- Updated dependencies [c3aea51]
- Updated dependencies [33b14e6]
- Updated dependencies [e6bd128]
  - @monospaced/set-core@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [ccbc3a0]
  - @monospaced/set-core@0.3.0

## 0.2.0

### Patch Changes

- Updated dependencies [035d8a7]
  - @monospaced/set-core@0.2.0

## 0.1.0

### Patch Changes

- Updated dependencies [fe48043]
- Updated dependencies [fc2eb7b]
- Updated dependencies [7be3ece]
- Updated dependencies [673f0e4]
  - @monospaced/set-core@0.1.0

## 0.0.1

### Patch Changes

- Updated dependencies [e3d5de3]
  - @monospaced/set-core@0.0.1
