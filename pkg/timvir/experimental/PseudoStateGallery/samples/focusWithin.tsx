import * as stylex from "@stylexjs/stylex";
import { Exhibit } from "../../../blocks/Exhibit";
import { PseudoStateGallery } from "..";

export default function Sample() {
  return (
    <Exhibit caption="A search field whose border reacts to focus inside it (:focus-within), and to hover.">
      <PseudoStateGallery states={["default", "hover", "focus-visible", ["hover", "focus-visible"]]}>
        <label {...stylex.props(styles.field)}>
          <svg aria-hidden width={14} height={14} viewBox="0 0 24 24" {...stylex.props(styles.icon)}>
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M16 16l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input data-timvir-pseudo-state-target placeholder="Search" {...stylex.props(styles.input)} />
        </label>
      </PseudoStateGallery>
    </Exhibit>
  );
}

const styles = stylex.create({
  field: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    width: 200,
    paddingBlock: 6,
    paddingInline: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: {
      default: "#d4d4d8",
      ":hover": "#a1a1aa",
      ":focus-within": "#2563eb",
    },
    boxShadow: {
      default: "none",
      ":focus-within": "0 0 0 3px #2563eb33",
    },
    backgroundColor: "white",
  },
  icon: {
    flexShrink: 0,
    color: "#71717a",
  },
  input: {
    flexGrow: 1,
    minWidth: 0,
    borderStyle: "none",
    outline: "none",
    fontFamily: "system-ui, sans-serif",
    fontSize: "0.875rem",
    backgroundColor: "transparent",
  },
});
