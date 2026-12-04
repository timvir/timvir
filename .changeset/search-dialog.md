---
"timvir": minor
---

Rebuild the search dialog and make its results configurable.

- The dialog follows the theme, supports keyboard navigation, and links to the heading or text where a result was found. With an empty query it lists the headings of the current page.
- `Page` takes a `search.provider` (a `SearchProvider`) and `search.types`. The previous `search.Component` option is removed; it was never rendered.
- `timvir/search` exports `indexSearch`, which loads a search index on the first query and searches it in the browser, and `tocSearch`, which searches the table of contents. `Search` and `defaultSearch` are removed.
