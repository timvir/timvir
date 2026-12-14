import * as stylex from "@stylexjs/stylex";

interface Props {
  sx?: stylex.StyleXStyles;
}

export function Logo(props: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      aria-hidden="true"
      focusable="false"
      {...stylex.props(styles.root, props.sx)}
    >
      <path
        d="M19.97 20L108.03 20A3.08 3.08 0 0 1 110.71 24.58L101.45 41.12L26.55 41.12L17.29 24.58A3.08 3.08 0 0 1 19.97 20Z"
        {...stylex.props(styles.bar)}
      />
      <path
        d="M30.12 47.5L97.88 47.5L66.69 103.2A3.08 3.08 0 0 1 61.31 103.2L30.12 47.5Z"
        {...stylex.props(styles.wedge, styles.lightOnly)}
      />
      <path
        d="M31.72 50.37L96.28 50.37L66.69 103.2A3.08 3.08 0 0 1 61.31 103.2L31.72 50.37Z"
        {...stylex.props(styles.wedge, styles.darkOnly)}
      />
    </svg>
  );
}

const styles = stylex.create({
  root: {
    display: "block",
    flexShrink: 0,
  },

  bar: {
    fill: "#1E9A70",

    "@media (prefers-color-scheme: dark)": {
      fill: "#2BBC8A",
    },
  },

  wedge: {
    fill: "#1F2023",

    "@media (prefers-color-scheme: dark)": {
      fill: "#F2F2F0",
    },
  },

  lightOnly: {
    "@media (prefers-color-scheme: dark)": {
      display: "none",
    },
  },

  darkOnly: {
    display: "none",

    "@media (prefers-color-scheme: dark)": {
      display: "inline",
    },
  },
});
