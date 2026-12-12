import * as stylex from "@stylexjs/stylex";
import { Exhibit } from "../../../blocks/Exhibit";
import { PseudoStateGallery } from "..";

export default function Sample() {
  return (
    <Exhibit caption="A full-width list row, with the states stacked vertically.">
      <PseudoStateGallery layout="column">
        <a href="#layout" {...stylex.props(styles.row)}>
          <span {...stylex.props(styles.title)}>Quarterly report</span>
          <span {...stylex.props(styles.meta)}>Updated 3 days ago</span>
        </a>
      </PseudoStateGallery>
    </Exhibit>
  );
}

const styles = stylex.create({
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingBlock: 12,
    paddingInline: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#e4e4e7",
    fontFamily: "system-ui, sans-serif",
    textDecoration: "none",
    color: "#18181b",
    backgroundColor: {
      default: "white",
      ":hover": "#f4f4f5",
      ":active": "#e4e4e7",
    },
    outline: {
      default: "none",
      ":focus-visible": "2px solid #2563eb",
    },
    outlineOffset: 2,
  },
  title: {
    fontSize: "0.9375rem",
  },
  meta: {
    fontSize: "0.8125rem",
    color: "#71717a",
  },
});
