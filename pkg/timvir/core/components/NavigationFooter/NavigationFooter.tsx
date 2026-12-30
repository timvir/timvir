"use client";

import * as stylex from "@stylexjs/stylex";
import type * as React from "react";
import type { Value } from "timvir/context";
import * as Icons from "../../../icons";
import { typography } from "../../styles";
import type { Node } from "../Page/types";

/**
 * The underlying DOM element which is rendered by this component.
 */
const Root = "div";

interface Props extends React.ComponentPropsWithoutRef<typeof Root> {
  navigation: Value["navigation"];
  toc: readonly Node[];

  /**
   * Replaces the grid of the root element. It must define the `lc` and `rc` lines, at which
   * the links are placed.
   *
   * @defaultValue a grid which matches `layoutStyles.grid`
   */
  grid?: stylex.StyleXStyles;
}

function flatten(n: Node, parents: Node[]): Array<{ parents: Node[]; label: string; path: string }> {
  let ret: Array<{ parents: Node[]; label: string; path: string }> = [];

  if (n.path) {
    ret.push({ parents, label: n.label, path: n.path });
  }

  if (n.children) {
    ret = [...ret, ...n.children.flatMap((c) => flatten(c, [...parents, n]))];
  }

  return ret;
}

export function NavigationFooter(props: Props) {
  const { navigation, toc, grid, ...rest } = props;

  const { Link, usePathname } = navigation;
  const pathname = usePathname();

  const items = toc.flatMap((n) => flatten(n, []));
  const index = items.findIndex((v) => v.path === pathname);

  if (index === -1) {
    return null;
  }

  function toLink(index: number) {
    const item = items[index];
    if (item === undefined) {
      return undefined;
    } else {
      return {
        href: item.path,
        label: item.label,
        context: item.parents.map((x) => x.label).join(" / "),
      };
    }
  }

  const prev = toLink(index - 1);
  const next = toLink(index + 1);

  return (
    <Root {...rest} {...stylex.props(typography.base, styles.root, grid ?? styles.grid)}>
      <div {...stylex.props(styles.container)}>
        {prev && (
          <Link href={prev.href} {...stylex.props(styles.link, styles.prev)}>
            <div {...stylex.props(styles.context)}>
              <Icons.ChevronLeft {...stylex.props(styles.icon)} /> Previous
            </div>
            <div {...stylex.props(styles.label)}>{prev.label}</div>
          </Link>
        )}
        {next && (
          <Link href={next.href} {...stylex.props(styles.link, styles.next)}>
            <div {...stylex.props(styles.context)}>
              Next <Icons.ChevronRight {...stylex.props(styles.icon)} />
            </div>
            <div {...stylex.props(styles.label)}>{next.label}</div>
          </Link>
        )}
      </div>
    </Root>
  );
}

const styles = stylex.create({
  root: {
    marginTop: "auto",
    padding: "130px 0 80px",
  },
  grid: {
    /*
     * This grid layout replicates the layout of the main content area.
     */
    display: "grid",
    gridAutoRows: "min-content",
    gridTemplateColumns: "[le] var(--timvir-page-margin) [lex lc] 1fr [rc rex] var(--timvir-page-margin) [re]",
    "@media (min-width: 48rem)": {
      gridTemplateColumns:
        "[le] var(--timvir-page-margin) [lex] 1fr [lc] minmax(0, 48rem) [rc] 1fr [rex] var(--timvir-page-margin) [re]",
    },
    "@media (min-width: 72rem)": {
      gridTemplateColumns:
        "[le] 1fr var(--timvir-page-margin) [lex] minmax(0, 12rem) [lc] 48rem [rc] minmax(0, 12rem) [rex] var(--timvir-page-margin) 1fr [re]",
    },
  },
  container: {
    gridColumn: "lc / rc",
    display: "flex",
    flexDirection: "column-reverse",
    gap: "1rem",
    fontSize: "0.875rem",
    lineHeight: 1.5,
    "@media (min-width: 48rem)": {
      flexDirection: "row",
    },
  },
  link: {
    width: "100%",
    display: "flex",
    gap: "4px",
    borderRadius: "8px",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--timvir-border-color)",
    padding: "16px",
    color: "inherit",
    textDecoration: "none",
    minWidth: 0,
    ":hover": {
      backgroundColor: "var(--timvir-secondary-background-color)",
    },
  },
  prev: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-end",
    textAlign: "left",
  },
  next: {
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "flex-start",
    textAlign: "right",
  },
  label: {
    fontWeight: 500,
    overflow: "hidden",
    textOverflow: "ellipsis",
    maxWidth: "100%",
  },
  context: {
    color: "var(--timvir-secondary-text-color)",
    display: "flex",
    alignItems: "center",
    marginInline: "-0.2em",
  },
  icon: {
    height: "1.2em",
    width: "1.2em",
  },
});
