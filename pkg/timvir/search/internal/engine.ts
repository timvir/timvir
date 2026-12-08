import type { SearchResult } from "../types";
import { icons } from "./icons";
import { similarity, words } from "./text";
import type { SearchDocument } from "./types";

const fieldWeight = {
  title: 4,
  text: 1,
};

const maxTextWeight = 3;

const typeBoost: Record<string, number> = {
  page: 1.3,
  heading: 1.1,
};

const maxResults = 20;

const snippetLength = 160;

const fragmentWords = 4;

export function createEngine(documents: readonly SearchDocument[]) {
  const postings = new Map<string, Map<number, number>>();

  documents.forEach((document, index) => {
    const weights = new Map<string, number>();

    for (const { term } of words(document.title)) {
      weights.set(term, Math.max(weights.get(term) ?? 0, fieldWeight.title));
    }

    const textWeights = new Map<string, number>();
    for (const paragraph of document.text ?? []) {
      for (const { term } of words(paragraph)) {
        textWeights.set(term, Math.min(maxTextWeight, (textWeights.get(term) ?? 0) + fieldWeight.text));
      }
    }
    for (const [term, weight] of textWeights) {
      weights.set(term, Math.max(weights.get(term) ?? 0, weight));
    }

    for (const [term, weight] of weights) {
      let docs = postings.get(term);
      if (!docs) {
        docs = new Map();
        postings.set(term, docs);
      }
      docs.set(index, weight);
    }
  });

  function search(query: string): SearchResult[] {
    const tokens = [...new Set(words(query).map(({ term }) => term))];
    if (tokens.length === 0) {
      return [];
    }

    const matchedTerms = new Set<string>();
    let scores: undefined | Map<number, number>;

    for (const token of tokens) {
      const tokenScores = new Map<number, number>();

      for (const [term, docs] of postings) {
        const factor = similarity(token, term);
        if (factor === 0) {
          continue;
        }

        matchedTerms.add(term);

        for (const [doc, weight] of docs) {
          tokenScores.set(doc, Math.max(tokenScores.get(doc) ?? 0, factor * weight));
        }
      }

      /*
       * Rarity is measured per query token, over all the terms it matched. Measured per
       * term, a rare variant (e.g. "exhibits") would outrank the exact match.
       */
      const idf = Math.log(1 + documents.length / Math.max(1, tokenScores.size));
      for (const [doc, score] of tokenScores) {
        tokenScores.set(doc, score * idf);
      }

      if (scores) {
        const intersection = new Map<number, number>();
        for (const [doc, score] of scores) {
          const tokenScore = tokenScores.get(doc);
          if (tokenScore !== undefined) {
            intersection.set(doc, score + tokenScore);
          }
        }
        scores = intersection;
      } else {
        scores = tokenScores;
      }
    }

    return [...(scores ?? [])]
      .map(([doc, score]) => ({ doc, score: score * (typeBoost[documents[doc].type] ?? 1) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, maxResults)
      .map(({ doc }) => toResult(documents[doc], tokens, matchedTerms));
  }

  return { search };
}

function toResult(document: SearchDocument, tokens: string[], matchedTerms: Set<string>): SearchResult {
  const { type, title, context, path, anchor } = document;

  const titleTerms = words(title).map(({ term }) => term);
  if (tokens.every((token) => titleTerms.some((term) => similarity(token, term) > 0))) {
    return { url: url(path, anchor, document.textFragment), context, text: title, icon: icons[type] };
  }

  for (const paragraph of document.text ?? []) {
    const ws = words(paragraph);
    const i = ws.findIndex(({ term }) => matchedTerms.has(term));
    if (i === -1) {
      continue;
    }

    const start = ws[Math.max(0, i - 5)].start;
    let end = paragraph.length;
    if (end - start > snippetLength) {
      const last = ws.findLast((w) => w.end - start <= snippetLength);
      end = last ? last.end : start + snippetLength;
    }

    return {
      url: url(path, anchor, paragraph.slice(ws[i].start, ws[Math.min(ws.length - 1, i + fragmentWords - 1)].end)),
      context: [...context, title],
      text: `${start > 0 ? "…" : ""}${paragraph.slice(start, end)}${end < paragraph.length ? "…" : ""}`,
      icon: icons[type],
    };
  }

  return { url: url(path, anchor), context, text: title, icon: icons[type] };
}

function url(path: string, anchor?: string, textFragment?: string): string {
  let fragment = anchor ? encodeURIComponent(anchor) : "";
  if (textFragment) {
    fragment += `:~:text=${encodeURIComponent(textFragment).replaceAll("-", "%2D")}`;
  }

  return fragment ? `${path}#${fragment}` : path;
}
