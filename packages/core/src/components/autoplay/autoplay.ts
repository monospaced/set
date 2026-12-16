import { serializeSetNode, type SetNode } from "../../helpers/node.js";
import { normalizeOptionalHtmlId } from "../../helpers/string.js";
import { SET_MOTION_ATTRIBUTE } from "../../runtime/motion.js";
import type { SetComponentSpec } from "../../spec.js";
import { buildSetIcon, type SetIconName } from "../icon/icon.js";

export const SET_AUTOPLAY_TAG_NAME = "set-autoplay";
export const SET_AUTOPLAY_EVENT_CHANGE = "set-autoplay-change";
export const SET_AUTOPLAY_STORAGE_KEY = "set-motion";

const labelPauseDefault = "Pause motion";
const labelPlayDefault = "Play motion";

export type SetAutoplayAppearance = "outline" | "solid" | "text";
export type SetAutoplaySize = "sm" | "md" | "lg";

type SetAutoplayAction = "pause" | "play";

export interface SetAutoplayProps {
  /** Structural style of the toggle button. @default "text" */
  appearance?: SetAutoplayAppearance;
  /** DOM id. */
  id?: string;
  /** Accessible label of the pause action. @default "Pause motion" */
  labelPause?: string;
  /** Accessible label of the play action. @default "Play motion" */
  labelPlay?: string;
  /** Size variant. @default "md" */
  size?: SetAutoplaySize;
}

function buildOption(action: SetAutoplayAction, label: string): SetNode {
  const name: SetIconName = action;

  return {
    kind: "element",
    tag: "span",
    attrs: { class: "option", "data-option": action },
    children: [
      {
        kind: "element",
        tag: "span",
        attrs: { class: "icon-wrapper" },
        children: [buildSetIcon({ ariaHidden: true, name, size: "fill" })],
      },
      {
        kind: "element",
        tag: "span",
        attrs: { class: "label" },
        children: [{ kind: "text", value: label }],
      },
    ],
  };
}

/**
 * Builds the IR tree for the Set autoplay component.
 *
 * @param props - Autoplay component props.
 * @returns IR node for a `set-autoplay` host.
 */
export function buildSetAutoplay({
  appearance = "text",
  id,
  labelPause = labelPauseDefault,
  labelPlay = labelPlayDefault,
  size = "md",
}: SetAutoplayProps): SetNode {
  const normalizedId = normalizeOptionalHtmlId(id);
  const normalizedLabelPause =
    labelPause.trim() === "" ? labelPauseDefault : labelPause;
  const normalizedLabelPlay =
    labelPlay.trim() === "" ? labelPlayDefault : labelPlay;

  return {
    kind: "element",
    tag: SET_AUTOPLAY_TAG_NAME,
    attrs: {
      class: "set-autoplay",
      id: normalizedId,
    },
    children: [
      {
        kind: "element",
        tag: "button",
        attrs: {
          class: "toggle",
          "data-appearance": appearance,
          "data-size": size,
          type: "button",
        },
        children: [
          buildOption("pause", normalizedLabelPause),
          buildOption("play", normalizedLabelPlay),
        ],
      },
    ],
  };
}

/**
 * SSR renderer for the Set autoplay component.
 *
 * Emits an icon-only pause/play toggle button inside a `set-autoplay` host.
 * Both actions are rendered; CSS shows the one that applies, driven by
 * `data-set-motion` on the Set root, so the control is correct before — and
 * without — the runtime. Under reduced motion the control is hidden.
 *
 * @param props - Autoplay component props.
 * @returns HTML string for a `set-autoplay` host.
 */
export function renderSetAutoplay(props: SetAutoplayProps): string {
  return serializeSetNode(buildSetAutoplay(props));
}

/**
 * Defines the `set-autoplay` custom element runtime.
 *
 * Safe to call multiple times. Existing SSR-rendered `set-autoplay` hosts will
 * upgrade in place.
 *
 * Activation pauses or plays by setting or removing `data-set-motion="off"`
 * on the closest Set root; the control's face follows via CSS. A pause is
 * stored (localStorage `SET_AUTOPLAY_STORAGE_KEY`) and applied again on
 * connect; playing clears it, so an author-set `motion="off"` on the root is
 * released too.
 */
