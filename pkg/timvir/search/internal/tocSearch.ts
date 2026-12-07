import type { Node } from "../../core/components/Page/types";
import type { SearchProvider } from "../types";
import { createEngine } from "./engine";
import type { SearchDocument } from "./types";

/**
 * Searches the labels and paths of the pages in the table of contents.
 */
export function tocSearch(toc: readonly Node[]): SearchProvider {
  const engine = createEngine(toc.flatMap(documents));

  return {
    async search(query) {
      return { results: engine.search(query) };
    },
  };
}

function documents(node: Node): SearchDocument[] {
  return [
    ...(node.path ? [{ type: "page", title: node.label, context: [], path: node.path }] : []),
    ...(node.children ?? []).flatMap(documents),
  ];
}
