"use client";

import * as stylex from "@stylexjs/stylex";
import * as React from "react";
import { typography } from "../../core/styles";
import { cx } from "../../internal/cx";
import { type State, stateClassName } from "./internal/states";
import { subscribe } from "./internal/stylesheets";

/**
 * The underlying DOM element which is rendered by this component.
 */
const Root = "div";

interface Props extends React.ComponentPropsWithoutRef<typeof Root> {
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

export function PseudoStateGallery(props: Props) {
  const { states = defaultStates, layout = "row", children, className, ...rest } = props;

  const [settled, setSettled] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const unsubscribe = subscribe(document);

    /*
     * Wait for transitions which the forced states started, so that
     * screenshots don't capture them half-way. Paused and infinite
     * animations never finish and are not waited for.
     */
    let cancelled = false;
    requestAnimationFrame(() => {
      const animations = (rootRef.current?.getAnimations({ subtree: true }) ?? []).filter(
        (a) => a.playState === "running" && a.effect?.getComputedTiming().endTime !== Infinity,
      );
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

  const rootStyleProps = stylex.props(styles.root, styles[layout]);

  return (
    <Root
      ref={rootRef}
      {...rest}
      {...rootStyleProps}
      className={cx(!settled && "timvir-unsettled", className, rootStyleProps.className)}
    >
      {states.map((state, index) => (
        <div key={index} {...stylex.props(styles.item, layout === "row" && styles.rowItem)}>
          <div {...stylex.props(typography.base, styles.label)}>
            {typeof state === "string" ? state : state.join(" + ")}
          </div>
          <div className={stateClassName(state)}>{children}</div>
        </div>
      ))}
    </Root>
  );
}

const styles = stylex.create({
  /*
   * The bottom padding balances the label above the first frame, which
   * otherwise makes the space above the frames look larger than below.
   */
  root: {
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