export function defineSetAutoplay(): void {
  if (customElements.get(SET_AUTOPLAY_TAG_NAME)) return;

  class SetAutoplayElement extends HTMLElement {
    #onClick = (event: Event) => {
      const target = event.target;

      if (!(target instanceof Element)) return;
      if (!target.closest("button")) return;

      const root = this.#root();
      if (!root) return;

      const paused = !this.#paused(root);

      if (paused) {
        root.setAttribute(SET_MOTION_ATTRIBUTE, "off");
      } else {
        root.removeAttribute(SET_MOTION_ATTRIBUTE);
      }
      this.#store(paused);

      this.dispatchEvent(
        new CustomEvent(SET_AUTOPLAY_EVENT_CHANGE, {
          bubbles: true,
          detail: { paused },
        }),
      );
    };

    connectedCallback(): void {
      this.removeEventListener("click", this.#onClick);
      this.addEventListener("click", this.#onClick);

      if (this.#stored()) {
        this.#root()?.setAttribute(SET_MOTION_ATTRIBUTE, "off");
      }
    }

    disconnectedCallback(): void {
      this.removeEventListener("click", this.#onClick);
    }

    #storage(): Storage | undefined {
      try {
        return this.ownerDocument.defaultView?.localStorage;
      } catch {
        return undefined;
      }
    }

    #stored(): boolean {
      try {
        return this.#storage()?.getItem(SET_AUTOPLAY_STORAGE_KEY) === "off";
      } catch {
        return false;
      }
    }

    #store(paused: boolean): void {
      try {
        if (paused) {
          this.#storage()?.setItem(SET_AUTOPLAY_STORAGE_KEY, "off");
        } else {
          this.#storage()?.removeItem(SET_AUTOPLAY_STORAGE_KEY);
        }
      } catch {
        /* storage unavailable — the choice still applies for this page */
      }
    }

    #root(): Element | null {
      return this.closest(".set");
    }

    #paused(root: Element): boolean {
      return root.getAttribute(SET_MOTION_ATTRIBUTE) === "off";
    }
  }

  customElements.define(SET_AUTOPLAY_TAG_NAME, SetAutoplayElement);
}

/** Declarative autoplay contract mirror for tooling, docs, and adapters. */
export const SET_AUTOPLAY_SPEC: SetComponentSpec = {
  name: "autoplay",
  category: "control",
  description:
    "Use `autoplay` to let users pause and play autoplaying animation and video.",
  output: { element: SET_AUTOPLAY_TAG_NAME, class: "set-autoplay" },
  content: { kind: "none" },
  props: {
    appearance: {
      default: "text",
      description: "Visual appearance of the toggle button.",
      type: { kind: "enum", values: ["outline", "solid", "text"] },
    },
    id: {
      description: "DOM id.",
      type: { kind: "string" },
    },
    labelPause: {
      default: labelPauseDefault,
      description: "Accessible label of the pause action.",
      type: { kind: "string" },
    },
    labelPlay: {
      default: labelPlayDefault,
      description: "Accessible label of the play action.",
      type: { kind: "string" },
    },
    size: {
      default: "md",
      description: "Size variant.",
      type: { kind: "enum", values: ["sm", "md", "lg"] },
    },
  },
  events: {
    [SET_AUTOPLAY_EVENT_CHANGE]: {
      bubbles: true,
      description:
        "Fired after activation pauses or plays. `detail.paused` is true when motion was paused.",
    },
  },
  rules: {
    attributes: [
      {
        target: { on: "host" },
        attribute: "id",
        condition: { kind: "when-non-empty", prop: "id" },
        value: { kind: "prop", prop: "id" },
      },
      {
        target: { on: "descendant", selector: "button" },
        attribute: "class",
        condition: { kind: "always" },
        value: { kind: "literal", text: "toggle" },
      },
      {
        target: { on: "descendant", selector: "button" },
        attribute: "data-appearance",
        condition: { kind: "always" },
        value: { kind: "prop", prop: "appearance" },
      },
      {
        target: { on: "descendant", selector: "button" },
        attribute: "data-size",
        condition: { kind: "always" },
        value: { kind: "prop", prop: "size" },
      },
      {
        target: { on: "descendant", selector: "button" },
        attribute: "type",
        condition: { kind: "always" },
        value: { kind: "literal", text: "button" },
      },
    ],
  },
};
