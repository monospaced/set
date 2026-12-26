import { serializeSetNode, type SetNode } from "../../helpers/node.js";
import { normalizeOptionalHtmlId } from "../../helpers/string.js";
import type { SetComponentSpec } from "../../spec.js";
import { renderSetButton } from "../button/button.js";
import { renderSetIcon } from "../icon/icon.js";
import { buildSetProse } from "../prose/prose.js";

export const SET_CODE_TAG_NAME = "set-code";

const COPIED_DURATION = 2000;

const copiedLabelDefault = "Copied";
const copyLabelDefault = "Copy code";

export interface SetCodeProps {
  /** Code block, as HTML. */
  children: string;
  /** Message announced after copying. @default "Copied" */
  copiedLabel?: string;
  /** Accessible label for the copy control. @default "Copy code" */
  copyLabel?: string;
  /** DOM id. */
  id?: string;
}

/**
 * Builds the IR tree for the Set code component.
 *
 * @param props - Code component props.
 * @returns IR node for a `set-code` host.
 */
export function buildSetCode({
  children,
  copiedLabel = copiedLabelDefault,
  copyLabel = copyLabelDefault,
  id,
}: SetCodeProps): SetNode {
  const normalizedId = normalizeOptionalHtmlId(id);

  return {
    kind: "element",
    tag: SET_CODE_TAG_NAME,
    attrs: {
      class: "set-code",
      "data-copied-label":
        copiedLabel.trim() === "" ? copiedLabelDefault : copiedLabel,
      "data-copy-label": copyLabel.trim() === "" ? copyLabelDefault : copyLabel,
      id: normalizedId,
    },
    children: [buildSetProse({ children })],
  };
}

/**
 * SSR renderer for the Set code component.
 *
 * Emits the code block inside a `set-code` host. Runtime hydration adds the
 * copy control where the Clipboard API is available.
 *
 * @param props - Code component props.
 * @returns HTML string for a `set-code` host.
 */
export function renderSetCode(props: SetCodeProps): string {
  return serializeSetNode(buildSetCode(props));
}

/**
 * Defines the `set-code` custom element runtime.
 *
 * Safe to call multiple times. Existing SSR-rendered `set-code` hosts will
 * upgrade in place and receive a copy control in light DOM.
 *
 * Class declaration is nested so importing this module in environments
 * without an `HTMLElement` global (Node-based tooling like the adapter
 * codegen) doesn't throw at load time.
 */
export function defineSetCode(): void {
  if (customElements.get(SET_CODE_TAG_NAME)) return;

  class SetCodeElement extends HTMLElement {
    #resetTimer: number | undefined;

    #onClick = async (event: Event) => {
      const target = event.target;

      if (!(target instanceof Element)) return;
      if (!target.closest('[data-part="copy"] button')) return;

      const code = this.querySelector("pre");
      if (!code) return;

      try {
        await navigator.clipboard.writeText(
          (code.textContent ?? "").replace(/\n$/, ""),
        );
      } catch {
        return;
      }

      if (this.isConnected) this.#showCopied();
    };

    connectedCallback(): void {
      // Absent outside secure contexts.
      if (!navigator.clipboard) return;

      this.#ensureCopyControl();
      this.addEventListener("click", this.#onClick);
    }

    disconnectedCallback(): void {
      this.removeEventListener("click", this.#onClick);
      this.#reset();
    }

    #ensureCopyControl(): void {
      if (this.querySelector('[data-part="copy"]')) return;

      const wrapper = this.ownerDocument.createElement("div");
      wrapper.setAttribute("data-part", "copy");
      wrapper.innerHTML = `${renderSetButton({
        appearance: "text",
        icon: "copy",
        label: this.getAttribute("data-copy-label") ?? copyLabelDefault,
        labelVisibility: "hidden",
        size: "sm",
        tone: "neutral",
      })}<span class="status" role="status"></span>`;
      this.append(wrapper);
    }

    #showCopied(): void {
      this.#reset();
      this.#render(
        "check",
        this.getAttribute("data-copied-label") ?? copiedLabelDefault,
      );
      this.#resetTimer = window.setTimeout(this.#reset, COPIED_DURATION);
    }

    #reset = (): void => {
      window.clearTimeout(this.#resetTimer);
      this.#render("copy", "");
    };

    // Swaps the icon in place, since replacing the button would drop focus.
    #render(icon: "check" | "copy", message: string): void {
      const control = this.querySelector('[data-part="copy"]');
      const iconWrapper = control?.querySelector(".icon-wrapper");
      const status = control?.querySelector(".status");

      if (iconWrapper) {
        iconWrapper.innerHTML = renderSetIcon({
          ariaHidden: true,
          name: icon,
          size: "fill",
        });
      }
      if (status) status.textContent = message;
    }
  }

  customElements.define(SET_CODE_TAG_NAME, SetCodeElement);
}

/** Declarative code contract mirror for tooling, docs, and adapters. */
export const SET_CODE_SPEC: SetComponentSpec = {
  name: "code",
  category: "structure",
  description:
    "Use `code` to present a block of code with a button to copy it.",
  output: { element: SET_CODE_TAG_NAME, class: "set-code" },
  content: { kind: "html", prop: "children" },
  props: {
    children: {
      description: "Highlight.js formatted markup, as a `<pre><code>` block.",
      required: true,
      type: { kind: "html" },
    },
    copiedLabel: {
      default: copiedLabelDefault,
      description: "Message announced to assistive technology after copying.",
      type: { kind: "string" },
    },
    copyLabel: {
      default: copyLabelDefault,
      description: "Accessible label for the copy button.",
      type: { kind: "string" },
    },
    id: {
      description: "DOM id.",
      type: { kind: "string" },
    },
  },
  events: {},
  rules: {
    attributes: [
      {
        target: { on: "host" },
        attribute: "data-copied-label",
        condition: { kind: "when-non-empty", prop: "copiedLabel" },
        value: { kind: "prop", prop: "copiedLabel" },
      },
      {
        target: { on: "host" },
        attribute: "data-copied-label",
        condition: {
          kind: "not",
          of: { kind: "when-non-empty", prop: "copiedLabel" },
        },
        value: { kind: "literal", text: copiedLabelDefault },
      },
      {
        target: { on: "host" },
        attribute: "data-copy-label",
        condition: { kind: "when-non-empty", prop: "copyLabel" },
        value: { kind: "prop", prop: "copyLabel" },
      },
      {
        target: { on: "host" },
        attribute: "data-copy-label",
        condition: {
          kind: "not",
          of: { kind: "when-non-empty", prop: "copyLabel" },
        },
        value: { kind: "literal", text: copyLabelDefault },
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
