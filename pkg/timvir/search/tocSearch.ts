import type { Node } from "../core/components/Page/types";
import { createEngine } from "./internal";
import type { SearchDocument, SearchProvider } from "./types";

/**
 * Searches the labels and paths of the pages in the table of contents.
 */
export function tocSearch(toc: readonly Node[]): SearchProvider {
  const engine = createEngine(toc.flatMap(documents));

  return {
    async q(query) {
      return engine.search(query);
    },
  };
}

function documents(node: Node): SearchDocument[] {
  return [
    ...(node.path ? [{ type: "page", title: node.label, path: node.path }] : []),
    ...(node.children ?? []).flatMap(documents),
  ];
}
