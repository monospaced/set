import { specToArgTypes, specToComponentDescription } from "../../spec.js";
import {
  renderSetIcon,
  SET_ICON_NAMES,
  SET_ICON_SPEC,
  type SetIconProps,
} from "./icon.js";

const baseArgTypes = specToArgTypes(SET_ICON_SPEC);

const meta = {
  argTypes: {
    ...baseArgTypes,
    name: {
      ...baseArgTypes.name,
      control: { type: "select" },
      options: SET_ICON_NAMES,
    },
  },
  parameters: {
    controls: { sort: "requiredFirst" },
    docs: {
      controls: { sort: "requiredFirst" },
      description: {
        component: `${specToComponentDescription(SET_ICON_SPEC)}\n\nIcons come from \`@monospaced/set-icons\`: add a [TDesign](https://tdesign.tencent.com/icons) name to its \`icons-tdesign.ts\` (or a custom icon to \`icons-custom.ts\`) and run \`icons:generate\`.`,
      },
    },
  },
  title: "Graphic/Icon",
};

export default meta;

export const Default = {
  args: {
    ariaHidden: true,
    id: "icon-id",
    mirrored: undefined,
    name: "setting-1",
    size: "md",
    title: "Title",
  },
  render: (args: SetIconProps) => {
    const normalizedArgs = { ...args };

    if (!normalizedArgs.name) {
      normalizedArgs.name = SET_ICON_NAMES[0];
    }
    if (args.ariaHidden === false) {
      if (!args.title?.trim()) {
        normalizedArgs.title = "Storybook fallback title";
      }
      if (!args.id?.trim()) {
        normalizedArgs.id = "storybook-fallback-icon-id";
      }
    }

    return renderSetIcon(normalizedArgs);
  },
};
