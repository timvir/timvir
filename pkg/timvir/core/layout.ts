import * as stylex from "@stylexjs/stylex";

export const layoutStyles = stylex.create({
  grid: {
    display: "grid",

    "--timvir-page-margin": "16px",
    "--timvir-margin": "var(--timvir-page-margin)",

    gridAutoRows: "min-content",
    gridTemplateColumns: "[le] var(--timvir-page-margin) [lex lc] 1fr [rc rex] var(--timvir-page-margin) [re]",

    "@media (min-width: 48rem)": {
      "--timvir-page-margin": "24px",
      gridTemplateColumns:
        "[le] var(--timvir-page-margin) [lex] 1fr [lc] minmax(0, 48rem) [rc] 1fr [rex] var(--timvir-page-margin) [re]",
    },

    "@media (min-width: 72rem)": {
      gridTemplateColumns:
        "[le] 1fr var(--timvir-page-margin) [lex] minmax(0, 12rem) [lc] 48rem [rc] minmax(0, 12rem) [rex] var(--timvir-page-margin) 1fr [re]",
    },
  },

  gridWithAside: {
    display: "grid",

    "--timvir-page-margin": "16px",
    "--timvir-margin": "var(--timvir-page-margin)",

    gridAutoRows: "min-content",
    gridTemplateColumns: "[le] var(--timvir-page-margin) [lex lc] 1fr [rc rex] var(--timvir-page-margin) [re]",

    /*
     * StyleX does not preserve the order of rules with equal specificity, so the media
     * queries that set 'gridTemplateColumns' must not overlap.
     */
    "@media (min-width: 48rem)": {
      "--timvir-page-margin": "24px",
    },

    "@media (48rem <= width < 72rem)": {
      gridTemplateColumns:
        "[le] var(--timvir-page-margin) [lex] 1fr [lc] minmax(0, 48rem) [rc] 1fr [rex] var(--timvir-page-margin) [re]",
    },

    "@media (72rem <= width < 90rem)": {
      gridTemplateColumns:
        "[le] 1fr var(--timvir-page-margin) [lex] minmax(0, 12rem) [lc] 48rem [rc] minmax(0, 12rem) [rex] var(--timvir-page-margin) 1fr [re]",
    },

    /*
     * The tracks before 'lc' and after 'toc-end' are identical, so the space left of the
     * center column always equals the space right of the table of contents.
     */
    "@media (width >= 90rem)": {
      gridTemplateColumns:
        "[le] minmax(0, 1fr) var(--timvir-page-margin) [lex] minmax(0, 12rem) [lc] 48rem [rc] minmax(0, 12rem) [rex] 3rem [toc] 250px [toc-end] minmax(0, 12rem) var(--timvir-page-margin) minmax(0, 1fr) [re]",
    },
  },

  block: {
    gridColumn: "lc / rc",
    minWidth: 0,

    margin: "0 0 2rem",
  },

  extendedWidth: {
    gridColumn: "lex / rex",
  },
  fullWidth: {
    gridColumn: "le / re",
  },
});

/**
 * @deprecated
 */
export const noLayout: string = "";

/**
 * @deprecated
 */
export const grid: string = "";

/**
 * @deprecated
 */
export const extendedWidth: string = "";

/**
 * @deprecated
 */
export const fullWidth: string = "";
