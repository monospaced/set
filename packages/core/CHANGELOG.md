# @monospaced/set-core

## 0.30.0

### Minor Changes

- c9d13d2: `Image`, `Pattern` and `Dither` take two wider aspect ratios: set `aspectRatio` to `3:1` or `4:1`.
- 11c323e: New `Code` component: a code block with a copy button.
- 35d6700: `Details` can show that its content is in progress. Set `activity: "busy"` to swap the marker for a spinner; the details can still be opened and closed. Render with `activity: "idle"` to switch state at runtime by setting `data-activity`.
- f57f68e: `Details` can work as an accordion. Give several the same `name` and opening one closes the others; browsers without support open them independently.
- 52c1e57: `Image` can show a pattern while it loads. Set `placeholder` to fill the space reserved by the image's size until the image covers it. Use it for opaque images, as the pattern shows through transparent areas.
- 52c1e57: `Pattern` can be animated. Set `animated` to make scattered tiles come and go. Under reduced motion, or with motion off, the whole pattern slowly fades instead.
- 78de848: `Prose` marks the added and removed lines of a `diff` code block with a full-width background and an edge bar.
- 35d6700: `Prose` has a `tone` prop, `"default"` or `"muted"`, matching `Text`.
- b51d035: `Prose` can show that its text is still arriving. Set `streaming` to put a blinking caret after the last line of text, and unset it when the text is complete. Footnotes stay hidden until then. Your app parses any Markdown, appends the content, and announces it to assistive technology.
- 8833635: `Spinner` can show its label. Set `labelVisibility: "visible"` to put the label beside the spinner, for states such as "Thinking…" in a chat. The default is still `"hidden"`.
- 937c1a5: `Textarea` can grow with its content. Set `autoGrow` to size its height to the text, starting from `rows`. `inlineSize` is ignored, so the textarea is always full width. Browsers without `field-sizing` support keep the fixed height and the resize handle.
- 84c108c: New icons: `attach`, `ellipsis`, `stop`, `thumb-down` and `thumb-up`.

### Patch Changes

- cc7beac: More contrast on the monospaced brand's `brandSubtle` surface. The subtle background is fainter and tinted with the brand color. In dark, panels are neutral instead of teal, prose text is slightly lighter, and links and buttons are lighter on hover and when pressed.

  In that brand's tokens JSON, `primitive.color.alpha.white.88` is now `primitive.color.alpha.white.89`.

- 155a8f0: Prose links are underlined on the monospaced brand's light `brandSecondary` and `brandTertiary` surfaces, as they already were on `brand` and in dark. Without the underline, they were hard to tell from the text around them.
- e7572dc: `Box` draws its outline only when `border` is set. Without a border, it drew a transparent outline, which forced colors mode showed as a border.
- dbc7227: `sizeSetCanvas` always calls `onResize` when it starts, even when the canvas's buffer is already the right size, such as a cloned canvas or one sized in markup. It skipped the call, so such a canvas was never drawn and showed black.
- e7572dc: `Page`'s header border shows in forced colors mode. It was drawn as a background, which forced colors mode removes, and is now drawn as a border.
- eaf4c56: Prop documentation is clearer. Editor hints are one short sentence each, and the component specs, which Storybook shows, now hold the details some hints had to themselves, such as `Input` turning spellcheck off for `type="numeric"`.
- ea16e70: `Prose` footnotes with a single paragraph no longer have a paragraph margin below them.
- b51d035: `Prose` no longer adds space below a nested list when the items around it are closely spaced.
- be0ba7d: `Sidebar` no longer covers the start of a `Page` header when a banner pushes the header down. With `headerSticky="always"`, a `persistent` or `collapsible` sidebar now follows the header.
- 95731ac: `Sidebar` with `aboveNotebook="persistent"` shows above the notebook breakpoint before its script runs, or if it never does.
- 3d11abb: `Spinner` at `size: "fill"` no longer disappears when its parent has no set height. It falls back to the `md` size.
- Updated dependencies [84c108c]
  - @monospaced/set-icons@0.30.0

## 0.29.0

### Minor Changes

- 8d062da: Autoplaying animation and video can be paused.

  `Autoplay` is a new control, a sibling to `Lightswitch`: a pause and play button that switches motion off and on for the page and remembers the choice. It is hidden under reduced motion, where nothing autoplays.

  `Root` takes `motion="off"`, which is what `Autoplay` sets. It emits `data-set-motion="off"`: `runSetFrames` holds the still, an animated `Image` shows its still, a `Video` doesn't autoplay, and an animated `Logo` doesn't play. `resolveSetMotion` and `watchSetMotion` let your own graphics follow it.

- 2f486ba: Page has a skip link. It is the first thing in the page to take focus, out of view until it does, and jumps to the main region, so keyboard users can skip the header. Its text is `skipLinkLabel`, "Skip to content" by default.

  `mainId` sets the id of the main region, `main` by default, and the link points at whatever it is. Set `skipLink: false` for a Page that isn't the whole document, such as one of several on a page, and give each its own `mainId`.

### Patch Changes

- @monospaced/set-icons@0.29.0

## 0.28.2

### Patch Changes

- 751597e: Nav marks an item with `current: "true"`, the section you're inside, the same as one with `current: "page"`: the dotted underline, and the `_` in an expanded collapsible list. Both values were emitted, but only `page` was styled.
- @monospaced/set-icons@0.28.2

## 0.28.1

### Patch Changes

