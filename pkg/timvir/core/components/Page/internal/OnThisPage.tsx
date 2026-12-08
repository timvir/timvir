"use client";

import * as stylex from "@stylexjs/stylex";
import * as React from "react";

export interface Heading {
  id: string;
  level: 2 | 3;
  text: string;
}

/**
 * Must match the breakpoint at which `layoutStyles.gridWithAside` reserves the space for
 * the expanded table of contents.
 */
const wideQuery = "(min-width: 91rem)";

export interface OnThisPageProps {
  /**
   * The grid element whose direct children are the blocks of the page.
   */
  articleRef: React.RefObject<HTMLElement | null>;

  headings: readonly Heading[];

  /**
   * Distance in pixels from the top of the article at which the table of contents starts.
   */
  start: number;
}

export function OnThisPage(props: OnThisPageProps) {
  const { articleRef, headings, start } = props;

  const panelId = React.useId();
  const railRef = React.useRef<HTMLDivElement>(null);
  const stickyRef = React.useRef<HTMLElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  const wide = React.useSyncExternalStore(subscribeWide, getWide, () => false);
  const [obscuring, setObscuring] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [activeId, setActiveId] = React.useState<string>();

  const collapsed = !wide || obscuring;

  React.useEffect(() => {
    const article = articleRef.current;
    const rail = railRef.current;
    const sticky = stickyRef.current;
    const panel = panelRef.current;
    if (!article || !rail || !sticky || !panel) {
      return;
    }

    const candidates = new Set<Element>();
    let frame = 0;

    const update = () => {
      frame = 0;

      const top = sticky.getBoundingClientRect().top;
      const bottom = top + panel.offsetHeight;

      let nextObscuring = false;
      for (const element of candidates) {
        const rect = element.getBoundingClientRect();
        if (rect.top < bottom && rect.bottom > top) {
          nextObscuring = true;
          break;
        }
      }
      setObscuring(nextObscuring);

      const threshold = window.innerHeight / 4;
      let nextActiveId = headings[0]?.id;
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (element && element.getBoundingClientRect().top <= threshold) {
          nextActiveId = heading.id;
        }
      }
      setActiveId(nextActiveId);
    };

    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    /*
     * The observer only narrows the children down to those that reach horizontally into
     * the column of the table of contents. Whether they also overlap vertically is decided
     * in 'update', because the vertical position of the table of contents changes while it
     * is not yet stuck (e.g. below a cover image).
     */
    let intersectionObserver: IntersectionObserver | undefined;
    const observeChildren = () => {
      intersectionObserver?.disconnect();
      candidates.clear();

      if (!wide) {
        return;
      }

      const { left, right } = rail.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              candidates.add(entry.target);
            } else {
              candidates.delete(entry.target);
            }
          }
          schedule();
        },
        { rootMargin: `0px ${right - viewportWidth}px 0px ${-left}px` },
      );

      for (const child of article.children) {
        if (child !== rail) {
          intersectionObserver.observe(child);
        }
      }
    };

    const reset = () => {
      observeChildren();
      schedule();
    };

    reset();

    const mutationObserver = new MutationObserver(reset);
    mutationObserver.observe(article, { childList: true });

    window.addEventListener("resize", reset);
    window.addEventListener("scroll", schedule, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      intersectionObserver?.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("resize", reset);
      window.removeEventListener("scroll", schedule);
    };
  }, [articleRef, headings, wide]);

  if (headings.length === 0) {
    return null;
  }

  const panelVisible = !collapsed || open;

  return (
    <div ref={railRef} {...stylex.props(styles.rail, styles.start(start))}>
      <nav
        ref={stickyRef}
        aria-label="On this page"
        {...stylex.props(styles.sticky)}
        onPointerEnter={(ev) => {
          if (collapsed && ev.pointerType === "mouse") {
            setOpen(true);
          }
        }}
        onPointerLeave={(ev) => {
          if (ev.pointerType === "mouse") {
            setOpen(false);
          }
        }}
        onBlur={(ev) => {
          if (!ev.currentTarget.contains(ev.relatedTarget)) {
            setOpen(false);
          }
        }}
        onKeyDown={(ev) => {
          if (ev.key === "Escape" && open) {
            setOpen(false);
            buttonRef.current?.focus();
          }
        }}
      >
        {collapsed && (
          <button
            ref={buttonRef}
            type="button"
            aria-label="On this page"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen(!open)}
            {...stylex.props(styles.minimap)}
          >
            {headings.map((heading) => (
              <span
                key={heading.id}
                {...stylex.props(
                  styles.line,
                  heading.level === 3 && styles.nestedLine,
                  heading.id === activeId && styles.activeLine,
                )}
              />
            ))}
          </button>
        )}

        <div
          ref={panelRef}
          id={panelId}
          {...stylex.props(styles.panel, collapsed && styles.floating, !panelVisible && styles.hidden)}
        >
          <ul {...stylex.props(styles.list)}>
            {headings.map((heading) => (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  aria-current={heading.id === activeId ? "location" : undefined}
                  onClick={() => setOpen(false)}
                  {...stylex.props(
                    styles.link,
                    heading.level === 3 && styles.nestedLink,
                    heading.id === activeId && styles.activeLink,
                  )}
                >
                  {heading.text}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  );
}

function subscribeWide(callback: () => void) {
  const mediaQueryList = window.matchMedia(wideQuery);
  mediaQueryList.addEventListener("change", callback);
  return () => {
    mediaQueryList.removeEventListener("change", callback);
  };
}

function getWide() {
  return window.matchMedia(wideQuery).matches;
}

const styles = stylex.create({
  rail: {
    position: "absolute",
    bottom: 0,
    right: "var(--timvir-page-margin)",
    zIndex: 70,
    pointerEvents: "none",

    "@media (min-width: 91rem)": {
      gridColumn: "rc / rex",
      right: "auto",
      left: 80,
      width: 250,
    },
  },
  start: (start: number) => ({
    top: start,
  }),
  sticky: {
    position: "sticky",
    top: "calc(3rem + 16px)",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",

    "@media (min-width: 48rem)": {
      top: 24,
    },
  },
  minimap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 6,
    maxHeight: "50vh",
    overflow: "hidden",
    paddingTop: 10,
    paddingRight: 8,
    paddingBottom: 10,
    paddingLeft: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--timvir-border-color)",
    borderRadius: 6,
    backgroundColor: "var(--timvir-background-color)",
    cursor: "pointer",
    pointerEvents: "auto",
  },
  line: {
    display: "block",
    flexShrink: 0,
    width: 16,
    height: 2,
    borderRadius: 1,
    backgroundColor: "var(--timvir-secondary-text-color)",
    opacity: 0.5,
  },
  nestedLine: {
    width: 10,
  },
  activeLine: {
    backgroundColor: "var(--timvir-text-color)",
    opacity: 1,
  },
  panel: {
    width: 250,
    maxHeight: "calc(100vh - 48px)",
    overflowY: "auto",
    pointerEvents: "auto",
    transitionProperty: "opacity, visibility",
    transitionDuration: "0.15s",
  },
  floating: {
    position: "absolute",
    top: 0,
    right: "100%",
    paddingTop: 12,
    paddingRight: 12,
    paddingBottom: 12,
    paddingLeft: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--timvir-border-color)",
    borderRadius: 6,
    backgroundColor: "var(--timvir-background-color)",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
  },
  hidden: {
    visibility: "hidden",
    opacity: 0,
  },
  list: {
    margin: 0,
    padding: 0,
    listStyle: "none",
    borderLeftWidth: 1,
    borderLeftStyle: "solid",
    borderLeftColor: "var(--timvir-border-color)",
  },
  link: {
    position: "relative",
    display: "block",
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 14,
    fontSize: "0.875rem",
    lineHeight: 1.25,
    color: "var(--timvir-secondary-text-color)",
    textDecoration: "none",
    ":hover": {
      color: "var(--timvir-text-color)",
    },
  },
  nestedLink: {
    paddingLeft: 26,
  },
  activeLink: {
    color: "var(--timvir-text-color)",
    "::before": {
      content: '""',
      position: "absolute",
      top: 5,
      bottom: 5,
      left: -1.5,
      width: 2,
      borderRadius: 1,
      backgroundColor: "var(--timvir-text-color)",
    },
  },
});
