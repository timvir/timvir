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

  /**
   * Becomes `SearchResultItem.context`.
   */
  context: string[];

  /**
   * Path of the page that contains the document, without a hash.
   */
  path: string;

  anchor?: string;

  /**
   * Paragraphs of text, in the order they appear on the page.
   */
  text?: string[];

  /**
   * Added to the URL of the result as a text fragment when the query matches the
   * title. It must match the rendered text exactly.
   */
  textFragment?: string;
}
