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

  /**
   * A valid URL, relative or absolute. It may include a hash with an element id and a
   * text fragment (`#id:~:text=…`) for the browser to scroll to.
   */
  url: string;

  /**
   * Short labels of where the result is, outermost first, e.g. the title of the page
   * and the heading of the section. Empty for a result that stands on its own, such
   * as a page.
   */
  context: string[];

  /**
   * The result itself, e.g. the title of a page, a heading, a caption, or an excerpt
   * of a paragraph. Ideally it contains the words that match the query.
   */
  text: string;
}

/**
 * How the command palette presents results of one `SearchResultItem.type`.
 */
export interface SearchResultType {
  label: string;
  icon?: React.ReactNode;
}
