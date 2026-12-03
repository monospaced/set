import { useState } from "react";

import { renderSetRoot } from "../../../packages/core/src/components/root/root";
import { getStoredTheme, getSystemTheme } from "./theme-preference";

/**
 * Set markup for an MDX page, in a Set root themed as the docs are. Marked
 * "auto", so the preview's patcher re-themes it in place when the theme
 * changes, as it does the stories' roots.
 */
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
