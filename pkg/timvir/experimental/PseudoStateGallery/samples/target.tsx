import * as stylex from "@stylexjs/stylex";
import { Exhibit } from "../../../blocks/Exhibit";
import { PseudoStateGallery } from "..";

interface Props {
  target?: boolean;
}

export default function Sample(props: Props) {
  const { target = false } = props;

  return (
    <Exhibit
      caption={
        target
          ? "The second item has data-timvir-pseudo-state-target. Only it (and its ancestors) is hovered or focused."
          : "Without a target, every item in the menu is hovered or focused at once."
      }
    >
      <PseudoStateGallery states={["default", "hover", "focus-visible"]}>
        <div role="menu" {...stylex.props(styles.menu)}>
          {["Rename", "Duplicate", "Delete"].map((item, index) => (
            <button
              key={item}
              type="button"
              role="menuitem"
              data-timvir-pseudo-state-target={target && index === 1 ? "" : undefined}
              {...stylex.props(styles.item)}
            >
              {item}
            </button>
          ))}
        </div>
      </PseudoStateGallery>
    </Exhibit>
  );
}

const styles = stylex.create({
  menu: {
    display: "flex",
    flexDirection: "column",
    width: 160,
    padding: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#d4d4d8",
    backgroundColor: "white",
  },
  item: {
    appearance: "none",
    borderStyle: "none",
    textAlign: "start",
    fontFamily: "system-ui, sans-serif",
    fontSize: "0.875rem",
    lineHeight: 1.2,
    paddingBlock: 6,
    paddingInline: 8,
    borderRadius: 4,
    color: "#18181b",
    backgroundColor: {
      default: "transparent",
      ":hover": "#f4f4f5",
    },
    outline: {
      default: "none",
      ":focus-visible": "2px solid #2563eb",
    },
    outlineOffset: -2,
  },
});
