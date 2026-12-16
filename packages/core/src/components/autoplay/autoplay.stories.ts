import { specToArgTypes, specToComponentDescription } from "../../spec.js";
import {
  defineSetAutoplay,
  renderSetAutoplay,
  SET_AUTOPLAY_SPEC,
  type SetAutoplayProps,
} from "./autoplay.js";

defineSetAutoplay();

const meta = {
  argTypes: specToArgTypes(SET_AUTOPLAY_SPEC),
  parameters: {
    docs: {
      description: {
        component: `${specToComponentDescription(SET_AUTOPLAY_SPEC)}\n\nA pause here holds on every page, until it is played again.`,
      },
    },
  },
  title: "Control/Autoplay",
};

export default meta;

export const Autoplay = {
  args: {
    appearance: "text",
    id: "",
    labelPause: "Pause motion",
    labelPlay: "Play motion",
    size: "md",
  } satisfies SetAutoplayProps,
  render: (args: SetAutoplayProps) =>
    renderSetAutoplay({
      ...args,
      labelPause: args.labelPause || undefined,
      labelPlay: args.labelPlay || undefined,
    }),
};
