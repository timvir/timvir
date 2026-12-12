import { Exhibit } from "../../../blocks/Exhibit";
import { PseudoStateGallery } from "..";

/*
 * Plain CSS, hoisted into <head> by React when the sample renders. It is
 * added after the page has loaded, so it also exercises the rewrite of
 * stylesheets that appear later.
 */
const css = `
.timvir-sample-underline {
  position: relative;
  font-family: system-ui, sans-serif;
  font-size: 1rem;
  color: #18181b;
  text-decoration: none;
}
.timvir-sample-underline::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  bottom: -2px;
  height: 2px;
  background: #db2777;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.2s;
}
.timvir-sample-underline:hover::after,
.timvir-sample-underline:focus-visible::after {
  transform: scaleX(1);
}
.timvir-sample-underline:focus-visible {
  outline: none;
  color: #db2777;
}
`;

export default function Sample() {
  return (
    <Exhibit caption="A link with an underline drawn by ::after, which grows on hover and focus-visible.">
      <style href="timvir-sample-underline" precedence="default">
        {css}
      </style>
      <PseudoStateGallery states={["default", "hover", "focus-visible"]}>
        <a href="#pseudo-elements" className="timvir-sample-underline">
          Read the changelog
        </a>
      </PseudoStateGallery>
    </Exhibit>
  );
}
