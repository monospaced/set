import { getByRole, queryByRole } from "@testing-library/dom";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { describeSpecConsistency } from "../../test/spec.js";
import {
  defineSetCode,
  renderSetCode,
  SET_CODE_SPEC,
  SET_CODE_TAG_NAME,
  type SetCodeProps,
} from "./code.js";

const children =
  '<pre><code tabindex="0"><span class="hljs-keyword">const</span> a = 1;\n</code></pre>';

function mountCode(html: string): HTMLElement {
  document.body.innerHTML = `<div class="set">${html}</div>`;
  return document.body.querySelector(SET_CODE_TAG_NAME) as HTMLElement;
}

defineSetCode();

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("renderSetCode", () => {
  it("renders the code inside prose, without a copy control", () => {
    const template = document.createElement("template");
    template.innerHTML = renderSetCode({ children });
    const code = template.content.querySelector(".set-code") as HTMLElement;

    expect(code.localName).toBe("set-code");
    expect(code.querySelector(".set-prose > pre > code")).not.toBeNull();
    expect(code.querySelector("button")).toBeNull();
  });

  it("falls back to the default labels when empty", () => {
    const code = mountCode(
      renderSetCode({ children, copiedLabel: "", copyLabel: "" }),
    );

    expect(code.getAttribute("data-copied-label")).toBe("Copied");
    expect(code.getAttribute("data-copy-label")).toBe("Copy code");
  });

  it("renders consumer-provided id on the host", () => {
    expect(mountCode(renderSetCode({ children, id: "my-code" })).id).toBe(
      "my-code",
    );
  });

  it("throws on a syntactically invalid id", () => {
    expect(() => renderSetCode({ children, id: "not valid" })).toThrow();
  });
});

describe("defineSetCode", () => {
  it("adds one copy control, and keeps it when moved", () => {
    // Installs the clipboard stub that jsdom lacks.
    userEvent.setup();
    const code = mountCode(renderSetCode({ children, copyLabel: "Copy it" }));
    document.body.append(code);

    expect(code.querySelectorAll("button")).toHaveLength(1);
    expect(getByRole(code, "button", { name: "Copy it" })).not.toBeNull();
  });

  it("copies the code as text, announces it and keeps focus", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue();
    const code = mountCode(renderSetCode({ children }));
    const button = getByRole(code, "button", { name: "Copy code" });
    const icon = button.querySelector(".icon-wrapper")?.innerHTML;

    await user.click(button);

    expect(writeText).toHaveBeenCalledWith("const a = 1;");
    await vi.waitFor(() =>
      expect(getByRole(code, "status").textContent).toBe("Copied"),
    );
    expect(button.querySelector(".icon-wrapper")?.innerHTML).not.toBe(icon);
    expect(document.activeElement).toBe(button);

    await vi.waitFor(
      () => {
        expect(getByRole(code, "status").textContent).toBe("");
        expect(button.querySelector(".icon-wrapper")?.innerHTML).toBe(icon);
      },
      { timeout: 4000 },
    );
  });

  it("does not announce a copy that fails", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockRejectedValue(new Error("denied"));
    const code = mountCode(renderSetCode({ children }));

    await user.click(getByRole(code, "button"));

    expect(writeText).toHaveBeenCalled();
    expect(getByRole(code, "status").textContent).toBe("");
  });

  it("adds no copy control without clipboard access", () => {
    vi.spyOn(navigator, "clipboard", "get").mockReturnValue(
      undefined as unknown as Clipboard,
    );
    const code = mountCode(renderSetCode({ children }));

    expect(queryByRole(code, "button")).toBeNull();
  });
});

describeSpecConsistency<SetCodeProps>({
  baseProps: { children },
  renderer: renderSetCode,
  spec: SET_CODE_SPEC,
});
