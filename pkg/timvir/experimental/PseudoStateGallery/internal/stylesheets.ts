import { rewriteSelector, stateClassPrefix, targetAttribute } from "./states";

interface Stats {
  rules: number;
  rewritten: number;
  rejected: number;
  unreadable: string[];
  duration: number;
}

/**
 * Rewrites the selectors of all style rules in place. Running it again is
 * cheap: rewritten selectors contain the state class prefix and are skipped.
 *
 * Rules are rewritten in place (instead of inserting a copy after each rule)
 * so that :not(:hover) works too, and so that rule indices don't shift under
 * CSS-in-JS libraries that track them (styled-components, Emotion).
 */
function rewriteStyleSheets(document: Document): Stats {
  const start = performance.now();
  const stats: Stats = { rules: 0, rewritten: 0, rejected: 0, unreadable: [], duration: 0 };

  const sheets = [...document.styleSheets, ...(document.adoptedStyleSheets ?? [])];
  for (const sheet of sheets) {
    visitSheet(sheet, stats);
  }

  stats.duration = performance.now() - start;
  return stats;
}

function visitSheet(sheet: CSSStyleSheet, stats: Stats) {
  let rules: CSSRuleList;
  try {
    rules = sheet.cssRules;
  } catch {
    /*
     * Cross-origin stylesheet loaded without CORS. A <link> that is still
     * loading also throws in some browsers; the load listener picks it up.
     */
    stats.unreadable.push(sheet.href ?? "(inline)");
    return;
  }

  /*
   * Skip sheets whose top-level rule count hasn't changed since the last
   * visit. Misses rules inserted into a nested group (@media etc.) of an
   * already visited sheet.
   */
  if (visited.get(sheet) === rules.length) {
    return;
  }

  visitRules(rules, stats);
  visited.set(sheet, rules.length);
}

const visited = new WeakMap<CSSStyleSheet, number>();

function visitRules(rules: CSSRuleList, stats: Stats) {
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];

    if (rule instanceof CSSStyleRule) {
      stats.rules++;

      const selector = rewriteSelector(rule.selectorText);
      if (selector !== undefined) {
        rule.selectorText = selector;

        /*
         * The CSSOM silently ignores selectors it can't parse.
         */
        if (rule.selectorText.includes(stateClassPrefix)) {
          stats.rewritten++;
        } else {
          stats.rejected++;
        }
      }
    }

    if (rule instanceof CSSImportRule) {
      if (rule.styleSheet) {
        visitSheet(rule.styleSheet, stats);
      }
    } else if ("cssRules" in rule && !(rule instanceof CSSKeyframesRule)) {
      /*
       * @media, @supports, @layer, @container, @scope, @starting-style and
       * nested style rules.
       */
      visitRules((rule as CSSGroupingRule).cssRules, stats);
    }
  }
}

/*
 * Browsers draw the default focus ring from the user agent stylesheet, which
 * isn't in document.styleSheets and can't be rewritten. This rule emulates it
 * with zero specificity, in a layer that the style element (prepended to
 * <head>) declares before any of the page's layers, so any outline the page
 * sets wins, as it would over the user agent stylesheet. Unlayered, the rule
 * would override outlines set inside layers (StyleX, Tailwind).
 */
const focusRingCSS = (() => {
  const focusable = `:is(a[href], button, input, select, textarea, summary, [tabindex])`;
  const cls = `.${stateClassPrefix}focus-visible`;
  const target = `[${targetAttribute}]`;
  const selector = `:where(${cls} ${target}${focusable}, ${cls}:not(:has(${target})) > ${focusable})`;
  return `@layer timvir-pseudo-state-gallery {
${selector} { outline: auto 1px -webkit-focus-ring-color; }
@supports not (color: -webkit-focus-ring-color) { ${selector} { outline: auto 1px; } }
}`;
})();

let subscribers = 0;
let teardown: undefined | (() => void);

/**
 * Keeps the page's stylesheets rewritten while at least one subscriber is
 * active. Returns the unsubscribe function.
 */
export function subscribe(document: Document): () => void {
  subscribers++;

  if (subscribers === 1) {
    teardown = start(document);
  } else {
    run(document);
  }

  return () => {
    subscribers--;
    if (subscribers === 0) {
      teardown?.();
      teardown = undefined;
    }
  };
}

function run(document: Document) {
  rewriteStyleSheets(document);
}

function start(document: Document) {
  let style = document.querySelector<HTMLStyleElement>("style[data-timvir-pseudo-state-gallery-style]");
  if (!style) {
    style = document.createElement("style");
    style.dataset.timvirPseudoStateGalleryStyle = "";
    style.textContent = focusRingCSS;
    document.head.prepend(style);
  }

  run(document);

  /*
   * New <style> and <link> elements, and text changes in existing <style>
   * elements (which replace the sheet). Coalesced to one run per frame.
   */
  let frame = 0;
  const schedule = () => {
    if (frame === 0) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        run(document);
      });
    }
  };

  const observer = new MutationObserver(schedule);
  observer.observe(document.head, { childList: true, subtree: true, characterData: true });
  observer.observe(document.body, { childList: true, subtree: true });

  /*
   * A <link> has no rules until it has loaded. Load events don't bubble,
   * but they can be captured.
   */
  const onLoad = (ev: Event) => {
    if (ev.target instanceof HTMLLinkElement) {
      schedule();
    }
  };
  document.addEventListener("load", onLoad, true);

  return () => {
    observer.disconnect();
    document.removeEventListener("load", onLoad, true);
    cancelAnimationFrame(frame);
  };
}
