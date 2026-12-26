import { processMarkdown } from "@monospaced/set-markdown";

import { specToArgTypes, specToComponentDescription } from "../../spec.js";
import {
  defineSetCode,
  renderSetCode,
  SET_CODE_SPEC,
  type SetCodeProps,
} from "./code.js";

defineSetCode();

const baseArgTypes = specToArgTypes(SET_CODE_SPEC);

const meta = {
  argTypes: baseArgTypes,
  parameters: {
    docs: {
      description: {
        component: specToComponentDescription(SET_CODE_SPEC),
      },
    },
  },
  title: "Structure/Code",
};

export default meta;

const children = processMarkdown(`\`\`\`js
// src/format-price.js

const formatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export function formatPrice(pence) {
  return formatter.format(pence / 100);
}
\`\`\``);

export const Default = {
  args: {
    children,
    copiedLabel: "Copied",
    copyLabel: "Copy code",
    id: "",
  } satisfies SetCodeProps,
  render: (args: SetCodeProps) => renderSetCode(args),
};
