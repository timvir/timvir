import * as stylex from "@stylexjs/stylex";
import { Exhibit } from "../../../blocks/Exhibit";
import { PseudoStateGallery } from "..";

export default function Sample() {
  return (
    <Exhibit caption="A card whose arrow moves and title changes color when the card is hovered (stylex.when.ancestor).">
      <PseudoStateGallery states={["default", "hover"]}>
        <a href="#ancestor" {...stylex.props(styles.card, stylex.defaultMarker())}>
          <span {...stylex.props(styles.title)}>Getting started</span>
          <span {...stylex.props(styles.arrow)}>→</span>
        </a>
      </PseudoStateGallery>
    </Exhibit>
  );
}

const styles = stylex.create({
  card: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: 240,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#d4d4d8",
    backgroundColor: "white",
    fontFamily: "system-ui, sans-serif",
    fontSize: "0.9375rem",
    textDecoration: "none",
    color: "#18181b",
  },
  title: {
    flexGrow: 1,
    color: {
      default: "#18181b",
      [stylex.when.ancestor(":hover")]: "#2563eb",
    },
  },
  arrow: {
    transform: {
      default: "translateX(0)",
      [stylex.when.ancestor(":hover")]: "translateX(4px)",
    },
    transition: "transform 0.2s",
  },
});
