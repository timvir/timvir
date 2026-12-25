# timvir

## 0.4.1

### Patch Changes

- **Show the hover, focus and active styles of a component side by side** ([#4124](https://github.com/timvir/timvir/pull/4124)) - The new `timvir/experimental` module holds components that are not yet part of the stable API, and can change or be removed in any release. Its first component, `PseudoStateGallery`, renders a component once per interactive state inside an `Exhibit`, so readers see how it reacts to hover, focus and press without interacting with it, and visual tests capture every state in a single screenshot.
- **Show the Timvir wordmark in the sidebar header** ([#4139](https://github.com/timvir/timvir/pull/4139)) - The sidebar header now shows the Timvir wordmark, the logo next to the name, instead of the plain "Timvir" title. The wordmark follows the `prefers-color-scheme` media feature, like the rest of the page.

## 0.4.0

### Minor Changes

- **Customize what the search dialog finds** ([#4125](https://github.com/timvir/timvir/pull/4125)) - The search dialog has a new look and is easier to customize. You can now plug in your own search, so readers find not only pages but also the sections, examples, and passages within them, and land right where the match is. Without any setup, the dialog searches the page titles as before.

### Patch Changes

- **Pick black or white text in `Swatch` automatically, whichever contrasts better with the swatch color. `contrastValue` still overrides it.** ([#4117](https://github.com/timvir/timvir/pull/4117)) -

## 0.3.1

### Patch Changes

- **Restore missing borders in `Page`, `Footer` and the command palette** ([#4112](https://github.com/timvir/timvir/pull/4112)) - The StyleX compiler silently dropped `border` shorthand properties, so the narrow-viewport menu button showed the browser's default button border, and the sidebar, footer and command palette lost their separator lines.
- **Keep the navigation row of `Page` at its own height on narrow viewports** ([#4111](https://github.com/timvir/timvir/pull/4111)) - On narrow viewports, `Page` stacks the navigation above the content. When the page was shorter than the viewport, the leftover height was split between both rows, which left a gap between the navigation and the content. The content row now takes all the leftover height, so the content starts right below the navigation.

## 0.3.0

### Minor Changes

- **Stop passing text styles down from `Page` and `body`** ([#4106](https://github.com/timvir/timvir/pull/4106)) - `Page` and the `body` rule in `styles.css` no longer set font family, font size, line height or font features. Timvir components set these themselves, so components rendered inside a page, for example in an `<Exhibit>`, no longer inherit timvir's text styles. To keep the previous look for your own content, set `font-family: system-ui, sans-serif`, `font-size: 0.9375rem` and `line-height: 1.7333` on `body` in your application.

## 0.2.58

### Patch Changes

- **Replace Rollup with Rolldown for bundling the package** ([#4051](https://github.com/timvir/timvir/pull/4051)) - `"use client"` directives are no longer hoisted to the entry modules (e.g. `timvir/core`), but stay on the individual files that declare them. Applications using React Server Components now only include the client components they actually use in their client bundles, instead of entire Timvir modules.
- **Settle Viewport if the iframe loads before React hydrates** ([#4027](https://github.com/timvir/timvir/pull/4027)) - Fix a bug in the `<Viewport>` block which would cause `timvir-unsettled` CSS class to never be removed. This happened when its iframe finished loading before React hydrated, causing the `onLoad` event to be missed. Possible symptoms were timeouts if your code is relying on the `timvir-unsettled` CSS class to disappear from the document.
- **Fix transparent Page header on small viewports** ([#4028](https://github.com/timvir/timvir/pull/4028)) - The sidebar is sticky on small viewports, and since #3892 it no longer had a background of its own, so content scrolling underneath showed through the header.
- **Reduce the size of the NPM tarball** ([#4053](https://github.com/timvir/timvir/pull/4053)) - The published package now only contains the built `.js` and `.d.ts` files, `styles.css` and the changelog. TypeScript sources, docs and samples are no longer included.
- **Add a `navigation` prop to `Page`, replacing `location`/`Link`** ([#3959](https://github.com/timvir/timvir/pull/3959)) - `Page` previously required a `location` prop (`{ asPath, push }`) and a separate `Link` prop. The `location` prop was a plain value that consuming apps had to reconstruct on every render. That forced `Page`'s entire subtree to re-render on every navigation, even for content that has nothing to do with the current route. `Page` now accepts a `navigation` prop instead: `{ usePathname, Link }`. Instead of resolving the current path once and stuffing it into context, `Page` and its internal components call `navigation.usePathname()` themselves wherever they need it. Therefore only the parts of the UI that actually depend on the current path react to navigation. The old `location` and `Link` props are now optional and deprecated. They continue to work as before, and will be removed in a future version.

## 0.2.57

### Patch Changes

- **Explicitly set non-dev React runtime** ([#3939](https://github.com/timvir/timvir/pull/3939)) - Version 0.2.56 was published containing the React DEV runtime instead of PROD (ie. code uses `jsxDEV` instead of `jsx`). Now we explicitly configure React runtime with `development: false` when bundling the package.

## 0.2.56

## 0.2.55

### Patch Changes

- **Relax peer dependency version requirement** ([#3894](https://github.com/timvir/timvir/pull/3894)) - A recent change bumped peer dependency requirement for react from ^19 to ^19.2.7. Relax the requirement back to ^19, timvir does not depend on any specific feature added in 19.2.7.
- **Override text color when forcing light or dark theme** ([#3895](https://github.com/timvir/timvir/pull/3895)) - Forcing a theme now sets both the background image (checkered background) and also text color. This ensures that elements that rely on currentColor remain readable.

## 0.2.54

### Patch Changes

- **Set color and background-color in Page component** ([#3892](https://github.com/timvir/timvir/pull/3892)) - This fixes an issue where the main content area inherits these colors from the :root element. Even though we set color on body, third-party components may override these values and so break the page styling.

## 0.2.53

## 0.2.52

### Patch Changes

- **Mark sub-path imports of dependencies as external** ([#3783](https://github.com/timvir/timvir/pull/3783)) - Due to a mistake in our Rollup config, we were inlining the `bytestring` package into our code. The `bytestring` package is declared as dependency and should be kept external. This change slightly decreases the bundle size of the `timvir/blocks/Arbitrary` module.

## 0.2.51

### Patch Changes

- **Make React 19 required** ([#3732](https://github.com/timvir/timvir/pull/3732)) - Up until now we've supported React 17, 18, and 19. React 19 has introduced changes that make components simpler. The version has been out for over a year. This version makes React 19 a required peer dependency.

## 0.2.50

### Patch Changes

- **Add explicit types and import conditions to exports** ([#3708](https://github.com/timvir/timvir/pull/3708)) - This improves TypeScript IntelliSense and module resolution for modern build tools.

## 0.2.49

### Patch Changes

- **Remove dependency on react-hotkeys-hook** ([#3660](https://github.com/timvir/timvir/pull/3660)) - Timvir has only relied on a small part of the full capability of react-hotkeys-hook. It was easy enough to re-implement the necessary functionality and drop the dependency.

## 0.2.48

## 0.2.47

### Patch Changes

- **Honor prefers-color-scheme media feature** ([#3635](https://github.com/timvir/timvir/pull/3635)) - Timvir now honors the prefers-color-scheme media feature. Previously, Timvir would only appear in light mode, unless the theme detector script was injected into the page. For cases where you have a component in an Exhibit that requires a light or dark background, you can override that globally (Page blocks configuration) or locally (theme prop on Exhibit). The theme detector module remains present to not break builds, but became obsolete. It will print a warning into the console when used. We will completely remove it in a future version.

## 0.2.46

## 0.2.45

### Patch Changes

- **Use data attributes instead of CSS classes to identify block elements** ([#3511](https://github.com/timvir/timvir/pull/3511)) - Previously we've added well-known class names to certain blocks. This was used to allow external tools to more easily identify blocks on a rendered page. The custom CSS classes have been replaced by data attributes. If you used class selectors to identify blocks, you'll need to replace them with data attribute selectors. For example, instead of `.timvir-b-Exhibit` use `[data-timvir-b-exhibit]`. Note: data attributes are lowercase.

## 0.2.44

### Patch Changes

- **Fix Viewport caption placement** ([#3484](https://github.com/timvir/timvir/pull/3484)) - During the migration to StyleX the layout of the Viewport caption got broken. Now the caption is once again in its correct place.
- **Trim dependencies** ([#3497](https://github.com/timvir/timvir/pull/3497)) - Removed `downshift` (because unused) and vendored the few icons from `react-feathers`. These dependencies are either unmaintained, contain legacy code, or make Timvir depend on such through their transitive dependencies. These changes improve the security posture of the Timvir package.

## 0.2.43

### Patch Changes

- **Avoid cyclic dependencies between Timvir modules** ([#3482](https://github.com/timvir/timvir/pull/3482)) - Cyclic dependencies were causing broken styles at best, and a crash at worst.

## 0.2.42

### Patch Changes

- **Fix broken release** ([#3473](https://github.com/timvir/timvir/pull/3473)) - No code changes.

## 0.2.41

### Patch Changes

- **Fix broken release** ([#3471](https://github.com/timvir/timvir/pull/3471)) - No code changes.

## 0.2.40

### Patch Changes

- **Remove peer dependency on @mdx-js/react** ([#3315](https://github.com/timvir/timvir/pull/3315)) - Timvir no longer wraps the page content with `<MDXProvider>`. Instead, Timvir provides a custom hook – `useArticleComponents` – for use in client components. If you're building server components though, you should prefer importing your custom components directly, and import Timvir builtins from the `timvir/builtins` module.
- **Improve word wrapping behavior in article pages** ([#3429](https://github.com/timvir/timvir/pull/3429)) - Long words (for example long identifiers used in certain programming languages) no longer extend beyond the layout box. Instead, the browser will break the words when needed. Note that this change only applies inside the article page content. In other parts of the interface (eg. sidebar or navigation footer) Timvir continues to use text truncation with ellipsis for long words.
- **Improve type of Page Link prop** ([#3330](https://github.com/timvir/timvir/pull/3330)) - The `Link` prop on the `<Page>` component is now type-compatible with the `<Link>` component from Next.js. This is not a breaking change, not at runtime anyways. There is a small chance that TypeScript will raise a type error. But it's more likely that you can remove a `as any` type cast if you currently use one.

## 0.2.39

### Patch Changes

- **Use the New JSX Transform** ([#3323](https://github.com/timvir/timvir/pull/3323)) - The New JSX Transform was released as part of React 17. This transform reduces bundle sizes and improves performance. For more details, see the announcement on the React blog: [Introducing the New JSX Transform](https://legacy.reactjs.org/blog/2020/09/22/introducing-the-new-jsx-transform.html). As Timvir already requires React 17 or later, this should not have any impact to users.
- **Fix dark mode styles** ([#3197](https://github.com/timvir/timvir/pull/3197)) - During the recent Linaria v5 -> v6 (and corresponding stylis v3 -> v4) upgrade, the dark mode styles were slightly broken. This patch restores the dark mode styles.

## 0.2.38

## 0.2.37

### Patch Changes

- **Add explicit type annotations to timvir/builtins** ([#3165](https://github.com/timvir/timvir/pull/3165)) - Previously we would leak the fact that Timvir internally is using Linaria for styling. To the user of this library, the components in timvir/builtins should appear just like any other React components.
- **Hide Linaria from the public facing API** ([#3166](https://github.com/timvir/timvir/pull/3166)) - With this change, we no longer leak Linaria types through the public facing Timvir API. Linaria still remains in use internally. But this fact is no longer exposed to users of Timvir.
- **Remove immer and use-immer dependencies** ([#3187](https://github.com/timvir/timvir/pull/3187)) - These dependencies did not bring enough value to the library to warrant their presence. This is a purely internal change and does not have any effect on the public API.
- **Remove fuzzaldrin-plus dependency** ([#3188](https://github.com/timvir/timvir/pull/3188)) - This change may affect the accuracy of search results (if you were relying on the fuzzy-search aspect of fuzzaldrin-plus). It also slightly degrades how the 'Search' component displays search results by no longer highlighting the string match.

## 0.2.36

## 0.2.35

### Patch Changes

- 3289108: Relax Link type

  The `Link` prop on `timvir/core` `<Page>` used to heavily lean on the type used by Next.js.
  In particular, it claimed to support `passHref` and `legacyBehavior` props.
  This is no longer the case.
  The `Link` can now be a plain HTMLAnchorElement (ie. `<a>`), or any component which implements a compatible inteface.
