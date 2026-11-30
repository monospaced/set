import { specToArgTypes, specToComponentDescription } from "../../spec.js";
import { renderSetInput, SET_INPUT_SPEC, type SetInputProps } from "./input.js";

const baseArgTypes = specToArgTypes(SET_INPUT_SPEC);

const meta = {
  argTypes: {
    ...baseArgTypes,
    autocomplete: {
      ...baseArgTypes.autocomplete,
      control: { type: "text" },
    },
  },
  parameters: {
    docs: {
      description: {
        component: specToComponentDescription(SET_INPUT_SPEC),
      },
    },
  },
  title: "Control/Input",
};

export default meta;

export const Default = {
  args: {
    autocomplete: "off",
    description: "Description",
    disabled: false,
    id: "input-id",
    inlineSize: "fit",
    invalid: false,
    label: "Label",
    name: "",
    pattern: "",
    readOnly: false,
    required: false,
    size: "md",
    spellcheck: false,
    type: "text",
    value: "Value",
  } satisfies SetInputProps,
  render: (args: SetInputProps) =>
    renderSetInput({
      ...args,
      id: args.id?.trim() || "storybook-fallback-input-id",
    }),
};

export const Invalid = {
  args: {
    ...Default.args,
    description: "Enter an email address, like name@example.com.",
    invalid: true,
    value: "",
  } satisfies SetInputProps,
  parameters: {
    docs: {
      description: {
        story:
          "When invalid, the description holds the error message. It is read with the control and styled as the error.",
      },
    },
  },
  render: (args: SetInputProps) =>
    renderSetInput({
      ...args,
      id: args.id?.trim() || "storybook-fallback-input-id",
    }),
};
