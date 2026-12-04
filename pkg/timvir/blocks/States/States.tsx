"use client";

import * as stylex from "@stylexjs/stylex";
import * as React from "react";
import { useBlock } from "timvir/core";
import { layoutStyles } from "../../core/layout";
import { typography } from "../../core/styles";
import { cx } from "../../internal/cx";
import { type PseudoClass, stateClassPrefix } from "./internal/selector";
import { subscribe } from "./internal/stylesheets";

/**
 * The underlying DOM element which is rendered by this component.
 */
const Root = "div";

export type State = "default" | PseudoClass | readonly PseudoClass[];

interface Props extends React.ComponentPropsWithRef<typeof Root> {
  /**
   * The states in which the children are rendered, in order. Pass an array
   * to combine states, e.g. `["hover", "focus-visible"]`.
   *
   * @default ["default", "hover", "focus-visible", "active"]
   */
  states?: readonly State[];

  /**
   * How the states are arranged. `row` places them side by side with equal
   * space between them and at the edges, wrapping when they don't fit, which
   * suits small inline components such as buttons.
   * `column` stacks them and gives each the full width, which suits block
   * components.
   *
   * @default "row"
   */
  layout?: "row" | "column";
}

const defaultStates: readonly State[] = ["default", "hover", "focus-visible", "active"];

/*
 * Pseudo-classes that are always true when the key is: a focus-visible
 * element is also focused, and an element under a pressed pointer is also
 * hovered.
 */
const implied: Record<PseudoClass, readonly PseudoClass[]> = {
  hover: [],
  active: ["hover"],
  focus: ["focus-within"],
  "focus-visible": ["focus", "focus-within"],
  "focus-within": [],
};

function pseudoClassesOf(state: State): PseudoClass[] {
  if (state === "default") {
    return [];
  }

  const set = new Set<PseudoClass>();
  for (const p of typeof state === "string" ? [state] : state) {
    set.add(p);
    for (const q of implied[p]) {
      set.add(q);
    }
  }

  return [...set];
}

function labelOf(state: State): string {
  return typeof state === "string" ? state : state.join(" + ");
}

export function States(props: Props) {
  const block = useBlock(props);

  const { states = defaultStates, layout = "row", children, className, ...rest } = block.props;

  const [settled, setSettled] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const unsubscribe = subscribe(document);

    /*
     * Wait for transitions which the forced states started, so that
     * screenshots don't capture them half-way.
     */
    let cancelled = false;
    requestAnimationFrame(() => {
      const animations = rootRef.current?.getAnimations({ subtree: true }) ?? [];
      Promise.allSettled(animations.map((a) => a.finished)).then(() => {
        if (!cancelled) {
          setSettled(true);
        }
      });
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const rootStyleProps = stylex.props(layoutStyles.block, styles.root, styles[layout]);

  return (
    <Root
      data-timvir-b-states
      ref={rootRef}
      {...rest}
      {...rootStyleProps}
      className={cx(!settled && "timvir-unsettled", className, rootStyleProps.className)}
    >
      {states.map((state) => {
        const label = labelOf(state);
        return (
          <div key={label} data-timvir-b-states-item {...stylex.props(styles.item, layout === "row" && styles.rowItem)}>
            <div data-timvir-b-states-label {...stylex.props(typography.base, styles.label)}>
              {label}
            </div>
            <div
              data-timvir-b-states-frame
              className={cx(...pseudoClassesOf(state).map((p) => `${stateClassPrefix}${p}`)) || undefined}
            >
              {children}
            </div>
          </div>
        );
      })}
    </Root>
  );
}

const styles = stylex.create({
  /*
   * The bottom padding balances the label above the first frame, which
   * otherwise makes the space above the frames look larger than below.
   */
  root: {
    margin: 0,
    paddingBottom: 12,
  },

  row: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-evenly",
    gap: 24,
  },

  column: {
    display: "grid",
    rowGap: 24,
  },

  item: {
    display: "grid",
    rowGap: 8,
  },

  /*
   * Labels sit at the top, frames are centered in the remaining height, so
   * labels line up across a line even when the frames differ in height.
   */
  rowItem: {
    gridTemplateRows: "auto 1fr",
    justifyItems: "center",
    alignItems: "center",
  },

  label: {
    fontSize: "0.75rem",
    lineHeight: 1.2,
    color: "var(--timvir-secondary-text-color)",
  },
});
