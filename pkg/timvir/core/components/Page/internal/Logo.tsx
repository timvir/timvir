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
        d="M18.71 14.72L109.29 14.72A2.46 2.46 0 0 1 111.5 18.29L102.44 36.4L25.56 36.4L16.5 18.29A2.46 2.46 0 0 1 18.71 14.72Z"
        {...stylex.props(styles.bar)}
      />
      <path
        d="M28.75 42.78L99.25 42.78L66.2 108.87A2.46 2.46 0 0 1 61.8 108.87L28.75 42.78Z"
        {...stylex.props(styles.wedge, styles.lightOnly)}
      />
      <path
        d="M30.18 45.65L97.82 45.65L66.2 108.87A2.46 2.46 0 0 1 61.8 108.87L30.18 45.65Z"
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
