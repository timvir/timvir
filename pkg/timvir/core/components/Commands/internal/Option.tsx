"use client";

import * as stylex from "@stylexjs/stylex";
import * as React from "react";
import { useContext } from "timvir/context";
import type { SearchResultItem, SearchResultType } from "timvir/search";
import * as Icons from "../../../../icons";
import { similarity, words } from "../../../../search/internal";

export interface OptionProps {
  id: string;
  result: SearchResultItem;
  type?: SearchResultType;
  tokens: string[];
  selected: boolean;

  onMouseMove: () => void;
  onClick: () => void;
}

export function Option(props: OptionProps) {
  const { id, result, type, tokens, selected, onMouseMove, onClick } = props;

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
      <span role="img" aria-label={type?.label ?? result.type} {...stylex.props(styles.icon)}>
        {type?.icon ?? <Icons.ChevronsRight width={16} height={16} />}
      </span>
      <span {...stylex.props(styles.line)}>
        {result.context.length > 0 && (
          <span {...stylex.props(styles.context)}>
            {result.context.map((label, index) => (
              <React.Fragment key={index}>
                <span {...stylex.props(styles.label)}>{highlight(label, tokens)}</span>
                <span aria-hidden {...stylex.props(styles.separator)}>
                  ›
                </span>
              </React.Fragment>
            ))}
          </span>
        )}
        <span {...stylex.props(styles.text)}>{highlight(result.text, tokens)}</span>
      </span>
    </Link>
  );
}

function highlight(text: string, tokens: string[]): React.ReactNode {
  if (tokens.length === 0) {
    return text;
  }

  const nodes: React.ReactNode[] = [];
  let offset = 0;
  for (const { term, start, end } of words(text)) {
    if (tokens.some((token) => similarity(token, term) > 0)) {
      nodes.push(
        text.slice(offset, start),
        <mark key={start} {...stylex.props(styles.mark)}>
          {text.slice(start, end)}
        </mark>,
      );
      offset = end;
    }
  }
  nodes.push(text.slice(offset));

  return nodes;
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
  mark: {
    backgroundColor: "transparent",
    color: "var(--timvir-text-color)",
    fontWeight: 600,
  },
});
