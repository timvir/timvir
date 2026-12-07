import type * as React from "react";

export interface SearchProvider {
  /**
   * The signal is aborted when the query changes before the promise settles.
   */
  search(query: string, options: { signal: AbortSignal }): Promise<SearchResult>;
}

export interface SearchResult {
  /**
   * Best match first. The command palette shows them in this order.
   */
  results: SearchResultItem[];
}

export interface SearchResultItem {
  /**
   * The kind of thing that was found, e.g. "page", "heading" or "exhibit". Any string
   * is accepted; the command palette uses it to look up the icon and label.
   */
  type: string;

  title: string;

  /**
   * A valid URL, relative or absolute. It may include a hash with an element id and a
   * text fragment (`#id:~:text=…`) for the browser to scroll to.
   */
  url: string;

  /**
   * An excerpt of the text that matched the query.
   */
  snippet?: string;
}

/**
 * How the command palette presents results of one `SearchResultItem.type`.
 */
export interface SearchResultType {
  label: string;
  icon?: React.ReactNode;
}
