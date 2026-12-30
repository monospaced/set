import { specToArgTypes, specToComponentDescription } from "../../spec.js";
import {
  renderSetDetails,
  SET_DETAILS_SPEC,
  type SetDetailsProps,
} from "./details.js";

const baseArgTypes = specToArgTypes(SET_DETAILS_SPEC);

const meta = {
  argTypes: baseArgTypes,
  parameters: {
    docs: {
      description: {
        component: specToComponentDescription(SET_DETAILS_SPEC),
      },
    },
  },
  title: "Structure/Details",
};

export default meta;

export const Default = {
  args: {
    activity: undefined,
    children: '<div class="example-content"></div>',
    id: "",
    inlineSize: "fit",
    name: "",
    open: false,
    summary: "Summary",
  } satisfies SetDetailsProps,
  render: (args: SetDetailsProps) => renderSetDetails({ ...args }),
};

export const Accordion = {
  args: {
    ...Default.args,
    inlineSize: "full",
    name: "accordion",
  } satisfies SetDetailsProps,
  render: (args: SetDetailsProps) =>
    ["One", "Two", "Three"]
      .map((summary) => renderSetDetails({ ...args, id: "", summary }))
      .join(""),
};
