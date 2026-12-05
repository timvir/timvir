---
"timvir": minor
---

Rebuild the search dialog and make its results configurable.

- The dialog follows the theme, supports keyboard navigation, and links to the heading or text where a result was found. With an empty query it lists the headings of the current page.
- `Page` takes a `search.provider` (a `SearchProvider`) and `search.types`. Without a provider, the dialog searches the page titles in the table of contents.
- `timvir/search` exports `indexSearch`, which loads a search index on the first query and searches it in the browser, and `tocSearch`, which searches the table of contents.
- Deprecated `search.Component` of `Page`, and `Search` and `defaultSearch` of `timvir/search`. They have no effect, and will be removed in the next major release.
