"use client";

import * as stylex from "@stylexjs/stylex";
import * as React from "react";
import { useContext } from "timvir/context";
import type { SearchProvider, SearchResultItem, SearchResultType } from "timvir/search";
import * as Icons from "../../../../icons";
import { words } from "../../../../search/internal";
import { typography } from "../../../styles";
import type { Node } from "../../Page/types";
import { Option } from "./Option";

const builtinTypes: Record<string, SearchResultType> = {
  page: { label: "Page", icon: <Icons.FileText width={16} height={16} /> },
  heading: { label: "Heading", icon: <Icons.Hash width={16} height={16} /> },
  code: { label: "Code", icon: <Icons.Code width={16} height={16} /> },
  exhibit: { label: "Exhibit", icon: <Icons.Image width={16} height={16} /> },
  viewport: { label: "Viewport", icon: <Icons.Monitor width={16} height={16} /> },
};

const debounceDelay = 60;

/**
 * The underlying DOM element which is rendered by this component.
 */
const Root = "div";

export interface PaletteProps {
  provider: SearchProvider;
  types?: Record<string, SearchResultType>;

  /**
   * Called when the user follows a result.
   */
  onNavigate: () => void;
}

export function Palette(props: PaletteProps) {
  const { provider, types, onNavigate } = props;

  const { navigation, toc } = useContext();
  const pathname = navigation.usePathname();

  const id = React.useId();

  const [query, setQuery] = React.useState("");
  const [search, setSearch] = React.useState({
    status: "idle" as "idle" | "loading" | "error",
    query: "",
    results: [] as SearchResultItem[],
  });
  const [active, setActive] = React.useState(0);
  const [outline] = React.useState(() => headingsOnPage(pathname));

  const trimmedQuery = query.trim();

  React.useEffect(() => {
    if (!trimmedQuery) {
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      setSearch((search) => ({ ...search, status: "loading" }));
      provider.search(trimmedQuery, { signal: controller.signal }).then(
        ({ results }) => {
          if (!controller.signal.aborted) {
            setSearch({ status: "idle", query: trimmedQuery, results });
            setActive(0);
          }
        },
        () => {
          if (!controller.signal.aborted) {
            setSearch({ status: "error", query: trimmedQuery, results: [] });
          }
        },
      );
    }, debounceDelay);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [provider, trimmedQuery]);

  const items = trimmedQuery ? search.results : outline;
  const activeIndex = Math.min(active, items.length - 1);
  const optionId = (index: number) => `${id}-option-${index}`;

  React.useEffect(() => {
    if (activeIndex >= 0) {
      document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [id, activeIndex]);

  const tokens = words(trimmedQuery).map(({ term }) => term);

  function onKeyDown(ev: React.KeyboardEvent<HTMLInputElement>) {
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      if (items.length > 0) {
        const step = ev.key === "ArrowDown" ? 1 : -1;
        setActive((activeIndex + step + items.length) % items.length);
      }
    } else if (ev.key === "Enter" && !ev.nativeEvent.isComposing) {
      ev.preventDefault();
      const option = document.getElementById(optionId(activeIndex));
      if (option instanceof HTMLAnchorElement) {
        if (ev.metaKey || ev.ctrlKey) {
          window.open(option.href, "_blank", "noopener");
        } else {
          option.click();
        }
      }
    }
  }

  return (
    <Root {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.prompt)}>
        <Icons.Search {...stylex.props(styles.promptIcon)} />
        <input
          {...stylex.props(typography.base, styles.input)}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-listbox`}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder="Search documentation…"
          value={query}
          onChange={(ev) => {
            setQuery(ev.currentTarget.value);
          }}
          onKeyDown={onKeyDown}
        />
      </div>

      <div {...stylex.props(styles.body)}>
        <div {...stylex.props(styles.sectionLabel)}>{trimmedQuery ? "Results" : "On this page"}</div>

        <div id={`${id}-listbox`} role="listbox" aria-label={trimmedQuery ? "Results" : "On this page"}>
          {items.map((result, index) => (
            <Option
              key={`${result.url}#${index}`}
              id={optionId(index)}
              result={result}
              type={types?.[result.type] ?? builtinTypes[result.type]}
              breadcrumb={breadcrumb(toc, result.url)}
              tokens={tokens}
              selected={index === activeIndex}
              divider={index > 0 && index !== activeIndex && index - 1 !== activeIndex}
              onMouseMove={() => {
                if (index !== activeIndex) {
                  setActive(index);
                }
              }}
              onClick={onNavigate}
            />
          ))}
        </div>

        {items.length === 0 && (
          <div {...stylex.props(styles.empty)}>
            {!trimmedQuery
              ? "No headings on this page."
              : search.status === "error"
                ? "Search is unavailable."
                : search.status === "loading" || search.query !== trimmedQuery
                  ? "Searching…"
                  : `No results for “${trimmedQuery}”.`}
          </div>
        )}
      </div>

      <div {...stylex.props(styles.footer)}>
        <span>
          <kbd {...stylex.props(styles.kbd)}>↑</kbd>
          <kbd {...stylex.props(styles.kbd)}>↓</kbd> to navigate
        </span>
        <span>
          <kbd {...stylex.props(styles.kbd)}>↵</kbd> to open
        </span>
        <span>
          <kbd {...stylex.props(styles.kbd)}>esc</kbd> to close
        </span>
      </div>
    </Root>
  );
}

