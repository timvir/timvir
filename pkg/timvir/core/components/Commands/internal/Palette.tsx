"use client";

import * as stylex from "@stylexjs/stylex";
import * as React from "react";
import { useContext } from "timvir/context";
import type { SearchProvider, SearchResult } from "timvir/search";
import * as Icons from "../../../../icons";
import { icons, words } from "../../../../search/internal";
import { typography } from "../../../styles";
import { Option } from "./Option";

const debounceDelay = 60;

/**
 * How long the results ignore the pointer after they are replaced, so that a click
 * meant for the previous results does not open a new one.
 */
const settleDelay = 150;

interface Response {
  query: string;
  status: "ok" | "error";
  results: SearchResult[];
}

const initialResponse: Response = { query: "", status: "ok", results: [] };

/**
 * The underlying DOM element which is rendered by this component.
 */
const Root = "div";

export interface PaletteProps {
  provider: SearchProvider;

  /**
   * Called when the user follows a result.
   */
  onNavigate: () => void;
}

export function Palette(props: PaletteProps) {
  const { provider, onNavigate } = props;

  const { navigation } = useContext();
  const pathname = navigation.usePathname();

  const id = React.useId();

  const [query, setQuery] = React.useState("");
  const [response, setResponse] = React.useState(initialResponse);
  const [settled, setSettled] = React.useState(true);
  const [active, setActive] = React.useState(0);
  const [outline] = React.useState(() => headingsOnPage(pathname));

  const trimmedQuery = query.trim();

  React.useEffect(() => {
    if (!trimmedQuery) {
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      provider.search(trimmedQuery, { signal: controller.signal }).then(
        ({ results }) => {
          if (!controller.signal.aborted) {
            setResponse({ query: trimmedQuery, status: "ok", results });
            setSettled(false);
            setActive(0);
          }
        },
        () => {
          if (!controller.signal.aborted) {
            setResponse({ query: trimmedQuery, status: "error", results: [] });
            setSettled(false);
          }
        },
      );
    }, debounceDelay);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [provider, trimmedQuery]);

  React.useEffect(() => {
    const timeout = setTimeout(() => setSettled(true), settleDelay);
    return () => clearTimeout(timeout);
  }, [response]);

  /*
   * Until the response for the current query arrives, the previous results stay
   * visible but inert.
   */
  const pending = trimmedQuery !== "" && response.query !== trimmedQuery;
  const items = response.query ? response.results : outline;
  const activeIndex = Math.min(active, items.length - 1);
  const label = trimmedQuery ? `Results for “${trimmedQuery}”` : "On this page";
  const optionId = (index: number) => `${id}-option-${index}`;

  React.useEffect(() => {
    if (activeIndex >= 0) {
      document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [id, activeIndex]);

  const tokens = words(response.query).map(({ term }) => term);

  function onKeyDown(ev: React.KeyboardEvent<HTMLInputElement>) {
    if (pending && (ev.key === "ArrowDown" || ev.key === "ArrowUp" || ev.key === "Enter")) {
      ev.preventDefault();
    } else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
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
            if (!ev.currentTarget.value.trim()) {
              setResponse(initialResponse);
            }
          }}
          onKeyDown={onKeyDown}
        />
      </div>

      <div {...stylex.props(styles.body)}>
        <div {...stylex.props(styles.sectionLabel)}>{label}</div>

        <div {...stylex.props(styles.results, pending && styles.pending, (pending || !settled) && styles.inert)}>
          <div id={`${id}-listbox`} role="listbox" aria-label={label} aria-busy={pending}>
            {items.map((result, index) => (
              <Option
                key={`${result.url}#${index}`}
                id={optionId(index)}
                result={result}
                tokens={tokens}
                selected={index === activeIndex}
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
              {!response.query
                ? "No headings on this page."
                : response.status === "error"
                  ? "Search is unavailable."
                  : "No results."}
            </div>
          )}
        </div>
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

function headingsOnPage(pathname: string): SearchResult[] {
  return [...document.querySelectorAll<HTMLHeadingElement>("h2[id], h3[id], h4[id]")].map((heading) => ({
    url: `${pathname}#${encodeURIComponent(heading.id)}`,
    context: [],
    text: heading.textContent ?? "",
    icon: icons.heading,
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
    gap: 10,
    flexShrink: 0,
    paddingInline: 20,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--timvir-border-color)",
  },
  promptIcon: {
    flexShrink: 0,
    width: 16,
    height: 16,
    color: "var(--timvir-secondary-text-color)",
  },
  input: {
    flexGrow: 1,
    minWidth: 0,
    height: 48,
    padding: 0,
    borderWidth: 0,
    outline: "none",
    backgroundColor: "transparent",
    color: "inherit",
    fontSize: 15,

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
  results: {
    transitionProperty: "opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "ease-out",
  },
  pending: {
    opacity: 0.5,
    /*
     * Fast responses replace the results before they fade, so they do not flicker.
     */
    transitionDelay: "100ms",
  },
  inert: {
    pointerEvents: "none",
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
