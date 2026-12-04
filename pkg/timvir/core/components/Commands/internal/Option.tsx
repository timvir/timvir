"use client";

import * as stylex from "@stylexjs/stylex";
import type * as React from "react";
import { useContext } from "timvir/context";
import type { SearchResult, SearchResultType } from "timvir/search";
import * as Icons from "../../../../icons";
import { similarity, words } from "../../../../search/internal";

export interface OptionProps {
  id: string;
  result: SearchResult;
  type?: SearchResultType;
  breadcrumb: string[];
  tokens: string[];
  selected: boolean;
  onMouseMove: () => void;
  onClick: () => void;
}

export function Option(props: OptionProps) {
  const { id, result, type, breadcrumb, tokens, selected, onMouseMove, onClick } = props;

  const { navigation } = useContext();

  /*
   * Client-side routers change the URL with the History API, and browsers only apply
   * text fragments on a document navigation. So results that carry one use a plain
   * anchor, at the cost of a full page load.
   */
  const Link = result.textFragment ? "a" : navigation.Link;

  return (
    <Link
      id={id}
      href={href(result)}
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      onMouseMove={onMouseMove}
      onClick={onClick}
      {...stylex.props(styles.option, selected && styles.optionSelected)}
    >
      <span {...stylex.props(styles.optionIcon)}>{type?.icon ?? <Icons.ChevronsRight width={16} height={16} />}</span>
      <span {...stylex.props(styles.optionText)}>
        <span {...stylex.props(styles.optionTitle)}>{highlight(result.title, tokens)}</span>
        {breadcrumb.length > 0 && <span {...stylex.props(styles.optionMeta)}>{breadcrumb.join(" › ")}</span>}
        {result.snippet && <span {...stylex.props(styles.optionSnippet)}>{highlight(result.snippet, tokens)}</span>}
      </span>
      <span {...stylex.props(styles.optionType)}>{type?.label ?? result.type}</span>
    </Link>
  );
}

function href(result: SearchResult): string {
  let fragment = result.anchor ?? "";
  if (result.textFragment) {
    fragment += `:~:text=${encodeURIComponent(result.textFragment).replaceAll("-", "%2D")}`;
  }

  return fragment ? `${result.path}#${fragment}` : result.path;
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
    alignItems: "flex-start",
    gap: 12,
    paddingBlock: 8,
    paddingInline: 8,
    borderRadius: 8,
    color: "inherit",
    textDecoration: "none",
    cursor: "pointer",
    scrollMarginBlock: 8,
  },
  optionSelected: {
    backgroundColor: "var(--timvir-sidebar-highlight-color)",
  },
  optionIcon: {
    display: "flex",
    flexShrink: 0,
    width: 16,
    height: 22,
    alignItems: "center",
    color: "var(--timvir-secondary-text-color)",
  },
  optionText: {
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    minWidth: 0,
  },
  optionTitle: {
    fontSize: 15,
    lineHeight: "22px",
    fontWeight: 500,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  optionMeta: {
    fontSize: 12,
    lineHeight: "18px",
    color: "var(--timvir-secondary-text-color)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  optionSnippet: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: "19px",
    color: "var(--timvir-secondary-text-color)",
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 2,
    overflow: "hidden",
  },
  optionType: {
    flexShrink: 0,
    fontSize: 12,
    lineHeight: "22px",
    color: "var(--timvir-secondary-text-color)",
  },
  mark: {
    backgroundColor: "var(--timvir-highlight-background-color)",
    color: "inherit",
    borderRadius: 2,
  },
});