function breadcrumb(toc: readonly Node[], url: string): string[] {
  const target = new URL(url, window.location.href);
  return target.origin === window.location.origin ? trail(toc, target.pathname) : [];
}

function trail(toc: readonly Node[], path: string): string[] {
  for (const node of toc) {
    if (node.path === path) {
      return [node.label];
    }

    const rest = trail(node.children ?? [], path);
    if (rest.length > 0) {
      return [node.label, ...rest];
    }
  }

  return [];
}

function headingsOnPage(pathname: string): SearchResultItem[] {
  return [...document.querySelectorAll<HTMLHeadingElement>("h2[id], h3[id], h4[id]")].map((heading) => ({
    type: "heading",
    title: heading.textContent ?? "",
    url: `${pathname}#${encodeURIComponent(heading.id)}`,
  }));
}

const styles = stylex.create({
  root: {
    display: "flex",
    flexDirection: "column",
    maxHeight: "min(560px, calc(100vh - 32px))",
  },
  prompt: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    flexShrink: 0,
    paddingInline: 16,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--timvir-border-color)",
  },
  promptIcon: {
    flexShrink: 0,
    width: 18,
    height: 18,
    color: "var(--timvir-secondary-text-color)",
  },
  input: {
    flexGrow: 1,
    minWidth: 0,
    height: 56,
    padding: 0,
    borderWidth: 0,
    outline: "none",
    backgroundColor: "transparent",
    color: "inherit",
    fontSize: 17,

    "::placeholder": {
      color: "var(--timvir-secondary-text-color)",
    },
  },
  body: {
    flexGrow: 1,
    overflowY: "auto",
    overscrollBehavior: "contain",
    padding: 8,
  },
  sectionLabel: {
    paddingInline: 8,
    paddingTop: 4,
    paddingBottom: 6,
    fontSize: 12,
    fontWeight: 500,
    color: "var(--timvir-secondary-text-color)",
  },
  empty: {
    paddingBlock: 24,
    textAlign: "center",
    fontSize: 14,
    color: "var(--timvir-secondary-text-color)",
  },
  footer: {
    display: "flex",
    gap: 16,
    flexShrink: 0,
    paddingBlock: 10,
    paddingInline: 16,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "var(--timvir-border-color)",
    fontSize: 12,
    color: "var(--timvir-secondary-text-color)",
  },
  kbd: {
    display: "inline-block",
    minWidth: 18,
    marginRight: 4,
    paddingInline: 4,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--timvir-border-color)",
    borderRadius: 4,
    fontFamily: "inherit",
    fontSize: 11,
    lineHeight: "16px",
    textAlign: "center",
  },
});
