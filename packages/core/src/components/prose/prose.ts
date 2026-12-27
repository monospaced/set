import { serializeSetNode, type SetNode } from "../../helpers/node.js";
import { normalizeOptionalHtmlId } from "../../helpers/string.js";
import type { SetComponentSpec } from "../../spec.js";
import type { SetAlign } from "../../types.js";

export type SetProseHangingPunctuation = "always" | "notebook";
export type SetProseTone = "default" | "muted";

export interface SetProseProps {
  /** Inner HTML. */
  children: string;
  /** Text alignment. @default "start" */
  align?: SetAlign;
  /** Hanging-indent layout behavior. */
  hangingPunctuation?: SetProseHangingPunctuation;
  /** DOM id. */
  id?: string;
  /** Enables visited-state styling for links inside prose. @default true */
  linkVisited?: boolean;
  /** Applies max measure constraints for long-form readability. @default true */
  measured?: boolean;
  /** Applies monospaced word spacing throughout. @default false */
  monospaced?: boolean;
  /** Enables breakpoint-responsive body scale. @default false */
  responsive?: boolean;
  /** Shows a blinking caret after the last line of text. @default false */
  streaming?: boolean;
  /** Tone variant. @default "default" */
  tone?: SetProseTone;
}

/**
 * Builds the IR tree for the Set prose component.
 *
 * @param props - Prose component props.
 * @returns IR node for a prose wrapper.
 */
export function buildSetProse({
  align = "start",
  children,
  hangingPunctuation,
  id,
  linkVisited = true,
  measured = true,
  monospaced,
  responsive,
  streaming,
  tone = "default",
}: SetProseProps): SetNode {
  const normalizedId = normalizeOptionalHtmlId(id);

  return {
    kind: "element",
    tag: "div",
    attrs: {
      class: "set-prose",
      "data-align": align !== "start" ? align : undefined,
      "data-hanging-punctuation": hangingPunctuation,
      "data-link-visited": linkVisited ? undefined : "off",
      "data-measured": measured,
      "data-monospaced": monospaced,
      "data-responsive": responsive,
      "data-streaming": streaming,
      "data-tone": tone === "muted" ? "muted" : undefined,
      id: normalizedId,
    },
    children: [{ kind: "raw", html: children }],
  };
}

/**
 * SSR renderer for the Set prose component.
 *
 * @param props - Prose component props.
 * @returns HTML string for a prose wrapper.
 */
export function renderSetProse(props: SetProseProps): string {
  return serializeSetNode(buildSetProse(props));
}

/** Declarative prose contract mirror for tooling, docs, and adapters. */
export const SET_PROSE_SPEC: SetComponentSpec = {
  name: "prose",
  category: "typographic",
  description: "Use `prose` to style rich-text markup.",
  output: { element: "div", class: "set-prose" },
  content: { kind: "html", prop: "children" },
  props: {
    children: {
      description: "Content rendered inside the prose wrapper.",
      required: true,
      type: { kind: "html" },
    },
    align: {
      default: "start",
      description: "Text alignment.",
      type: { kind: "enum", values: ["start", "center", "end"] },
    },
    hangingPunctuation: {
      description:
        "Position list markers and leading quote marks in the margin, with text aligned.",
      type: { kind: "enum", values: ["always", "notebook"] },
    },
    id: {
      description: "DOM id.",
      type: { kind: "string" },
    },
    linkVisited: {
      default: true,
      description: "Styles visited links inside the prose.",
      type: { kind: "boolean" },
    },
    measured: {
      default: true,
      description: "Caps line length for comfortable reading.",
      type: { kind: "boolean" },
    },
    monospaced: {
      default: false,
      description: "Applies monospaced word spacing throughout.",
      type: { kind: "boolean" },
    },
    responsive: {
      default: false,
      description: "Scales body text across breakpoints.",
      type: { kind: "boolean" },
    },
    streaming: {
      default: false,
      description:
        "Shows a blinking caret after the last line of text and hides footnotes, while content is arriving. Doesn't parse Markdown.",
      type: { kind: "boolean" },
    },
    tone: {
      default: "default",
      description: "Semantic tone.",
      type: { kind: "enum", values: ["default", "muted"] },
    },
  },
  events: {},
  rules: {
    attributes: [
      {
        target: { on: "host" },
        attribute: "data-align",
        condition: {
          kind: "when-in",
          prop: "align",
          values: ["center", "end"],
        },
        value: { kind: "prop", prop: "align" },
      },
      {
        target: { on: "host" },
        attribute: "data-hanging-punctuation",
        condition: { kind: "when-provided", prop: "hangingPunctuation" },
        value: { kind: "prop", prop: "hangingPunctuation" },
      },
      {
        target: { on: "host" },
        attribute: "data-link-visited",
        condition: { kind: "when-equals", prop: "linkVisited", to: false },
        value: { kind: "literal", text: "off" },
      },
      {
        target: { on: "host" },
        attribute: "data-measured",
        condition: { kind: "when-truthy", prop: "measured" },
      },
      {
        target: { on: "host" },
        attribute: "data-monospaced",
        condition: { kind: "when-truthy", prop: "monospaced" },
      },
      {
        target: { on: "host" },
        attribute: "data-responsive",
        condition: { kind: "when-truthy", prop: "responsive" },
      },
      {
        target: { on: "host" },
        attribute: "data-streaming",
        condition: { kind: "when-truthy", prop: "streaming" },
      },
      {
        target: { on: "host" },
        attribute: "data-tone",
        condition: { kind: "when-equals", prop: "tone", to: "muted" },
        value: { kind: "literal", text: "muted" },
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