- 98e4375: `renderSetPosterImage` accepts `leadSrc`, so a Poster can sequence a lead into its animated image. It already passed through at runtime, but the type rejected it. Image now throws when a source has a `leadSrc` and there's no top-level one: sequencing only turns on with the top-level `leadSrc`, so a source-only lead was silently ignored.
- @monospaced/set-icons@0.28.1

## 0.28.0

### Minor Changes

- dedb166: Add a `pause` icon, a pair of filled bars to go with `play`. It's drawn for Set rather than taken from TDesign, whose pause closes its gap under Set's stroke.

### Patch Changes

- Updated dependencies [dedb166]
  - @monospaced/set-icons@0.28.0

## 0.27.0

### Minor Changes

- aac969b: Runtime helpers for graphics drawn in canvas, which can't read CSS custom properties. `resolveSetColor`, `resolveSetTime`, `resolveSetLength`, `resolveSetEasing` and `resolveSetString` resolve a token as it applies at an element, through computed style, so the brand, theme, surface, locked content theme and OS scheme all count. Colors come back as sRGB channels and a canvas-ready string, and easings as a progress function, following `cubic-bezier()`, `steps()` and the CSS keywords. `watchSetTokens` calls back, at most once a frame, when any of those changes on the element or an ancestor, or forced colors does. `getSetBayerMatrix`, `getSetDitherCells`, `createSetDitherPattern` and `fillSetDither` draw ordered dither in whole cells, at 2 × 2, 4 × 4 or 8 × 8. `sizeSetCanvas` keeps a canvas's pixel buffer at the device pixels it covers, so cells stay whole without `image-rendering: pixelated`. `runSetFrames` steps a moving graphic once per frame period from its designed still, pausing off screen and while the page is hidden, and holding the still under reduced motion. The Lightswitch reads the OS theme through the same shared logic.
- 00fadcd: ES modules only, on Node 22.12 or later. Core and React no longer ship a CommonJS build: `require` loads the ES module directly, as Node does from 22.12, so a CommonJS project still works, and its types now match what loads. All four packages export under `default` rather than `import`, so `require` can resolve them, and declare the Node floor in `engines`.

### Patch Changes

- 44d330f: Image's animated sources now gate every query in a `media` list to the motion preference, not just the first. Before, a source with a comma-separated `media`, such as `(orientation: landscape) and (min-width: 60em), (orientation: landscape) and (min-height: 43em)`, had its reduced-motion still match without reduced motion from the second query on, so the still showed in place of the animation.
- 00fadcd: The published types resolve under TypeScript's `node16` and `nodenext` module resolution. Every relative import in `dist/*.d.ts` now carries its `.js` extension, so the exports no longer turn into `any` there, and the declarations no longer import `./styles.css`. The type build uses `NodeNext`, so a missing extension fails it.
- Updated dependencies [00fadcd]
  - @monospaced/set-icons@0.27.0

## 0.26.0

### Minor Changes

- f5babc7: `Inline`'s `align` takes `baseline`, which lines up the first line of text in each item, for a row of different type sizes.
- f5babc7: `Page` owns its header's ground. Three new props apply to the `<header>` itself: `headerBackground` (`default`, `panel` or `transparent`, defaulting to `default`, so a sticky header is opaque over scrolled content unless asked otherwise), `headerSurface` and `headerContentTheme`, as on `Surface`; the header inherits the surrounding surface when `headerSurface` is omitted. The header centres its content vertically in its reserved block size, and its border takes its color from the header's own surface. `stickyHeader` is renamed `headerSticky`, so the six header props share a prefix; the emitted attribute changes from `data-sticky-header` to `data-header-sticky`, in line with `data-header-border` and `data-header-size`. Hand-written markup that sets it needs updating.

  Existing pages change in two ways: header content shorter than the header moves to the middle of it, and a header that composes its own colored `Surface` or `Box` shows the default background around it until it moves to `headerSurface` or `headerBackground`.

  The header's block size is now a layout token. `Page` sets `--set-layout-page-header-block-size-current` from `headerSize` in place of its private `--set-page-header-block-size`, and `Sidebar` reads the token. Project CSS can read it too: it is in the catalog, so lint accepts it.

- f5babc7: Removes `Panel`. It was `Box` with a border, a larger radius, the panel background and a shadow, and the shadow lifted ordinary page sections off the page for no reason. Use `Box` with `border`, `radius` and `background: "panel"`; the surfaces that sit above the page have their own components, `Card`, `Menu` and `Sidebar`. The `--set-color-background-panel` token, Box's `background: "panel"` and Sidebar's inner panel stay.

### Patch Changes

- f5babc7: `Nav`'s `collapsible` says the first-or-last rule applies while the nav is collapsed: with `belowTablet`, only below tablet, above which the nav can sit anywhere in the row, and if the two positions differ, wrap the nav and move the wrapper with CSS `order` below the tablet breakpoint. `expanderPosition` names the edge the nav sits at while collapsed.
- f5babc7: Spec text that says what to do, not just what happens. `Nav`'s `collapsible` says a collapsible nav must be the first or last item in its row, so the expander sits at the row's edge, and `expanderPosition` names that edge (`start` for the first item, `end` for the last) and says it is ignored unless `collapsible` is set. `Avatar`'s `color` says to leave it unset for a named subject, so the color derives from the name, and that `neutral` is the fallback for an avatar with no name.
- f5babc7: In an expanded collapsible `Nav`, the current item now loses its dotted underline and gains the trailing `_`. The override rules were compiled with the `:where(.set)` scope in the middle of the selector, present in the CSS but matching nothing, because a nested selector that ends in a pseudo-element can't have its parent wrapped in `:is()`. They now sit at nav level with the parent leading.
- @monospaced/set-icons@0.26.0

