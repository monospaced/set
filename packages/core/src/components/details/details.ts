import { serializeSetNode, type SetNode } from "../../helpers/node.js";
import { normalizeOptionalHtmlId } from "../../helpers/string.js";
import type { SetComponentSpec } from "../../spec.js";
import type { SetInlineSize } from "../../types.js";
import { buildSetIcon } from "../icon/icon.js";
import { buildSetSpinner } from "../spinner/spinner.js";

export type SetDetailsActivity = "idle" | "busy";

export interface SetDetailsProps {
  /** Activity-indicator state. */
  activity?: SetDetailsActivity;
  /** Panel content, as HTML. */
  children?: string;
  /** DOM id. */
  id?: string;
  /** Inline-size behavior. @default "full" */
  inlineSize?: SetInlineSize;
  /** Group name shared by details that open one at a time. */
  name?: string;
  /** Whether the details is initially open. @default false */
  open?: boolean;
  /** Summary text. */
  summary: string;
}

/**
 * Builds the IR tree for the Set details component.
 *
 * @param props - Details component props.
 * @returns IR node for a details element.
 */
export function buildSetDetails({
  activity,
  children,
  id,
  name,
  open,
  summary,
  inlineSize = "full",
}: SetDetailsProps): SetNode {
  const normalizedId = normalizeOptionalHtmlId(id);

  return {
    kind: "element",
    tag: "details",
    attrs: {
      class: "set-details",
      name: name?.trim() || undefined,
      open,
      "data-activity": activity || undefined,
      "data-inline-size": inlineSize === "fit" ? "fit" : undefined,
      id: normalizedId,
    },
    children: [
      {
        kind: "element",
        tag: "summary",
        attrs: { class: "summary" },
        children: [
          {
            kind: "element",
            tag: "span",
            attrs: { class: "marker" },
            children: [
              buildSetIcon({
                ariaHidden: true,
                name: "chevron-right",
                size: "sm",
              }),
              ...(activity ? [buildSetSpinner({ size: "sm" })] : []),
            ],
          },
          {
            kind: "element",
            tag: "span",
            attrs: {},
            children: [{ kind: "text", value: summary }],
          },
          ...(activity
            ? [
                {
                  kind: "element",
                  tag: "span",
                  attrs: { class: "status" },
                  children: [{ kind: "text", value: ", busy" }],
                } satisfies SetNode,
              ]
            : []),
        ],
      },
      {
        kind: "element",
        tag: "div",
        attrs: { class: "content" },
        children: children ? [{ kind: "raw", html: children }] : [],
      },
    ],
  };
}

/**
 * SSR renderer for the Set details component.
 *
 * Emits native `<details>`/`<summary>` markup with trusted HTML content in a
 * `.content` wrapper, and a decorative chevron icon marker in the summary.
 *
 * @param props - Details component props.
 * @returns HTML string for a details element.
 */
export function renderSetDetails(props: SetDetailsProps): string {
  return serializeSetNode(buildSetDetails(props));
}

/** Declarative details contract mirror for tooling, docs, and adapters. */
export const SET_DETAILS_SPEC: SetComponentSpec = {
  name: "details",
  category: "structure",
  description:
    "Use `details` to let users expand and collapse a section of content.",
  output: { element: "details", class: "set-details" },
  content: {
    kind: "slots",
    slots: [
      { prop: "summary", kind: "text" },
      { prop: "children", kind: "html" },
    ],
  },
  props: {
    activity: {
      description:
        'Opts into the activity indicator and sets its state. `idle` renders the spinner and a hidden ", busy" status without showing them; `busy` swaps the marker for the spinner and appends ", busy" to the summary\'s accessible name. The details can still be opened and closed while busy. Any live-region announcement is the consumer\'s responsibility.',
      type: { kind: "enum", values: ["idle", "busy"] },
    },
    children: {
      description: "Content revealed when the details is open.",
      type: { kind: "html" },
    },
    id: {
      description: "DOM id.",
      type: { kind: "string" },
    },
    inlineSize: {
      default: "full",
      description: "Whether the details fills its container or shrinks to fit.",
      type: { kind: "enum", values: ["full", "fit"] },
    },
    name: {
      description:
        "Groups details into an accordion: give several the same `name` and opening one closes the others. Where the browser doesn't support it, they open independently.",
      type: { kind: "string" },
    },
    open: {
      default: false,
      description: "Opens the details by default.",
      type: { kind: "boolean" },
    },
    summary: {
      description: "Summary shown in the toggle.",
      required: true,
      type: { kind: "text" },
    },
  },
  events: {},
  rules: {
    attributes: [
      {
        target: { on: "host" },
        attribute: "data-activity",
        condition: { kind: "when-provided", prop: "activity" },
        value: { kind: "prop", prop: "activity" },
      },
      {
        target: { on: "host" },
        attribute: "data-inline-size",
        condition: { kind: "when-equals", prop: "inlineSize", to: "fit" },
        value: { kind: "literal", text: "fit" },
      },
      {
        target: { on: "host" },
        attribute: "name",
        condition: { kind: "when-non-empty", prop: "name" },
        value: { kind: "prop", prop: "name" },
      },
      {
        target: { on: "host" },
        attribute: "open",
        condition: { kind: "when-truthy", prop: "open" },
      },
      {
        target: { on: "host" },
        attribute: "id",
        condition: { kind: "when-non-empty", prop: "id" },
        value: { kind: "prop", prop: "id" },
      },
    ],
  },
};
