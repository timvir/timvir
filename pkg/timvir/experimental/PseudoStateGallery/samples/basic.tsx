import * as stylex from "@stylexjs/stylex";
import { Exhibit } from "../../../blocks/Exhibit";
import { PseudoStateGallery } from "..";

type Props = Partial<React.ComponentPropsWithoutRef<typeof PseudoStateGallery>>;

export default function Sample(props: Props) {
  return (
    <Exhibit caption="A button in its default, hover, focus-visible and active states.">
      <PseudoStateGallery {...props}>
        <button type="button" {...stylex.props(styles.button)}>
          Download
        </button>
      </PseudoStateGallery>
    </Exhibit>
  );
}

const styles = stylex.create({
  button: {
    appearance: "none",
    fontFamily: "system-ui, sans-serif",
    fontSize: "0.875rem",
    lineHeight: 1,
    paddingBlock: 10,
    paddingInline: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#1d4ed8",
    borderRadius: 6,
    cursor: "pointer",
    color: "white",
    backgroundColor: {
      default: "#2563eb",
      ":hover": "#1d4ed8",
      ":active": "#1e3a8a",
    },
    outline: {
      default: "none",
      ":focus-visible": "2px solid #f59e0b",
    },
    outlineOffset: 2,
    transform: {
      default: null,
      ":active": "translateY(1px)",
    },
  },
});
