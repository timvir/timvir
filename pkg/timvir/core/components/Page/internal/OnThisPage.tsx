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
 * the table of contents.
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

  const railRef = React.useRef<HTMLDivElement>(null);
  const stickyRef = React.useRef<HTMLElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  const wide = React.useSyncExternalStore(subscribeWide, getWide, () => false);
  const [hidden, setHidden] = React.useState(true);
  const [activeId, setActiveId] = React.useState<string>();

  React.useEffect(() => {
    const article = articleRef.current;
    const rail = railRef.current;
    const sticky = stickyRef.current;
    const list = listRef.current;
    if (!wide || !article || !rail || !sticky || !list) {
      return;
    }

    const candidates = new Set<Element>();
    let frame = 0;

    const update = () => {
      frame = 0;

      /*
       * The list's 'scrollHeight' is its full height even while it is collapsed, so hiding
       * the table of contents does not change the area that is checked for overlap.
       */
      const top = sticky.getBoundingClientRect().top;
      const bottom = top + list.scrollHeight;

      let nextHidden = false;
      for (const element of candidates) {
        const rect = element.getBoundingClientRect();
        if (rect.top < bottom && rect.bottom > top) {
          nextHidden = true;
          break;
        }
      }
      setHidden(nextHidden);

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
     * the table of contents. Whether they also overlap vertically is decided in 'update',
     * because the vertical position of the table of contents changes while it is not yet
     * stuck (e.g. below a cover image).
     */
    let intersectionObserver: IntersectionObserver | undefined;
    const observeChildren = () => {
      intersectionObserver?.disconnect();
      candidates.clear();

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

  return (
    <div ref={railRef} {...stylex.props(styles.rail, styles.start(start))}>
      <nav
        ref={stickyRef}
        aria-label="On this page"
        {...stylex.props(styles.sticky, hidden && styles.hiddenSticky)}
        inert={hidden}
      >
        <ul ref={listRef} {...stylex.props(styles.list)}>
          {headings.map((heading) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={heading.id === activeId ? "location" : undefined}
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
    display: "none",

    "@media (min-width: 91rem)": {
      display: "block",
      position: "absolute",
      gridColumn: "rc / rex",
      bottom: 0,
      left: 80,
      width: 250,
    },
  },
  start: (start: number) => ({
    top: start,
  }),
  sticky: {
    position: "sticky",
    top: 24,
    display: "grid",
    gridTemplateRows: "1fr",
    maxHeight: "calc(100vh - 48px)",
    overflowY: "auto",
    opacity: 1,
    transitionProperty: "grid-template-rows, opacity",
    transitionDuration: "0.25s",
    transitionTimingFunction: "ease",
  },
  hiddenSticky: {
    gridTemplateRows: "0fr",
    opacity: 0,
  },
  list: {
    minHeight: 0,
    overflow: "hidden",
    margin: 0,
    padding: 0,
    listStyle: "none",
    boxShadow: "inset 1px 0 0 var(--timvir-border-color)",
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
      left: 0,
      width: 2,
      borderRadius: 1,
      backgroundColor: "var(--timvir-text-color)",
    },
  },
});
