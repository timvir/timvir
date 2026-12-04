import * as fs from "node:fs";
import * as path from "node:path";
import { fromMarkdown } from "mdast-util-from-markdown";
import { mdxFromMarkdown } from "mdast-util-mdx";
import { toString as mdastToString } from "mdast-util-to-string";
import { mdxjs } from "micromark-extension-mdxjs";
import type { SearchDocument, SearchIndex } from "timvir/search";
import { SKIP, visit } from "unist-util-visit";
import { anchorize } from "../pkg/timvir/builtins/anchorize.ts";

/*
 * Builds the search index of the Timvir documentation site from the MDX sources.
 * Timvir does not ship this script; it is an experiment of how such an index can be
 * built, run before `next dev` and `next build`.
 */

const appDir = "src/app/(content)";
const output = "public/search-index.json";

const documents = pages().flatMap(({ route, file }) => indexPage(route, file));
const index: SearchIndex = { version: 1, documents };

fs.writeFileSync(output, JSON.stringify(index));
console.log(`Wrote ${documents.length} documents to ${output}`);

/**
 * The MDX file of each route: either a `page.mdx`, or a `page.tsx` that renders an
 * imported MDX file. Dynamic routes are skipped.
 */
function pages(): Array<{ route: string; file: string }> {
  return fs
    .readdirSync(appDir, { recursive: true, encoding: "utf8" })
    .flatMap((entry) => {
      const file = path.join(appDir, entry);
      const segments = path
        .dirname(entry)
        .split(path.sep)
        .filter((segment) => segment !== "." && !/^\(.*\)$/.test(segment));
      const route = `/${segments.join("/")}`;

      if (route.includes("[")) {
        return [];
      }

      switch (path.basename(entry)) {
        case "page.mdx":
          return [{ route, file }];
        case "page.tsx": {
          const match = fs.readFileSync(file, "utf8").match(/^import \w+ from "([^"]+\.mdx)";$/m);
          return match ? [{ route, file: path.join(path.dirname(file), match[1]) }] : [];
        }
        default:
          return [];
      }
    })
    .sort((a, b) => a.route.localeCompare(b.route));
}

function indexPage(route: string, file: string): SearchDocument[] {
  const tree = fromMarkdown(fs.readFileSync(file, "utf8"), {
    extensions: [mdxjs()],
    mdastExtensions: [mdxFromMarkdown()],
  });

  const page: SearchDocument = { type: "page", title: route, path: route, text: [] };
  const documents = [page];
  let section = page;

  for (const node of tree.children) {
    if (node.type === "heading") {
      const title = clean(mdastToString(node));

      if (node.depth === 1) {
        if (page.title === route) {
          page.title = title;
        }
        continue;
      }

      /*
       * Mirrors the heading components in 'timvir/builtins': only a heading whose
       * React children are a single string gets an id.
       */
      const [child] = node.children;
      const anchor = node.children.length === 1 && child.type === "text" ? anchorize(child.value) : undefined;

      section = { type: "heading", title, path: route, anchor, text: [] };
      documents.push(section);
      continue;
    }

    visit(node, (n) => {
      if (n.type === "paragraph") {
        const text = clean(mdastToString(n));
        if (text) {
          section.text?.push(text);
        }
        return SKIP;
      }

      if (n.type === "mdxJsxFlowElement" && n.name === "Exhibit") {
        const caption = n.attributes.find((a) => a.type === "mdxJsxAttribute" && a.name === "caption")?.value;
        if (typeof caption === "string") {
          documents.push({
            type: "exhibit",
            title: caption,
            path: route,
            anchor: section.anchor,
            textFragment: caption,
          });
        }
      }
    });
  }

  return documents.map(({ text, ...document }) => (text?.length ? { ...document, text } : document));
}

function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
