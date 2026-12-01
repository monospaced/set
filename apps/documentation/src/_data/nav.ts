/**
 * Navigation field data, available as `data.nav.*`.
 *
 * A sidebar entry is either a flat link (`NavItem`) or a group
 * (`NavGroup`, rendered as a muted label above its links).
 */

export interface NavItem {
  href: string;
  label: string;
}

export interface NavGroup {
  items: NavItem[];
  label: string;
}

export type NavEntry = NavGroup | NavItem;

const sidebar: NavEntry[] = [
  { href: "/brand/", label: "Brand" },
  { href: "/design/", label: "Design" },
  { href: "/develop/", label: "Develop" },
  { href: "/built-with-set/", label: "Built with Set" },
  {
    items: [
      { href: "/breakpoint/", label: "Breakpoint" },
      { href: "/color/", label: "Color" },
      { href: "/effect/", label: "Effect" },
      { href: "/imagery/", label: "Imagery" },
      { href: "/layout/", label: "Layout" },
      { href: "/motion/", label: "Motion" },
      { href: "/radius/", label: "Radius" },
      { href: "/spacing/", label: "Spacing" },
      { href: "/typography/", label: "Typography" },
    ],
    label: "Foundations",
  },
  {
    items: [{ href: "/storybook/", label: "Storybook" }],
    label: "Components",
  },
  {
    items: [
      { href: "/set/", label: "set" },
      { href: "/set-strict/", label: "set-strict" },
      { href: "/set-loose/", label: "set-loose" },
      { href: "/set-free/", label: "set-free" },
    ],
    label: "Skills",
  },
];

export default { sidebar };

export type NavData = typeof import("./nav").default;
