import type * as React from "react";

export interface SearchProvider {
  /**
   * The signal is aborted when the query changes before the promise settles.
   */
  search(query: string, options: { signal: AbortSignal }): Promise<SearchResponse>;
}

export interface SearchResponse {
  /**
   * Best match first. The command palette shows them in this order.
   */
  results: SearchResult[];
}

/**
 * A link to content that matches the query, e.g. a page, a section, or a block.
 */
export interface SearchResult {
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
   * of a paragraph. Ideally it contains the words that match the query. The command
   * palette shows it as is, without highlighting the query.
   */
  text: string;

  /**
   * Shows what kind of thing the result is. Use a 16×16 px icon that draws with
   * `currentColor`, so it matches the size and color of the built-in icons. Give it an
   * accessible name (e.g. `role="img"` and `aria-label="Heading"` on an SVG), which
   * screen readers announce before the text.
   */
  icon?: React.ReactNode;
}
