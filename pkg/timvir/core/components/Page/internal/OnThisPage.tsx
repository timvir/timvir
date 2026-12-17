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

  const wide = React.useSyncExternalStore(subscribeWide, getWide, () => false);
  const [mask, setMask] = React.useState<string>();
  const [activeId, setActiveId] = React.useState<string>();

  React.useEffect(() => {
    const article = articleRef.current;
    const rail = railRef.current;
    const sticky = stickyRef.current;
    if (!wide || !article || !rail || !sticky) {
      return;
    }

    const candidates = new Set<Element>();
    let frame = 0;

    const update = () => {
      frame = 0;

      const { top, bottom } = sticky.getBoundingClientRect();
      const covered: Array<[number, number]> = [];
      for (const element of candidates) {
        /*
         * Empty elements, such as the spacer that '<Viewport>' places below itself, draw
         * nothing that the table of contents could collide with.
         */
        if (!element.hasChildNodes()) {
          continue;
        }

        const rect = element.getBoundingClientRect();
        if (rect.top < bottom && rect.bottom > top) {
          covered.push([rect.top - top, rect.bottom - top]);
        }
      }
      setMask(coverMask(covered));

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
        {...stylex.props(styles.sticky, mask !== undefined && styles.mask(mask))}
      >
        <ul {...stylex.props(styles.list)}>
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

const fade = 32;

/**
 * Returns a mask that hides the given vertical ranges (in pixels from the top of the masked
 * element), with a gradient of 'fade' pixels above and below each range.
 */
function coverMask(covered: Array<[number, number]>): string | undefined {
  if (covered.length === 0) {
    return undefined;
  }

  /*
   * Ranges whose fades would overlap are merged, because gradient stops that are out of
   * order are clamped by the browser, which shows up as stray bands in the mask.
   */
  const merged: Array<[number, number]> = [];
  for (const [top, bottom] of [...covered].sort(([a], [b]) => a - b)) {
    const last = merged.at(-1);
    if (last && top - fade <= last[1] + fade) {
      last[1] = Math.max(last[1], bottom);
    } else {
      merged.push([top, bottom]);
    }
  }

  const stops = merged.flatMap(([top, bottom]) => [
    `black ${top - fade}px`,
    `transparent ${top}px`,
    `transparent ${bottom}px`,
    `black ${bottom + fade}px`,
  ]);

  return `linear-gradient(to bottom, black 0px, ${stops.join(", ")})`;
}

const styles = stylex.create({
  rail: {
    display: "none",

    "@media (min-width: 91rem)": {
      display: "block",
      position: "absolute",
      gridColumn: "rc / rex",
      zIndex: -1,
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
    maxHeight: "calc(100vh - 48px)",
    overflowY: "auto",
  },
  mask: (maskImage: string) => ({
    maskImage,
  }),
  list: {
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
