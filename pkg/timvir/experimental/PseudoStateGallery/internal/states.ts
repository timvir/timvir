const pseudoClasses = ["hover", "active", "focus", "focus-visible", "focus-within"] as const;

type PseudoClass = (typeof pseudoClasses)[number];

export type State = "default" | PseudoClass | readonly PseudoClass[];

export const stateClassPrefix = "timvir-pseudo-";

export const targetAttribute = "data-timvir-pseudo-state-target";

/*
 * A real :hover and :active match the element under the pointer and its
 * ancestors. :focus-within matches the focused element and its ancestors.
 * :focus and :focus-visible match only the focused element.
 */
const matchesAncestors: Record<PseudoClass, boolean> = {
  hover: true,
  active: true,
  focus: false,
  "focus-visible": false,
  "focus-within": true,
};

/*
 * Pseudo-classes that are always true when the key is: a focus-visible
 * element is also focused, and an element under a pressed pointer is also
 * hovered.
 */
const implied: Record<PseudoClass, readonly PseudoClass[]> = {
  hover: [],
  active: ["hover"],
  focus: ["focus-within"],
  "focus-visible": ["focus", "focus-within"],
  "focus-within": [],
};

/**
 * The class name of the element whose subtree is in the state, or undefined
 * for the default state.
 */
export function stateClassName(state: State): string | undefined {
  if (state === "default") {
    return undefined;
  }

  const set = new Set<PseudoClass>();
  for (const p of typeof state === "string" ? [state] : state) {
    set.add(p);
    for (const q of implied[p]) {
      set.add(q);
    }
  }

  return [...set].map((p) => `${stateClassPrefix}${p}`).join(" ");
}

const legacyPseudoElements = new Set(["before", "after", "first-line", "first-letter"]);

/**
 * The selector that stands in for the pseudo-class inside a `<PseudoStateGallery>` frame.
 *
 * Without a target, every element inside the frame matches. With a target,
 * only the target (and its ancestors, if the real pseudo-class would match
 * them too) matches. All branches have the specificity of one class, same as
 * the pseudo-class itself, so wrapping both in :is() keeps the specificity of
 * the original selector.
 *
 * :has() can't be nested in :has(). Inside :has() the target-aware branches
 * are left out.
 */
function substitute(name: PseudoClass, insideHas: boolean): string {
  const cls = `.${stateClassPrefix}${name}`;
  if (insideHas) {
    return `:is(:${name}, ${cls} *)`;
  }

  const target = `[${targetAttribute}]`;
  const targets = matchesAncestors[name] ? `${target}, :has(${target})` : target;
  return `:is(:${name}, ${cls}:where(:not(:has(${target}))) *, ${cls} :where(${targets}))`;
}

function isIdentChar(c: string): boolean {
  return /[-\w]/.test(c) || c.charCodeAt(0) >= 0x80;
}

/**
 * Replaces each user-action pseudo-class in the selector (list) with an
 * :is() that also matches inside a `<PseudoStateGallery>` frame. Returns undefined when
 * nothing needed to change.
 *
 * The scanner understands just enough of the selector grammar to find
 * pseudo-classes: escapes, strings, pseudo-elements and nesting of
 * functional pseudo-classes. Pseudo-classes after a pseudo-element
 * (`::-webkit-scrollbar-thumb:hover`, `::part(x):hover`) are left alone,
 * :is() isn't allowed in that position.
 */
export function rewriteSelector(selector: string): string | undefined {
  if (selector.includes(stateClassPrefix)) {
    return undefined;
  }

  let out = "";
  let changed = false;
  let afterPseudoElement = false;
  const functions: Array<{ name: string; pseudoElement: boolean; afterPseudoElement: boolean }> = [];

  let i = 0;
  while (i < selector.length) {
    const c = selector[i];

    if (c === "\\") {
      out += selector.slice(i, i + 2);
      i += 2;
      continue;
    }

    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < selector.length && selector[j] !== c) {
        j += selector[j] === "\\" ? 2 : 1;
      }
      out += selector.slice(i, j + 1);
      i = j + 1;
      continue;
    }

    if (c === ":") {
      const isPseudoElement = selector[i + 1] === ":";
      let j = i + (isPseudoElement ? 2 : 1);
      while (j < selector.length && (isIdentChar(selector[j]) || selector[j] === "\\")) {
        j += selector[j] === "\\" ? 2 : 1;
      }

      const ident = selector.slice(i + (isPseudoElement ? 2 : 1), j);
      const name = ident.toLowerCase();

      if (selector[j] === "(") {
        functions.push({ name, pseudoElement: isPseudoElement, afterPseudoElement });
        out += selector.slice(i, j + 1);
        i = j + 1;
        afterPseudoElement = false;
        continue;
      }

      if (isPseudoElement || legacyPseudoElements.has(name)) {
        afterPseudoElement = true;
      } else if (!afterPseudoElement && (pseudoClasses as readonly string[]).includes(name)) {
        out += substitute(
          name as PseudoClass,
          functions.some((f) => f.name === "has"),
        );
        changed = true;
        i = j;
        continue;
      }

      out += selector.slice(i, j);
      i = j;
      continue;
    }

    if (c === "(") {
      functions.push({ name: "", pseudoElement: false, afterPseudoElement });
      afterPseudoElement = false;
    } else if (c === ")") {
      const f = functions.pop();
      afterPseudoElement = f ? f.pseudoElement || f.afterPseudoElement : false;
    } else if (c === "," || c === " " || c === ">" || c === "+" || c === "~" || c === "\n" || c === "\t") {
      afterPseudoElement = false;
    }

    out += c;
    i++;
  }

  return changed ? out : undefined;
}