## 0.25.0

### Minor Changes

- f67cae0: Every component SPEC declares a `category`, one of `control`, `environment`, `graphic`, `layout`, `navigation`, `status`, `structure` or `typographic`, so the grouping Storybook shows travels with the published package. `SET_COMPONENT_CATEGORIES` lists them and `specToStoryTitle` gives the `Category/Name` Storybook title; a test keeps every story's title in step with its SPEC.

  Grid and GridItem describe their span and start tiers as container widths rather than breakpoints, since the tiers are container queries on the parent, and Grid says it responds to its container.

### Patch Changes

- @monospaced/set-icons@0.25.0

## 0.24.0

### Minor Changes

- a86a92d: Collapse the Badge tones to `notification`, `attention`, `success` and `error`. `attention` replaces `pending` and `warning` and uses the warning intent; `success` now also covers the former `live` tone. Alert and Banner keep their existing tones.

  Surface, Box and Poster accept `brandSubtle`, `brandSecondary` and `brandTertiary` as surface values alongside `default` and `brand`. Card, Panel and Sidebar accept `default` or `brandSubtle`, since their background is always the panel.

- d6af4c1: Dither, a new component that lays a tone of ordered dither behind content. `density` from 0 to 100 snaps to 17 levels of a 4×4 Bayer matrix in square dots; `ramp` starts at that density on the named edge and fades to empty at the opposite one, in one band per level that share one tile phase so the pattern runs unbroken at any length. `cell` sets the cell size from 2 to 12px, 3px by default, and `tone` the colour. Pattern's `size` is renamed `cell` to match, with no alias, and its `fill` value is dropped. As a standalone graphic it sizes like Image: `inlineSize` and `blockSize` in pixels, snapped to whole cells, with an unsized axis filling the parent or following `aspectRatio`, and the inline size capped at the parent. Pattern gains the same props. Pattern is unchanged: its tiles are the brand's staggered lattice in 1:2 character cells, a different texture from a dither.

  Both components' `brand`, `brandSecondary` and `brandTertiary` tones now use the brand colours, and new `brandSupport`, `brandSupportSecondary` and `brandSupportTertiary` tones take the support tints the brand tones used before. The `default` and `subtle` tones are contrast-safe for content composed over them; the brand and brand support tones are not.

- 912a7cb: Grid gains `responsiveRowGap`: `md`, `lg` or `xl` on the responsive vertical spacing scale. It overrides the row axis of `gap` when set, so a grid of page sections keeps the page's section spacing once its columns stack on narrow screens.

  The package index also exports the remaining prop unions: `SetIconName`, `SetInlineAs`, `SetMenuAlign`, `SetNavCollapsible`, `SetNavExpanderPosition`, `SetNavSize` and `SetStackAs`.

- cac4b01: Heading gains three fluid display sizes, `display-sm`, `display-md` and `display-lg`, that scale with their container from a 48px floor to caps of 120, 180 and 240px, with width, weight and line height following the rendered size. They fit at least 10 characters at any width inside a Container. Heading `5xl` is removed: use `display-sm`. Static `4xl` and responsive `4xl` on narrow screens now match `3xl`; `4xl` only grows with responsive on, above the tablet breakpoint. Heading also gets `overflow-wrap: break-word`.

  Tokens: type steps 1400, 1500 and 1600 (180, 240 and 360px), static heading composites `display-sm` to `display-xl` on steps 1300 to 1600, semantic weights `thin` and `light`, and weight primitives 125 and 150. In wrfr the new width and weight primitives follow that brand's font: width 100 and weight 300. The `5xl` composites, static and responsive, are removed. `display-xl` is voice type for future loose and free modes; Heading doesn't use it.

- ad55800: Pattern's `support` tone is renamed `brand`, and gains `brandSecondary` and `brandTertiary`, matching Surface's names. Each fills the tile with the decorative support tint of that brand hue. There is no alias for `support`.

### Patch Changes

- 38758da: Input, Textarea, Checkbox and Fieldset say plainly that the `description` holds the error message when `invalid`, and each gains an Invalid story showing it.
- 78c06d2: Heading display sizes run their fluid line between the baseline and desktop breakpoints instead of deriving it from Container gutters. Without a size container, where `cqi` is the viewport, the heading now fits at least 10 characters at every width; before, a long word could overflow on narrow and tablet screens. Inside a Grid or a consumer `container-type: inline-size` wrapper the heading responds to its content width and runs slightly smaller.
- d9565ac: Publish the word-spacing switch as a token. `typography.wordSpacing.current` is the word spacing Root applies to every element; set `--set-typography-word-spacing-current` on a container to switch a subtree, for example to the monospaced value. Root now opts in `[data-monospaced]` on any element, plus `code`, `pre`, `kbd`, `samp` and `table`, so Text and Prose no longer carry their own rules. The private `--set-word-spacing` custom property is removed.
- @monospaced/set-icons@0.24.0

## 0.23.0

### Patch Changes

- 633c13e: Update dependencies within their current majors. Scaffolded projects install the newer Vite 7, Vitest 4, React 19, Prettier and lint-staged releases.

  Style Dictionary 5.8 corrects the generated tokens. The `0.025` alpha is no longer rounded to `0.03`, so `--set-color-background-subtle` and, in `wrfr`, the `--set-color-intent-*-subtle` tokens render very slightly lighter, as authored. Durations now output in seconds and zero lengths as `0rem`, with no change in effect, but code that parses a duration token as milliseconds needs updating.

