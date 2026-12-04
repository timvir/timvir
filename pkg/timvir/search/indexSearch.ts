import { createEngine } from "./internal";
import type { SearchIndex, SearchProvider } from "./types";

interface IndexSearchOptions {
  /**
   * Loads the search index. Called on the first query, and again after a failure.
   */
  load: () => Promise<SearchIndex>;
}

export function indexSearch(options: IndexSearchOptions): SearchProvider {
  let engine: undefined | Promise<ReturnType<typeof createEngine>>;

  return {
    async q(query) {
      engine ??= options.load().then(
        (index) => createEngine(index.documents),
        (error) => {
          engine = undefined;
          throw error;
        },
      );

      return (await engine).search(query);
    },
  };
}
