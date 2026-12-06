// Additional custom icons to complement the TDesign catalog. The generate script
// (`scripts/generate-icons.mjs`) merges these into `icons.generated.ts`;
// a custom entry wins over a same-named TDesign icon.
//
// Author each icon to match the catalog's conventions so it sits alongside
// the TDesign icons without looking out of place:
//   - 24×24 viewBox, coordinates in that space
//   - `stroke-linecap: "square"` and sharp (mitred) corners — no `rx`
//   - no per-path `stroke-width` (inherits the root stroke the renderer sets)

interface IconNode {
  tag: string;
  attrs: Record<string, string>;
  children?: IconNode[];
}

export const SET_ICON_CUSTOM = {
  "panel-left": [
    {
      tag: "path",
      attrs: { d: "M3 3H21V21H3V3Z", "stroke-linecap": "square" },
    },
    { tag: "path", attrs: { d: "M9 3V21", "stroke-linecap": "square" } },
  ],
  // Filled like TDesign's play, whose own pause loses its gap to the root
  // stroke; these bars keep a clear one and match play's drawn height.
  pause: [
    {
      tag: "path",
      attrs: { d: "M7.5 6.5H9.5V17.5H7.5Z", fill: "currentColor" },
    },
    {
      tag: "path",
      attrs: { d: "M14.5 6.5H16.5V17.5H14.5Z", fill: "currentColor" },
    },
  ],
} satisfies Record<string, IconNode[]>;
