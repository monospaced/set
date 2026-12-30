import { specToArgTypes, specToComponentDescription } from "../../spec.js";
import {
  defineSetImage,
  renderSetImage,
  SET_IMAGE_SPEC,
  type SetImageProps,
  type SetImageSource,
} from "./image.js";

defineSetImage();

const baseArgTypes = specToArgTypes(SET_IMAGE_SPEC);

const meta = {
  argTypes: {
    ...baseArgTypes,
    adaptive: { ...baseArgTypes.adaptive, control: false },
    leadSrc: { ...baseArgTypes.leadSrc, control: false },
    sources: { ...baseArgTypes.sources, control: false },
    stillSrc: { ...baseArgTypes.stillSrc, control: false },
  },
  parameters: {
    docs: {
      description: {
        component: `${specToComponentDescription(SET_IMAGE_SPEC)}\n\nStory images carry the [brand image treatment](https://set.monospaced.com/imagery/).`,
      },
    },
  },
  title: "Graphic/Image",
};

export default meta;

export const Default = {
  args: {
    fit: "intrinsic",
    gravity: "C",
    aspectRatio: undefined,
    width: 0,
    height: 0,
    id: "",
    radius: false,
    shadow: false,
    alt: "",
    lazy: false,
    placeholder: false,
    priority: false,
    src: "https://res.cloudinary.com/monospaced/image/upload/v1789385882/2018-04-20_15.28.26--cyan--640--mid.png",
    srcSet: [
      "https://res.cloudinary.com/monospaced/image/upload/v1789385882/2018-04-20_15.28.26--cyan--640--mid.png 640w",
      "https://res.cloudinary.com/monospaced/image/upload/v1789250805/2018-04-20_15.28.26--cyan--mid.png 1280w",
      "https://res.cloudinary.com/monospaced/image/upload/v1789385882/2018-04-20_15.28.26--cyan--2560--mid.png 2560w",
    ].join(", "),
    // Storybook docs preview: fluid minus Storybook's ~82px chrome gutter (px —
    // foreign to SET's rem scale), capped at the 40rem display width.
    sizes: "min(100vw - 82px, 40rem)",
    sources: undefined,
  } satisfies SetImageProps,
  render: (args: SetImageProps) => renderSetImage(args),
};

export const Placeholder = {
  args: {
    alt: "",
    height: 480,
    placeholder: true,
    // An empty image, so the placeholder stays in view.
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='480'/%3E",
    width: 640,
  } satisfies SetImageProps,
  render: (args: SetImageProps) => renderSetImage(args),
};

const ANIMATED =
  "https://res.cloudinary.com/monospaced/image/upload/2025-10-23_12.15.15--cyan";

/**
 * Builds an art-directed animated source: `srcSet` is the scan base, `leadSrc`
 * the load-scan intro that plays once then reveals it, `stillSrc` the
 * reduced-motion adaptive SVG. `{scheme}` is substituted per light/dark node.
 */
const animatedSource = (
  aspect: string,
  media: string,
  width: number,
  height: number,
): SetImageSource => ({
  height,
  leadSrc: `${ANIMATED}--${aspect}--load-scan--{scheme}.webp`,
  media,
  srcSet: `${ANIMATED}--${aspect}--scan--{scheme}.webp`,
  stillSrc: `${ANIMATED}--${aspect}--adaptive.svg`,
  width,
});

export const SequencedAnimatedAdaptiveArtDirection = {
  args: {
    alt: "",
    adaptive: true,
    fit: "fluid",
    sources: [
      animatedSource("16x9", "(min-width: 64em)", 1280, 720),
      animatedSource("3x2", "(min-width: 48em)", 1280, 854),
      animatedSource("1x1", "(min-width: 45em)", 1280, 1280),
      animatedSource("1x1--640", "(min-width: 30em)", 640, 640),
      animatedSource("4x5--640", "(min-width: 20em)", 640, 800),
    ],
    src: `${ANIMATED}--4x5--640--scan--{scheme}.webp`,
    leadSrc: `${ANIMATED}--4x5--640--load-scan--{scheme}.webp`,
    stillSrc: `${ANIMATED}--4x5--640--adaptive.svg`,
  } satisfies SetImageProps,
  render: (args: SetImageProps) => renderSetImage(args),
};

export const SimpleAnimated = {
  args: {
    alt: "Animated ordered-dither bitmap scan on the cyan palette axis.",
    height: 480,
    src: "https://res.cloudinary.com/monospaced/image/upload/v1789402078/2018-04-20_15.28.26--cyan--640--scan--mid.webp",
    stillSrc:
      "https://res.cloudinary.com/monospaced/image/upload/v1789385882/2018-04-20_15.28.26--cyan--640--mid.png",
    width: 640,
  } satisfies SetImageProps,
  render: (args: SetImageProps) => renderSetImage(args),
};
