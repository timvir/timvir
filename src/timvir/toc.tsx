import * as Icons from "timvir/icons";

export default [
  { label: "Home", path: "/" },
  {
    label: "Getting Started",
    path: "/getting-started",
    children: [{ label: "Next.js", path: "/getting-started/nextjs" }],
  },
  {
    label: "Packages",
    path: "/packages",
    children: [
      {
        label: "timvir",
        path: "/packages/timvir",
        children: [
          { label: "timvir/core", path: "/packages/timvir/core" },
          { label: "timvir/blocks", path: "/packages/timvir/blocks" },
          { label: "timvir/builtins", path: "/packages/timvir/builtins" },
          { label: "timvir/search", path: "/packages/timvir/search" },
          { label: "timvir/experimental", path: "/packages/timvir/experimental" },
        ],
      },
      {
        label: "@timvir/mdx",
        path: "/packages/mdx",
        children: [{ label: "@timvir/mdx/remark", path: "/packages/mdx/remark" }],
      },
      { label: "@timvir/macro", path: "/packages/macro" },
    ],
  },
  {
    label: "Blocks",
    path: "/blocks",
    children: [
      { label: "Arbitrary", path: "/blocks/Arbitrary", icon: <Icons.Codepen /> },
      { label: "Code", path: "/blocks/Code", icon: <Icons.Codepen /> },
      { label: "ColorBar", path: "/blocks/ColorBar", icon: <Icons.Codepen /> },
      { label: "Exhibit", path: "/blocks/Exhibit", icon: <Icons.Codepen /> },
      { label: "Message", path: "/blocks/Message", icon: <Icons.Codepen /> },
      { label: "Swatch", path: "/blocks/Swatch", icon: <Icons.Codepen /> },
      { label: "Viewport", path: "/blocks/Viewport", icon: <Icons.Codepen /> },
      { label: "WebLink", path: "/blocks/WebLink", icon: <Icons.Codepen /> },
    ],
  },
  {
    label: "Experimental",
    path: "/experimental",
    children: [{ label: "PseudoStateGallery", path: "/experimental/PseudoStateGallery", icon: <Icons.Codepen /> }],
  },
] as const;
