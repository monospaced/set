import { specToArgTypes, specToComponentDescription } from "../../spec.js";
import {
  renderSetSpinner,
  SET_SPINNER_SPEC,
  type SetSpinnerProps,
} from "./spinner.js";

const meta = {
  argTypes: specToArgTypes(SET_SPINNER_SPEC),
  parameters: {
    docs: {
      description: {
        component: specToComponentDescription(SET_SPINNER_SPEC),
      },
    },
  },
  title: "Status/Spinner",
};

export default meta;

export const Default = {
  args: {
    id: "",
    label: "",
    labelVisibility: "hidden",
    size: "md",
    tone: "default",
  } satisfies SetSpinnerProps,
  render: (args: SetSpinnerProps) => renderSetSpinner({ ...args }),
};
