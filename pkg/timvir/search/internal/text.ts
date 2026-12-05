function normalize(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/**
 * The words of the text, with their position in the original string.
 */
export function words(s: string): Array<{ word: string; term: string; start: number; end: number }> {
  return [...s.matchAll(/[\p{L}\p{N}]+/gu)].map((match) => ({
    word: match[0],
    term: normalize(match[0]),
    start: match.index,
    end: match.index + match[0].length,
  }));
}

/**
 * How well the query token matches the term, between 0 (no match) and 1 (exact match).
 * Prefix matches cover the word the user is still typing, edit distance covers typos.
 */
export function similarity(token: string, term: string): number {
  if (token === term) {
    return 1;
  }

  if (token.length >= 2 && term.startsWith(token)) {
    return 0.5 + 0.4 * (token.length / term.length);
  }

  if (token.length < 4) {
    return 0;
  }

  const maxEdits = token.length >= 8 ? 2 : 1;

  if (Math.abs(term.length - token.length) <= maxEdits) {
    const d = distance(token, term, maxEdits);
    if (d <= maxEdits) {
      return 0.4 / d;
    }
  }

  if (term.length > token.length) {
    const d = distance(token, term.slice(0, token.length), maxEdits);
    if (d <= maxEdits) {
      return 0.3 / d;
    }
  }

  return 0;
}

/**
 * Optimal string alignment distance (Levenshtein plus transpositions of adjacent
 * characters). Returns `max + 1` as soon as the distance is known to exceed `max`.
 */
function distance(a: string, b: string, max: number): number {
  let previous2: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);

  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    let rowMin = i;

    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, previous2[j - 2] + 1);
      }

      current[j] = value;
      rowMin = Math.min(rowMin, value);
    }

    if (rowMin > max) {
      return max + 1;
    }

    previous2 = previous;
    previous = current;
  }

  return previous[b.length];
}