- 3349db9: Build with Vite 8. Scaffolded projects install Vite 8 and, in the React variant, `@vitejs/plugin-react` 6. Core's stylesheets are now minified by Lightning CSS, which makes them about 5% smaller with no intended change in rendering.
- dd66e8e: Apply `accent-color` on `.set`. It was declared before `all: initial`, which reset it, so native controls that Set doesn't restyle used the browser's default accent.
- @monospaced/set-icons@0.23.0

## 0.22.0

### Minor Changes

- 13dea87: Per-brand stylesheets: `@monospaced/set-core/styles/mnsp.css` and `@monospaced/set-core/styles/wrfr.css` carry one brand each, about a fifth smaller than `styles.css`, which keeps both. Export `escapeHtml`, the escaping core uses for attribute values and text nodes, for render-function callers.

### Patch Changes

- @monospaced/set-icons@0.22.0

## 0.21.0

### Patch Changes

- 53b370d: Add physical `overflow` fallbacks beside the logical `overflow-block` and
  `overflow-inline` declarations in Nav's expanded drawer and Prose's code
  blocks. Logical overflow is Baseline Newly available (2025), so browsers
  from before then dropped the declaration and those regions did not scroll.
  - @monospaced/set-icons@0.21.0

## 0.20.2

### Patch Changes

- 58ed4db: Fix Logo, Spinner and Avatar sizing in Safari 27. Each derived its inline
  size from `aspect-ratio` while holding content sized by percentage or an
  SVG with a viewBox only, and Safari 27 now feeds that content back into the
  box's intrinsic size, so the animated logo claimed its SVG's 300px fallback
  width in flex layouts. Logo and Spinner gain `contain: inline-size`, keeping
  the width on the ratio transfer in every browser; Avatar sets both axes
  from `--set-avatar-size` directly.
  - @monospaced/set-icons@0.20.2

## 0.20.1

### Patch Changes

- a0789cd: Fix icon wrappers ballooning in Safari 27. Button, Lightswitch and Avatar
  icon wrappers set only a block size and derived their inline size from
  `aspect-ratio`, while the `fill` icon inside was sized by percentage in both
  axes. That cycle resolved to the ratio in Chrome and Firefox, but Safari 27
  now sizes the wrapper from its content. Wrappers now declare both axes from
  a per-component icon-size custom property (`--set-button-icon-size`,
  `--set-lightswitch-icon-size`, `--set-avatar-icon-size`), and the `fill`
  icon takes its inline size from its own viewBox (`inline-size: auto`)
  instead of `100%`, matching the Spinner `fill` size.
  - @monospaced/set-icons@0.20.1

## 0.20.0

### Minor Changes

- ac98459: Add `@monospaced/set-icons`: Set icons as data. The icon registry that
  lived inside core (the TDesign name list, the first-party icons, the
  generator and the generated geometry) moves to its own package, typed
  with a literal `IconName` union, so platforms other than the web can
  share it without depending on the web library. Core now depends on it
  and re-exports `SET_ICON_NAMES` and `SetIconName` unchanged;
  `tdesign-icons-svg` is no longer a runtime dependency of core.
- 4331b53: Remove the `inverse` and `brand-inverse` surface contexts. They existed
  only as a resolver mapping (light theme on a dark page and vice versa)
  and the use case never materialised; regions that must stay light or
  dark regardless of theme use `contentTheme` / `data-set-content-theme`
  instead. `SetSurfaceVariant` and the `surface` / `variant` props on
  Surface, Box, Card, Panel and Sidebar now accept `default` and `brand`
  only, and the token CSS and JSON artifacts no longer emit the inverse
  contexts.

### Patch Changes

- Updated dependencies [ac98459]
  - @monospaced/set-icons@0.20.0

## 0.19.1

### Patch Changes

- 6b42fa3: Fix sequenced images without `adaptive` rendering the lead layer in flow below the base instead of overlaying it. The root reset gives `picture` `display: contents`, so the lead had no box for `position: absolute` to apply to; adaptive images only worked because the scheme display rules restore the box as a side effect. An unpaired lead now gets `display: block`. Adaptive leads and the reduced-motion `display: none` are unaffected.

## 0.19.0

### Minor Changes

- d099950: Heading content is now `children` (was `text`) and renders as inline markup rather than escaped text, matching Text — so headings can carry links, e.g. `children: processMarkdownInline("A heading with [a link](/)")`. Links inside a heading pick up the prose link styles, and the new `linkVisited` prop (default `true`) turns visited-state styling off, as on Text. In React, `Heading` takes `ReactNode` children: `<Heading level={1}>Hello</Heading>`.

  Breaking: rename `text:` to `children:` in `renderSetHeading`/`buildSetHeading` calls, and `<Heading text="…" />` to `<Heading>…</Heading>`. The content is no longer escaped — escape or sanitize untrusted strings before passing them in.

## 0.18.0

### Minor Changes

- eaca87e: Add `aria-current="true"` support to Link and Nav for marking the current section — the item a nested page belongs to (`/notes/slug` highlighting Notes) — where `page` would overclaim. `SetLinkCurrent` widens to `"page" | "true"`, and Nav items adopt the same enum via the new `SetNavCurrent` type.

  Breaking: `SetNavItem.current` is no longer a boolean — replace `current: true` with `current: "page"` (exact page) or `current: "true"` (current section).

### Patch Changes

