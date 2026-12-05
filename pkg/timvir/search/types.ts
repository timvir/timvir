import type * as React from "react";

export interface SearchProvider {
  /**
   * Returns the results for the query, best match first. The command palette shows
   * them in the returned order.
   *
   * The signal is aborted when the query changes before the promise settles.
   */
  q(query: string, options: { signal: AbortSignal }): Promise<SearchResult[]>;
}

export interface SearchResult {
  /**
   * The kind of thing that was found, e.g. "page", "heading" or "exhibit". Any string
   * is accepted; the command palette uses it to look up the icon and label.
   */
  type: string;

  title: string;

  /**
   * Path of the page that contains the result, without a hash.
   */
  path: string;

  /**
   * The `id` of the element to scroll to.
   */
  anchor?: string;

  /**
   * An excerpt of the text that matched the query.
   */
  snippet?: string;

  /**
   * Text on the page that the browser should scroll to and highlight, using a text
   * fragment (`#:~:text=…`). It must match the rendered text exactly.
   */
  textFragment?: string;
}

/**
 * The format of the search index that `indexSearch` loads.
 */
export interface SearchIndex {
  version: 1;
  documents: SearchDocument[];
}

export interface SearchDocument {
  type: string;
  title: string;
  path: string;
  anchor?: string;

  /**
   * Paragraphs of text, in the order they appear on the page.
   */
  text?: string[];

  /**
   * Used as `SearchResult.textFragment` when the query matches the title.
   */
  textFragment?: string;
}

/**
 * How the command palette presents results of one `SearchResult.type`.
 */
export interface SearchResultType {
  label: string;
  icon?: React.ReactNode;
}
