import type { SearchProvider } from "../types";
import { createEngine } from "./engine";
import type { SearchIndex } from "./types";

interface IndexSearchOptions {
  /**
   * Loads the search index. Called on the first query, and again after a failure.
   */
  load: () => Promise<SearchIndex>;
}

export function indexSearch(options: IndexSearchOptions): SearchProvider {
  let engine: undefined | Promise<ReturnType<typeof createEngine>>;

  return {
    async search(query, { signal }) {
      engine ??= options.load().then(
        (index) => createEngine(index.documents),
        (error) => {
          engine = undefined;
          throw error;
        },
      );

      const loaded = await engine;
      signal.throwIfAborted();

      return { results: loaded.search(query) };
    },
  };
}