- eaca87e: Keep prose inline code containing a GFM color chip on one line, so the chip cannot wrap away from its color value.
- eaca87e: Align the line-heights that position two-digit ordered-list counters against `h2`/`h3` first lines in prose. The previous leading tokens sat one step off; the counters now use token-anchored values — exact leading tokens where the scale lands, calc midpoints and a minimal-vertical-step nudge where the optics fall between steps.

## 0.17.0

### Minor Changes

- 6e6ab8f: Rework the image animated API. The reduced-motion still is now `stillSrc` (was `still`, at the top level and in `sources[]`), and the `animated` boolean is gone — providing a `stillSrc` is what opts an image into the animated machinery. Nothing in the props animates the asset itself; they configure the layering (reduced-motion fallback, light/dark `{scheme}` pairing, `leadSrc` sequencing), and the fallback is the one non-negotiable layer, so its presence is the switch. `SetPosterImageProps` gains `stillSrc` and `sources`, so Poster media can be animated and art-directed too.

  Breaking: rename `still:` to `stillSrc:` and drop `animated: true` from `renderSetImage`/`buildSetImage` calls. Configurations that were previously silently ignored now throw: `leadSrc` or a `sources[].stillSrc` without a top-level `stillSrc`.

## 0.16.0

### Minor Changes

- b3306cd: Add runtime toggling for the button activity state. `applySetButtonActivity(element, activity)` applies the same attributes the `activity` render prop produces to a live `.set-button` (pass `null` to clear), sharing one definition with `buildSetButton` so render and runtime can't drift. `menu`'s custom element gains a reactive `triggerActivity` property that toggles the busy affordance on its trigger — `menu.triggerActivity = "busy"`.

  Both are for vanilla/SSR runtimes; in React, drive the render props (`activity` / `triggerActivity`) and re-render.

## 0.15.0

### Minor Changes

- 2d75c33: Add an `activity` state to `button` for busy/loading affordances. `activity: "idle"` primes the indicator — the spinner and a hidden ", busy" status are rendered but not shown — so the state can be toggled to `"busy"` by flipping the attribute at runtime with no re-render. `activity: "busy"` reveals the spinner (in place of the icon, or centered over the button when there is no icon), appends ", busy" to the accessible name, and emits `aria-disabled="true"`. The button stays visually at rest; guarding activation (e.g. `preventDefault`) and any live-region announcement remain the consumer's responsibility.

  Also refines `spinner`'s `fill` size to preserve its ratio (fills the container's height, auto width) instead of stretching to fill both axes.

