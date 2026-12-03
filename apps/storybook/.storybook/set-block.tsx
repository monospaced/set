import { useState } from "react";

import { renderSetRoot } from "../../../packages/core/src/components/root/root";
import { getStoredTheme, getSystemTheme } from "./theme-preference";

/** Set markup in an MDX page, in a Set root the preview re-themes as it does stories'. */
export const SetBlock = ({ html }: { html: string }) => {
  // Rendered once, so a re-render never replaces the patched root.
  const [root] = useState(() =>
    renderSetRoot({
      children: html,
      theme: getStoredTheme() ?? getSystemTheme(),
    }),
  );

  return (
    <div
      dangerouslySetInnerHTML={{ __html: root }}
      data-storybook-theme-source="auto"
    />
  );
};
