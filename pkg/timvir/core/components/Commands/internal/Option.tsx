"use client";

import * as stylex from "@stylexjs/stylex";
import * as React from "react";
import { useContext } from "timvir/context";
import type { SearchResult } from "timvir/search";

export interface OptionProps {
  id: string;
  result: SearchResult;
  selected: boolean;

  onMouseMove: () => void;
  onClick: (ev: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function Option(props: OptionProps) {
  const { id, result, selected, onMouseMove, onClick } = props;

  const { navigation } = useContext();

  /*
   * Client-side routers change the URL with the History API, and browsers only apply
   * text fragments on a document navigation. So results that carry one use a plain
   * anchor, at the cost of a full page load.
   */
  const target = new URL(result.url, window.location.href);
  const Link = target.origin === window.location.origin && !target.hash.includes(":~:") ? navigation.Link : "a";

  return (
    <Link
      id={id}
      href={result.url}
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      onMouseMove={onMouseMove}
      onClick={onClick}
      {...stylex.props(styles.option, selected && styles.selected)}
    >
      <span {...stylex.props(styles.icon)}>{result.icon}</span>
      <span {...stylex.props(styles.line)}>
        {result.context.length > 0 && (
          <span {...stylex.props(styles.context)}>
            {result.context.map((label, index) => (
              <React.Fragment key={index}>
                <span {...stylex.props(styles.label)}>{label}</span>
                <span aria-hidden {...stylex.props(styles.separator)}>
                  ›
                </span>
              </React.Fragment>
            ))}
          </span>
        )}
        <span {...stylex.props(styles.text)}>{result.text}</span>
      </span>
    </Link>
  );
}

const styles = stylex.create({
  option: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    paddingBlock: 9,
    paddingInline: 12,
    borderRadius: 8,
    color: "inherit",
    textDecoration: "none",
    fontSize: 14,
    lineHeight: "22px",
    whiteSpace: "nowrap",
    cursor: "pointer",
    scrollMarginBlock: 8,
  },
  selected: {
    backgroundColor: "var(--timvir-sidebar-highlight-color)",
  },
  icon: {
    display: "flex",
    flexShrink: 0,
    minWidth: 16,
    color: "var(--timvir-secondary-text-color)",
  },
  line: {
    display: "flex",
    flexGrow: 1,
    minWidth: 0,
  },
  context: {
    display: "flex",
    flexShrink: 0,
    maxWidth: "50%",
    overflow: "hidden",
    color: "var(--timvir-secondary-text-color)",
  },
  label: {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  separator: {
    flexShrink: 0,
    paddingInline: 6,
  },
  text: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
});