- a8243c9: Add `triggerActivity` to `menu`, forwarding a busy/loading state to the composed trigger button (see `button`'s `activity`). `idle` primes the trigger's spinner and hidden ", busy" status; `busy` reveals the spinner, appends ", busy" to the trigger's accessible name, and marks it busy via `aria-disabled`.

## 0.14.2

### Patch Changes

- 196603e: Move the animated sequence hand-off entirely into the runtime, so it can no longer clip on slow connections. Previously the lead overlay's fade-out ran from a CSS timer anchored to render, and `defineSetImage` re-anchored it to load; on a slow link the runtime and the overlay's frames both arrive late, so the CSS timer could still win and hide the overlay before its frames had played. The default CSS timer is gone: `defineSetImage` now sets `data-sequencing` on each lead overlay once that overlay's frames have loaded, and only then does the fade run — there is no render-anchored timer left to race. Without the runtime a sequenced image simply holds the lead overlay's last frame and never reveals the base.

## 0.14.1

### Patch Changes

- 568602e: Fix `defineSetImage` clipping the animated sequence hand-off on slow connections. The runtime started the hide as soon as `img.complete` was true, but `complete` can read `true` before the `<picture>` has selected and begun loading its source (both iOS Safari and Chrome), so the hide anchored to render and cut the overlay before its frames had loaded. It now gates on `naturalWidth` — non-zero only once real pixels have loaded — and otherwise waits for `load` (or `error`), so the hand-off runs from playback readiness.

## 0.14.0

### Minor Changes

- ecb2b2a: Make `image` a `set-image` custom element, consistent with the other runtime components. The host tag changes from `<div class="set-image">` to `<set-image class="set-image">` (same class and `data-*`; selectors keyed on `.set-image` are unaffected, but `div.set-image` selectors are not).

  Add `defineSetImage` (and `SET_IMAGE_TAG_NAME`), wired into `defineSetComponents`. It's optional progressive enhancement — SSR output is fully functional without it — and only enhances sequenced (`leadSrc`) images: it anchors each lead overlay's hand-off to when that overlay's frames have loaded, rather than a fixed delay from render (which can clip the hand-off on slow connections).

## 0.13.0

### Minor Changes

- a858188: Add an `animated` image variant for animated assets (e.g. `webp`) with a required reduced-motion `still`. Combine with `adaptive` for light/dark theming — the `src`/`srcSet`/`sources` URLs carry a `{scheme}` placeholder the component substitutes across a light/dark pair. Add a `leadSrc` to sequence: an intro overlay that plays once, then reveals `src` after a fixed hold. All pure CSS/HTML with a reduced-motion fallback; no runtime.

## 0.12.0

### Minor Changes

- f2ebd03: Add an `inlineSize` prop to the figure, joining the shared
  `full`/`fit` convention. Figures now fill their container by default,
  in line with the system-wide contract; pass `fit` to restore
  shrink-to-media sizing. Non-intrinsic media (e.g. a poster) previously
  collapsed the fit-content figure to its minimum width.

## 0.11.0

## 0.10.1

### Patch Changes

- bc5e07c: Scope the menu trigger's elevation to the expanded state, so it only
  stacks above adjacent content while its popup is open.

## 0.10.0

### Minor Changes

- 9e27413: Add an `adaptive` prop to the image and `renderSetPosterImage`.
  Adaptive images render paired light/dark variants of a Screen scheme
  stack — one shared asset addressed by `#light`/`#dark` fragments — and
  the display scheme tokens decide which variant shows, so imagery tracks
  theme, surface, and content-theme context. Adaptive poster media is
  typed to exclude `contentTheme`; the lock remains for foregrounds over
  non-adaptive media.

### Patch Changes

- 9e27413: Position the menu trigger so it stacks above adjacent content.

## 0.9.0

### Minor Changes

- 2618c28: Add an `xl` gap to the stack, stepping up from `lg` to
  `spacing.vertical.900` (and the `layout` scale equivalent when
  `responsive`).

### Patch Changes

- 2618c28: Tighten the figure caption offset from `spacing.vertical.500` to
  `spacing.vertical.400` so captions sit closer to their media.

## 0.8.0

### Minor Changes

- 313ff15: Add an `animated` prop to the logo: the mark boots cell by cell with
  a double-blink, once on render. Animates the `primary` and `graphic`
  variants; other variants render static. The animated variants render
  an inline SVG (artwork drift-guarded against the shape tokens) in
  place of the mask; duration comes from `motion.duration.1300`, so
  brands with zeroed durations show the assembled mark immediately, as
  do reduced-motion preferences.

## 0.7.0

### Minor Changes

- 7408b6d: The nav's current-page indicator (inline mode) is now the brand
  divider pattern at half scale — a ticked underline hanging below the
  item, replacing the plain text-decoration underline. The expanded
  overlay modes keep their `_` cursor mark. All brand-pattern instances
  (divider, prose `hr`, prose footnote marker, and the new nav
  indicator) now color from the new `border.strong` token, softening
  them from prose-black to the muted border weight.

## 0.6.0

### Minor Changes

- b98673a: Add three typographic props: `linkVisited` on prose (matching text —
  disable visited-link styling with `data-link-visited="off"`),
  `opticalAlign` on heading (restored from calibrate — pulls the
  heading into the margin by one side bearing so left sidebearing-heavy
  glyphs align optically with the content edge, scaling with the
  heading's own size via the em-based metric token), and `monospaced`
  on text and prose (overrides `--set-word-spacing` to the monospaced
  metric for all rendered content).

### Patch Changes

- b98673a: Scope the expander's transitions to the properties it animates
  (`inline-size`, `inset-inline-start`, `transform`). The inner bar's
  unscoped transition covered `all`, so its `currentcolor` background
  animated on theme switches; the open/close choreography is unchanged.
  The nav and sidebar triggers share the expander, so they inherit the
  fix.

## 0.5.1

### Patch Changes

- c5b896b: Fix the nav close button disappearing when opened over a scrolled
  sticky header. The scroll lock applied `overflow: hidden` to both the
  root and body; making body a scroll container captured
  `position: sticky` descendants, snapping the page header (and the
  in-flow expander button inside it) back to its static document
  position while the fixed overlay covered the viewport. The lock now
  applies to the root only, so sticky headers stay stuck while scroll
  is locked — the nav and sidebar both use this lock.

## 0.5.0

### Minor Changes

- de412b2: Add the `check` TDesign icon. The custom-with-tokens skill's stepper
  example already referenced it, throwing "Unknown icon name: check" at
  render.
- de412b2: Swap the primary and secondary logo shapes in both brands: `primary`
  is now the single-line lockup (previously `secondary`), and
  `secondary` the stacked two-line lockup (previously `primary`). The
  logo component's per-variant size ladders swap with the artwork, so
  each shape keeps its tuned optical sizes. Anywhere that rendered
  `variant="secondary"` for the single-line lockup should now use
  `primary` (or omit the prop — it is the default).

### Patch Changes

- ee7012f: Loosen the alert's icon/content column gap to the full character cell
  advance (`--set-typography-metric-default-cell-width`). The alert icon
  is its own affordance beside the text — unlike button's icon-in-text
  gap, which keeps the side-bearing subtraction — and the em-based
  metric token replaces the previous rem literals, so the gap now
  tracks font-size.
- 01b73f5: Fix length-by-length division in `calc()`, which only Chrome supports.
  In Firefox and Safari the invalid declarations were dropped at
  computed-value time: the alert lost the icon/title column gap
  entirely, and prose ordered-list heading markers fell back to
  inherited line-heights. The alert gap keeps its token-driven
  heading-to-body ratio via `tan(atan2())`, which performs the division
  in all engines, and the prose markers use the leading tokens directly
  as length line-heights — equivalent on a `::before`, no division
  needed. Marker leadings are also retuned for alignment while here:
  the tenth-onwards `h2` marker now uses leading-900 at all widths, and
  the responsive `h3` marker inherits its line-height from the base
  rule.
- 448a851: Align input and textarea labels and hint text flush with the field:
  the inline margins that indented them past the control's edge are
  removed.

## 0.4.0

### Minor Changes

- 4921fe9: Give each status component its own tone vocabulary.

  The shared `SetStatusTone` union forced alert, banner, and badge to accept
  tones that made no sense for them (a persistent site-wide "success" banner;
  an "info" state on a badge). Each component now declares the tones it can
  honestly express:
  - `SetAlertTone` — `info | success | warning | error` (unchanged set; alert
    keeps its per-tone icon and ARIA role mapping)
  - `SetBannerTone` — `info | warning | error`
  - `SetBadgeTone` — `success | warning | error | pending | live | notification`

  The new badge `notification` tone names the attention-signal use the
  `floating` prop was built for (unread counts). It reads the `intent.info`
  tokens: informational salience, not alarm.

  BREAKING: `SetStatusTone` is removed. Banner no longer accepts
  `tone: "success"`; badge no longer accepts `tone: "info"`.

  BREAKING: the `status` token group is renamed `intent`, and `error` is
  renamed `danger` within it (`--set-color-status-*` → `--set-color-intent-*`,
  with `--set-color-status-error-*` becoming `--set-color-intent-danger-*`).
  The group names the communicative purpose of deploying a color, not a state
  of the world — its members were never all statuses (`info` and `danger` are
  broader roles), and the purpose framing leaves room for future non-status
  intents. Component tones keep naming meanings; intent tokens name the
  color's role.

  The untoned alert default now renders a `sticky-note` icon (new in the
  curated icon set) instead of sharing `info-circle` with the `info` tone —
  the neutral "note/aside" voice and the informational severity claim are
  visually distinct.

  New `intent.pending` and `intent.live` color tokens (default + subtle) in
  both brands and themes; in the monochrome `wrfr` brand they match the
  existing intents. All `mnsp` light-theme intent defaults now sit uniformly
  at step `800` (info and danger were `1000`), and the light avatar ramps
  shift to `900/1000/1100` — no avatar slot shares an exact hex with any
  intent token.

  The mnsp avatar palette swaps `blue` for `violet` (slots 04-06; same
  steps), becoming `rose`/`violet`/`orange`. Fallback avatars mark accounts
  that have not chosen an image, so hues must not read as avatar-adjacent
  signals: blue sat one step from both the notification azure and violet,
  and is earmarked for `ai`. `orange` harmonizes with the unpersonalized
  state (identity pending), `rose` and `violet` stay inert.

- c3aea51: Rework the image component's layout modes and fix art direction under cover.

  The image component now expresses its layout as a single `fit` mode —
  `"intrinsic"` (default), `"fluid"`, or `"cover"` — instead of a `cover`
  boolean. `fluid` is new: it scales the image to the container's full inline
  size while preserving the active source's intrinsic aspect ratio, which is
  what art-directed `sources` need to span layouts wider than their pixel
  dimensions. Conditional props now read per-mode (`gravity` and `aspectRatio`
  are cover-only; `width`/`height` document their meaning in each mode).

  BREAKING: `cover: true` is now `fit: "cover"`. The `cover` prop is removed.

  BREAKING: `radius` is now a boolean applying the default (`xs`) corner
  radius. The `"ratio"` strategy and the `SetImageRadius` type are removed.

  Fixes:
  - `data-aspect-ratio` is no longer emitted when `height` is set — with the
    block size fixed, CSS `aspect-ratio` could never apply, so the attribute
    was inert (and the "ignored when both `width` and `height` are set"
    documentation was wrong: height alone disables it, width alone does not).
  - `picture` is removed from the root replaced-media normalization and now
    gets `display: contents`: it is source-selection machinery, not a layout
    box. Previously its `display: block` box sat between the image and its
    wrapper, collapsing cover's `block-size: 100%` chain whenever art-directed
    `sources` were present.

  Dark-theme shadows were unusably heavy or invisible against imagery: both
  brands' dark `default` and `brand` shadow colors now use a new
  `alpha.black.40` primitive (previously black at 92% and 8% alpha).

- 33b14e6: Add the lightswitch component.

  `lightswitch` (Control/Lightswitch) is a two-state light/dark theme toggle
  implementing the approach from Lea Verou's writing on dark mode
  toggles: the control shows two states (the resolved theme) but
  persists three. No stored value means the system preference is
  followed; a stored `light`/`dark` in localStorage (exported constant
  `SET_LIGHTSWITCH_STORAGE_KEY`, `set-theme`) overrides it. Activation
  targets the opposite of the current resolved theme — and when that
  target equals the system preference the override is cleared rather
  than stored, so a choice matching the system is never silently
  pinned. Storage is only evaluated on interaction; a system preference
  change never rewrites a stored override.

  The component is self-contained (no button component dependency):
  an icon-only toggle button rendering both actions — a moon to switch
  to dark, a sun to switch to light — with CSS showing the one opposing
  the resolved theme, driven by `data-set-theme` on the Set root and
  falling back to `prefers-color-scheme`. The control is therefore
  correct before (and without) JavaScript. The `set-lightswitch` custom
  element runtime (registered via `defineSetComponents()` or
  `defineSetLightswitch()`) only persists the choice, applies it by setting
  or removing `data-set-theme` on the closest Set root, and emits
  `set-lightswitch-change` after each activation. Spec, CSS, tests, story,
  and a generated React wrapper (with `onChange`) are included.

  Adds the `moon` and `sunny` TDesign icons to the icon catalog.

- e6bd128: Add the video component.

  `video` (Graphic/Video) wraps the HTML video element in the image
  component's mold: a `set-video` host with `fit` modes (`intrinsic` |
  `fluid`), playback props (`autoPlay`, `controls`, `loop`, `muted`,
  `playsInline`), `poster`, `preload`, intrinsic `width`/`height`, and a
  required `src`. Spec, CSS, tests, story, and a generated React wrapper
  are included.

  The `set-video` custom element runtime (registered via
  `defineSetComponents()` or `defineSetVideo()`) suspends autoplaying
  video while `(prefers-reduced-motion: reduce)` matches — the `autoplay`
  attribute is withdrawn so pending playback cannot start — and resumes
  playback when the preference relaxes.

  Fixes `width`/`height` attributes on `video` and `canvas` inside a Set
  tree: the root `all: revert` descendant reset discards presentational
  hints, so both join `img` in the reset's exclusion list. Previously
  every dimension attribute on a video was silently ignored.

  Prop documentation now follows the SPEC-is-canonical convention for
  image and video: interface JSDoc is short and descriptive; guidance
  (conditional behavior, browser policies, per-fit-mode `width`/`height`
  semantics) lives in the spec descriptions that drive the docs.

## 0.3.0

### Minor Changes

- ccbc3a0: Add the `image` icon to the curated set.

  Declares `image` in `TDESIGN_ICON_NAMES` and regenerates `icons.generated.ts`
  so the icon ships in the bundled node registry.

## 0.2.0

### Minor Changes

- 035d8a7: Ship only the icons Set declares instead of the full TDesign catalog.

  `@monospaced/set-core` used to bundle the entire ~1200-icon TDesign registry
  into any consumer that rendered a single icon. It now ships only a declared set,
  cutting the package's minified bundle by ~440 KB (~104 KB gzip). Two hand-edited
  lists define it: `icons-tdesign.ts` (`TDESIGN_ICON_NAMES`, the catalog names to
  pull) and `icons-custom.ts` (first-party icons, included automatically). A
  generate script emits the icon registry from both.

  Icon-name props are now typed. `icon`/`name` (on icon, button, menu, …) accept
  the `SetIconName` union — the TDesign selection plus custom names — rather than
  `string`, so invalid names are caught at compile time with autocomplete. React
  inherits this via `SetIconProps`. The exported `SET_ICON_NAMES` (formerly
  `SET_ICON_RECOMMENDED`) is the runtime list of every shipped name.

  BREAKING: `name`/`icon` props now accept only the shipped names; other TDesign
  names are a type error and throw at runtime. To add one: add a name to
  `icons-tdesign.ts`, or an icon to `icons-custom.ts`, and run
  `pnpm icons:generate`.

  Also fixes the sidebar trigger/collapse icon: it now renders a purpose-built
  `panel-left` icon (TDesign-styled — sharp corners, full-height divider) instead
  of a rotated `horizontal` icon.

## 0.1.0

### Minor Changes

- fe48043: Render italic text correctly in Safari.

  WebKit drops the `font-style: italic` → slant-axis mapping once `font-variation-settings` is set, so italics rendered upright in Safari while Chrome and Firefox were unaffected. A new `fontVariationSettings.italic` token declares the slant axis explicitly (`slnt -16` for Berkeley Mono; `slnt -15` alongside Recursive's `CRSV`/`CASL`/`MONO`), and it is applied to italic elements (`em`, `i`, `cite`, `dfn`, `var`, `address`) and prose code italics.

  Adds the `--set-typography-font-variation-settings-italic` custom property (per brand).

- fc2eb7b: Add an `xl` logo size, refine the logo mark, and tune the `emphasized` motion easing.
  - **Logo** — new `xl` size (larger than `lg`), across the default and secondary/typographic/graphic variants.
  - **Logo mark** — refined the primary/secondary/typographic logo SVG paths and viewBoxes.
  - **Motion** — adjusted the `emphasized` easing curve.

- 673f0e4: Refine typography: new font-stretch, font-variation-settings, and word-spacing tokens, composite restructuring, and a per-element word-spacing fix.
  - **Font stretch** — adds a `font-stretch` scale (primitive steps plus semantic `normal` / `semiCondensed` / `condensed` / `ultraCondensed`), and every text composite now bundles a paired `fontStretch`. Responsive font-stretch travels with the responsive composites, so headings scale their width across breakpoints without a component media query.
  - **Word spacing** — adds `wordSpacing.default` and `wordSpacing.monospaced` tokens. Word-spacing now scales with each element's own font size (it previously inherited the root's frozen `px` value), and the monospaced (`0`) override cascades to descendants such as `code` and table cells.
  - **Font variation settings** — adds a `fontVariationSettings` token, restated after every `font` shorthand (which resets it).
  - **Metric** — inline-code padding now reads the `metric` tokens directly.
  - **Fonts** — WRFR now ships the Recursive variable font (replacing Fantasque Sans Mono and Playpen Sans); removed an unused Berkeley Mono width-axis face.

  **Breaking changes**
  - Text composite custom properties gain a `-font` suffix — e.g. `--set-typography-text-heading-2xl` → `--set-typography-text-heading-2xl-font`. Each size also exposes a matching `--set-typography-text-*-font-stretch`.
  - The `--set-typography-prose-code-padding-*` custom properties are removed; use `--set-typography-metric-default-cap-balance` and `--set-typography-metric-default-side-bearing-single` instead.
  - Prose link tokens moved from `typography.prose.link.*` to `typography.prose-link.*` in the token JSON. The emitted CSS variable names (`--set-typography-prose-link-*`) are unchanged.

### Patch Changes

- 7be3ece: Tune the nav list gap (now derived from the metric cell width, `calc(cell-width * 2)`, with the small-size override removed) and trim the `radius.ratio.default` token description.

## 0.0.1

### Patch Changes

- e3d5de3: Widen the prose list marker gutter and trim the ordered-list marker padding so numbered and bulleted markers align more consistently.
